import { useState, useEffect } from 'react';
import { LogOut, Search, Star, Clock, DollarSign, Calendar, Video } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import BookingModal from '../components/BookingModal';

interface UserDashboardProps {
  onNavigate: (page: string) => void;
}

interface Counselor {
  id: string;
  user_id: string;
  qualifications: string[];
  experience_years: number;
  session_charge: number;
  bio?: string;
  rating: number;
  verified: boolean;
  profile: {
    full_name: string;
    phone?: string;
  };
}

interface Booking {
  id: string;
  counselor_id: string;
  scheduled_date: string;
  duration_minutes: number;
  status: string;
  google_meet_link?: string;
  counselor: Counselor;
}

export default function UserDashboard({ onNavigate }: UserDashboardProps) {
  const { profile, signOut } = useAuth();
  const [counselors, setCounselors] = useState<Counselor[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState<'browse' | 'bookings'>('browse');
  const [selectedCounselor, setSelectedCounselor] = useState<Counselor | null>(null);

  useEffect(() => {
    fetchCounselors();
    fetchBookings();
  }, []);

  const fetchCounselors = async () => {
    try {
      const { data, error } = await supabase
        .from('counselors')
        .select(`
          *,
          profile:user_id(full_name, phone)
        `)
        .eq('verified', true);

      if (error) throw error;
      setCounselors(data || []);
    } catch (error) {
      console.error('Failed to fetch counselors:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchBookings = async () => {
    try {
      const { data, error } = await supabase
        .from('bookings')
        .select(`
          *,
          counselor:counselor_id(
            *,
            profile:user_id(full_name, phone)
          )
        `)
        .order('scheduled_date', { ascending: true });

      if (error) throw error;
      setBookings(data || []);
    } catch (error) {
      console.error('Failed to fetch bookings:', error);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut();
      onNavigate('home');
    } catch (error) {
      console.error('Sign out failed:', error);
    }
  };

  const filteredCounselors = counselors.filter((c) =>
    c.profile.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.qualifications.some((q) => q.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold text-gray-900">Dashboard</h1>
            <p className="text-gray-600 mt-1">Welcome, {profile?.full_name}</p>
          </div>
          <button
            onClick={handleSignOut}
            className="flex items-center space-x-2 px-6 py-3 text-gray-700 bg-white border-2 border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-medium"
          >
            <LogOut className="w-5 h-5" />
            <span>Sign Out</span>
          </button>
        </div>

        <div className="flex space-x-4 mb-8">
          <button
            onClick={() => setActiveTab('browse')}
            className={`px-6 py-3 font-medium rounded-lg transition-all ${
              activeTab === 'browse'
                ? 'bg-blue-500 text-white shadow-lg'
                : 'bg-white text-gray-700 border-2 border-gray-300 hover:border-blue-300'
            }`}
          >
            Browse Counselors
          </button>
          <button
            onClick={() => setActiveTab('bookings')}
            className={`px-6 py-3 font-medium rounded-lg transition-all ${
              activeTab === 'bookings'
                ? 'bg-blue-500 text-white shadow-lg'
                : 'bg-white text-gray-700 border-2 border-gray-300 hover:border-blue-300'
            }`}
          >
            My Bookings ({bookings.length})
          </button>
        </div>

        {activeTab === 'browse' && (
          <div>
            <div className="mb-6">
              <div className="relative">
                <Search className="absolute left-4 top-3.5 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search counselors by name or qualifications..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {loading ? (
              <div className="text-center py-12">
                <p className="text-gray-500">Loading counselors...</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredCounselors.map((counselor) => (
                  <div
                    key={counselor.id}
                    className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-all overflow-hidden"
                  >
                    <div className="bg-gradient-to-br from-blue-500 to-green-400 h-32" />

                    <div className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <h3 className="text-xl font-bold text-gray-900">
                            {counselor.profile.full_name}
                          </h3>
                          <div className="flex items-center space-x-1 mt-1">
                            <Star className="w-4 h-4 text-yellow-400 fill-current" />
                            <span className="text-sm font-medium text-gray-700">
                              {counselor.rating.toFixed(1)}
                            </span>
                          </div>
                        </div>
                        {counselor.verified && (
                          <div className="px-2 py-1 bg-green-100 text-green-700 text-xs font-bold rounded">
                            Verified
                          </div>
                        )}
                      </div>

                      <p className="text-gray-600 text-sm mb-4">
                        {counselor.bio || 'Professional counselor dedicated to your wellness'}
                      </p>

                      <div className="space-y-2 mb-4">
                        <div className="flex items-center space-x-2 text-sm text-gray-700">
                          <Clock className="w-4 h-4 text-blue-500" />
                          <span>{counselor.experience_years} years experience</span>
                        </div>
                        <div className="flex items-center space-x-2 text-sm text-gray-700">
                          <DollarSign className="w-4 h-4 text-green-500" />
                          <span>${counselor.session_charge}/session</span>
                        </div>
                      </div>

                      <div className="mb-4">
                        <p className="text-xs text-gray-600 font-medium mb-2">Qualifications:</p>
                        <div className="flex flex-wrap gap-1">
                          {counselor.qualifications.map((q) => (
                            <span
                              key={q}
                              className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs"
                            >
                              {q}
                            </span>
                          ))}
                        </div>
                      </div>

                      <button
                        onClick={() => setSelectedCounselor(counselor)}
                        className="w-full px-4 py-3 text-white bg-gradient-to-r from-blue-500 to-green-400 rounded-lg hover:from-blue-600 hover:to-green-500 transition-all font-medium flex items-center justify-center space-x-2"
                      >
                        <Calendar className="w-5 h-5" />
                        <span>Book Session</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'bookings' && (
          <div>
            {bookings.length === 0 ? (
              <div className="bg-white rounded-xl shadow-lg p-12 text-center">
                <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No bookings yet</h3>
                <p className="text-gray-600 mb-6">Browse available counselors and book your first session</p>
                <button
                  onClick={() => setActiveTab('browse')}
                  className="px-6 py-3 text-white bg-gradient-to-r from-blue-500 to-green-400 rounded-lg hover:from-blue-600 hover:to-green-500 transition-all font-medium"
                >
                  Browse Counselors
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {bookings.map((booking) => (
                  <div
                    key={booking.id}
                    className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-all"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="text-lg font-bold text-gray-900">
                          {booking.counselor.profile.full_name}
                        </h3>
                        <p className="text-gray-600 text-sm">
                          {new Date(booking.scheduled_date).toLocaleDateString('en-US', {
                            weekday: 'long',
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </p>
                      </div>
                      <div
                        className={`px-3 py-1 rounded-full text-sm font-medium ${
                          booking.status === 'confirmed'
                            ? 'bg-green-100 text-green-700'
                            : booking.status === 'completed'
                              ? 'bg-blue-100 text-blue-700'
                              : 'bg-yellow-100 text-yellow-700'
                        }`}
                      >
                        {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                      </div>
                    </div>

                    <p className="text-gray-600 text-sm mb-4">
                      Duration: {booking.duration_minutes} minutes
                    </p>

                    {booking.google_meet_link && booking.status === 'confirmed' && (
                      <a
                        href={booking.google_meet_link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center space-x-2 px-4 py-2 text-white bg-gradient-to-r from-blue-500 to-green-400 rounded-lg hover:from-blue-600 hover:to-green-500 transition-all font-medium"
                      >
                        <Video className="w-5 h-5" />
                        <span>Join Meeting</span>
                      </a>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {selectedCounselor && (
          <BookingModal
            counselorId={selectedCounselor.id}
            counselorName={selectedCounselor.profile.full_name}
            sessionCharge={selectedCounselor.session_charge}
            onClose={() => setSelectedCounselor(null)}
            onSuccess={() => {
              fetchBookings();
              setActiveTab('bookings');
            }}
          />
        )}
      </div>
    </div>
  );
}
