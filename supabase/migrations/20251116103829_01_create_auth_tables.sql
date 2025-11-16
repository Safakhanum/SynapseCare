/*
  # Synapse Care Authentication & Counselor System

  ## New Tables

  1. **profiles** - Extended user profile information
     - id (uuid, primary key, references auth.users)
     - role (text: 'user' or 'counselor')
     - full_name (text)
     - phone (text, optional)
     - created_at (timestamp)
     - updated_at (timestamp)

  2. **counselors** - Counselor-specific profiles
     - id (uuid, primary key)
     - user_id (uuid, foreign key to profiles)
     - qualifications (text array)
     - experience_years (integer)
     - session_charge (numeric - rate per session)
     - bio (text)
     - rating (numeric, default 0)
     - verified (boolean, default false)
     - created_at (timestamp)

  3. **availability** - Counselor availability schedule
     - id (uuid, primary key)
     - counselor_id (uuid, foreign key to counselors)
     - day_of_week (integer: 0-6 for Sun-Sat)
     - start_time (time)
     - end_time (time)
     - session_duration_minutes (integer)

  4. **bookings** - Session bookings between users and counselors
     - id (uuid, primary key)
     - user_id (uuid, foreign key)
     - counselor_id (uuid, foreign key)
     - scheduled_date (timestamp)
     - duration_minutes (integer)
     - status (text: 'pending', 'confirmed', 'completed', 'cancelled')
     - google_meet_link (text, optional)
     - notes (text, optional)
     - created_at (timestamp)
     - updated_at (timestamp)

  ## Security
  - RLS enabled on all tables
  - Users can only see/edit their own profiles
  - Counselors can manage their own bookings and availability
  - All sensitive data protected by role-based policies
*/

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role text NOT NULL CHECK (role IN ('user', 'counselor')),
  full_name text NOT NULL,
  phone text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create counselors table
CREATE TABLE IF NOT EXISTS counselors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE REFERENCES profiles(id) ON DELETE CASCADE,
  qualifications text[] DEFAULT ARRAY[]::text[],
  experience_years integer DEFAULT 0,
  session_charge numeric(10, 2) DEFAULT 0.00,
  bio text,
  rating numeric(3, 1) DEFAULT 0,
  verified boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create availability table
CREATE TABLE IF NOT EXISTS availability (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  counselor_id uuid NOT NULL REFERENCES counselors(id) ON DELETE CASCADE,
  day_of_week integer NOT NULL CHECK (day_of_week >= 0 AND day_of_week <= 6),
  start_time time NOT NULL,
  end_time time NOT NULL,
  session_duration_minutes integer DEFAULT 60,
  created_at timestamptz DEFAULT now()
);

-- Create bookings table
CREATE TABLE IF NOT EXISTS bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  counselor_id uuid NOT NULL REFERENCES counselors(id) ON DELETE CASCADE,
  scheduled_date timestamptz NOT NULL,
  duration_minutes integer DEFAULT 60,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'completed', 'cancelled')),
  google_meet_link text,
  notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE counselors ENABLE ROW LEVEL SECURITY;
ALTER TABLE availability ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- Counselors policies
CREATE POLICY "Users can view all counselors"
  ON counselors FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Counselors can view own profile"
  ON counselors FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles WHERE profiles.id = counselors.user_id AND profiles.id = auth.uid()
    )
  );

CREATE POLICY "Counselors can update own profile"
  ON counselors FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles WHERE profiles.id = counselors.user_id AND profiles.id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles WHERE profiles.id = counselors.user_id AND profiles.id = auth.uid()
    )
  );

-- Availability policies
CREATE POLICY "Users can view counselor availability"
  ON availability FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Counselors can manage own availability"
  ON availability FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM counselors 
      JOIN profiles ON profiles.id = counselors.user_id
      WHERE counselors.id = availability.counselor_id AND profiles.id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM counselors 
      JOIN profiles ON profiles.id = counselors.user_id
      WHERE counselors.id = availability.counselor_id AND profiles.id = auth.uid()
    )
  );

-- Bookings policies
CREATE POLICY "Users can view own bookings"
  ON bookings FOR SELECT
  TO authenticated
  USING (
    user_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM counselors
      JOIN profiles ON profiles.id = counselors.user_id
      WHERE counselors.id = bookings.counselor_id AND profiles.id = auth.uid()
    )
  );

CREATE POLICY "Users can create bookings"
  ON bookings FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users and counselors can update bookings"
  ON bookings FOR UPDATE
  TO authenticated
  USING (
    user_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM counselors
      JOIN profiles ON profiles.id = counselors.user_id
      WHERE counselors.id = bookings.counselor_id AND profiles.id = auth.uid()
    )
  )
  WITH CHECK (
    user_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM counselors
      JOIN profiles ON profiles.id = counselors.user_id
      WHERE counselors.id = bookings.counselor_id AND profiles.id = auth.uid()
    )
  );

-- Create indexes for performance
CREATE INDEX idx_profiles_role ON profiles(role);
CREATE INDEX idx_counselors_user_id ON counselors(user_id);
CREATE INDEX idx_availability_counselor_id ON availability(counselor_id);
CREATE INDEX idx_availability_day ON availability(day_of_week);
CREATE INDEX idx_bookings_user_id ON bookings(user_id);
CREATE INDEX idx_bookings_counselor_id ON bookings(counselor_id);
CREATE INDEX idx_bookings_status ON bookings(status);
CREATE INDEX idx_bookings_scheduled_date ON bookings(scheduled_date);
