import { useState, useEffect } from 'react';
import { LogOut, Edit2, Save, Clock, DollarSign, Calendar, Video, Plus, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';

interface CounselorDashboardProps {
  onNavigate: (page: string) => void;
}

interface CounselorProfile {
  id: string;
  qualifications: string[];
  experience_years: number;
  session_charge: number;
  bio?: string;
  rating: number;
  verified: boolean;
}

interface Availability {
  id: string;
  day_of_week: number;
  start_time: string;
  end_time: string;
  session_duration_minutes: number;
}

interface Booking {
  id: string;
  user_id: string;
  scheduled_date: string;
  duration_minutes: number;
  status: string;
  google_meet_link?: string;
  user: {
    full_name: string;
    phone?: string;
  };
}

export default function CounselorDashboard({ onNavigate }: CounselorDashboardProps) {
  const { profile, signOut, updateProfile } = useAuth();
  const [counselor, setCounselor] = useState<CounselorProfile | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [availability, setAvailability] = useState<Availability[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'profile' | 'bookings' | 'availability'>('profile');
  const [editMode, setEditMode] = useState(false);
  const [showAddAvailability, setShowAddAvailability] = useState(false);

  const [editData, setEditData] = useState({
    experience_years: 0,
    session_charge: 0,
    bio: '',
    qualifications: [] as string[],
  });

  const [newAvailability, setNewAvailability] = useState({
    day_of_week: 0,
    start_time: '09:00',
    end_time: '17:00',
    session_duration_minutes: 60,
  });

  const [newQualification, setNewQualification] = useState('');
  const [meetLink, setMeetLink] = useState('');

  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  useEffect(() => {
    fetchCounselorData();
    fetchBookings();
    fetchAvailability();
  }, []);

  const fetchCounselorData = async () => {
    try {
      if (!profile) return;
      const { data, error } = await supabase
        .from('counselors')
        .select('*')
        .eq('user_id', profile.id)
        .maybeSingle();

      if (error) throw error;
      if (data) {
        setCounselor(data);
        setEditData({
          experience_years: data.experience_years,
          session_charge: data.session_charge,
          bio: data.bio || '',
          qualifications: data.qualifications || [],
        });
      }
    } catch (error) {
      console.error('Failed to fetch counselor data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchBookings = async () => {
    try {
      if (!counselor) return;
      const { data, error } = await supabase
        .from('bookings')
        .select(`
          *,
          user:user_id(full_name, phone)
        `)
        .eq('counselor_id', counselor.id)
        .order('scheduled_date', { ascending: true });

      if (error) throw error;
      setBookings(data || []);
    } catch (error) {
      console.error('Failed to fetch bookings:', error);
    }
  };

  const fetchAvailability = async () => {
    try {
      if (!counselor) return;
      const { data, error } = await supabase
        .from('availability')
        .select('*')
        .eq('counselor_id', counselor.id)
        .order('day_of_week', { ascending: true });

      if (error) throw error;
      setAvailability(data || []);
    } catch (error) {
      console.error('Failed to fetch availability:', error);
    }
  };

  const handleUpdateProfile = async () => {
    try {
      const { error } = await supabase
        .from('counselors')
        .update({
          experience_years: editData.experience_years,
          session_charge: editData.session_charge,
          bio: editData.bio,
          qualifications: editData.qualifications,
        })
        .eq('id', counselor?.id);

      if (error) throw error;
      setEditMode(false);
      fetchCounselorData();
    } catch (error) {
      console.error('Failed to update profile:', error);
    }
  };

  const handleAddAvailability = async () => {
    try {
      if (!counselor) return;
      const { error } = await supabase.from('availability').insert([
        {
          counselor_id: counselor.id,
          ...newAvailability,
        },
      ]);

      if (error) throw error;
      setNewAvailability({
        day_of_week: 0,
        start_time: '09:00',
        end_time: '17:00',
        session_duration_minutes: 60,
      });
      setShowAddAvailability(false);
      fetchAvailability();
    } catch (error) {
      console.error('Failed to add availability:', error);
    }
  };

  const handleDeleteAvailability = async (id: string) => {
    try {
      const { error } = await supabase
        .from('availability')
        .delete()
        .eq('id', id);

      if (error) throw error;
      fetchAvailability();
    } catch (error) {
      console.error('Failed to delete availability:', error);
    }
  };

  const handleAddQualification = () => {
    if (newQualification.trim()) {
      setEditData({
        ...editData,
        qualifications: [...editData.qualifications, newQualification],
      });
      setNewQualification('');
    }
  };

  const handleRemoveQualification = (index: number) => {
    setEditData({
      ...editData,
      qualifications: editData.qualifications.filter((_, i) => i !== index),
    });
  };

  const handleUpdateMeetLink = async (bookingId: string) => {
    try {
      const { error } = await supabase
        .from('bookings')
        .update({ google_meet_link: meetLink })
        .eq('id', bookingId);

      if (error) throw error;
      setMeetLink('');
      fetchBookings();
    } catch (error) {
      console.error('Failed to update meet link:', error);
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

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white flex items-center justify-center">
        <p className="text-gray-500">Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold text-gray-900">Counselor Dashboard</h1>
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

        <div className="flex space-x-4 mb-8 overflow-x-auto pb-2">
          <button
            onClick={() => setActiveTab('profile')}
            className={`px-6 py-3 font-medium rounded-lg transition-all whitespace-nowrap ${
              activeTab === 'profile'
                ? 'bg-blue-500 text-white shadow-lg'
                : 'bg-white text-gray-700 border-2 border-gray-300 hover:border-blue-300'
            }`}
          >
            Profile
          </button>
          <button
            onClick={() => setActiveTab('availability')}
            className={`px-6 py-3 font-medium rounded-lg transition-all whitespace-nowrap ${
              activeTab === 'availability'
                ? 'bg-blue-500 text-white shadow-lg'
                : 'bg-white text-gray-700 border-2 border-gray-300 hover:border-blue-300'
            }`}
          >
            Availability
          </button>
          <button
            onClick={() => setActiveTab('bookings')}
            className={`px-6 py-3 font-medium rounded-lg transition-all whitespace-nowrap ${
              activeTab === 'bookings'
                ? 'bg-blue-500 text-white shadow-lg'
                : 'bg-white text-gray-700 border-2 border-gray-300 hover:border-blue-300'
            }`}
          >
            Bookings ({bookings.filter((b) => b.status === 'pending' || b.status === 'confirmed').length})
          </button>
        </div>

        {activeTab === 'profile' && counselor && (
          <div className="bg-white rounded-xl shadow-lg p-8 max-w-2xl">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Profile Details</h2>
              {!editMode && (
                <button
                  onClick={() => setEditMode(true)}
                  className="flex items-center space-x-2 px-4 py-2 text-white bg-gradient-to-r from-blue-500 to-green-400 rounded-lg hover:from-blue-600 hover:to-green-500 transition-all"
                >
                  <Edit2 className="w-5 h-5" />
                  <span>Edit</span>
                </button>
              )}
            </div>

            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
                <input
                  type="text"
                  value={profile?.full_name || ''}
                  disabled
                  className="w-full px-4 py-2 bg-gray-100 border border-gray-300 rounded-lg text-gray-600"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number</label>
                <input
                  type="tel"
                  value={profile?.phone || ''}
                  disabled
                  className="w-full px-4 py-2 bg-gray-100 border border-gray-300 rounded-lg text-gray-600"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Session Charge</label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                  <input
                    type="number"
                    value={editData.session_charge}
                    onChange={(e) =>
                      setEditData({ ...editData, session_charge: parseFloat(e.target.value) })
                    }
                    disabled={!editMode}
                    className={`w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg ${
                      editMode ? 'bg-white focus:ring-2 focus:ring-blue-500' : 'bg-gray-100'
                    }`}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Experience (Years)
                </label>
                <input
                  type="number"
                  value={editData.experience_years}
                  onChange={(e) =>
                    setEditData({ ...editData, experience_years: parseInt(e.target.value) })
                  }
                  disabled={!editMode}
                  className={`w-full px-4 py-2 border border-gray-300 rounded-lg ${
                    editMode ? 'bg-white focus:ring-2 focus:ring-blue-500' : 'bg-gray-100'
                  }`}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Bio</label>
                <textarea
                  value={editData.bio}
                  onChange={(e) => setEditData({ ...editData, bio: e.target.value })}
                  disabled={!editMode}
                  rows={4}
                  className={`w-full px-4 py-2 border border-gray-300 rounded-lg resize-none ${
                    editMode ? 'bg-white focus:ring-2 focus:ring-blue-500' : 'bg-gray-100'
                  }`}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Qualifications</label>
                <div className="space-y-2 mb-3">
                  {editData.qualifications.map((q, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between px-3 py-2 bg-blue-50 border border-blue-200 rounded-lg"
                    >
                      <span className="text-sm text-gray-700">{q}</span>
                      {editMode && (
                        <button
                          onClick={() => handleRemoveQualification(index)}
                          className="text-red-500 hover:text-red-700"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
                {editMode && (
                  <div className="flex space-x-2">
                    <input
                      type="text"
                      value={newQualification}
                      onChange={(e) => setNewQualification(e.target.value)}
                      placeholder="Add qualification"
                      className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <button
                      onClick={handleAddQualification}
                      className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-all"
                    >
                      <Plus className="w-5 h-5" />
                    </button>
                  </div>
                )}
              </div>

              {editMode && (
                <div className="flex space-x-4 pt-4">
                  <button
                    onClick={handleUpdateProfile}
                    className="flex-1 px-4 py-3 text-white bg-gradient-to-r from-blue-500 to-green-400 rounded-lg hover:from-blue-600 hover:to-green-500 transition-all font-medium flex items-center justify-center space-x-2"
                  >
                    <Save className="w-5 h-5" />
                    <span>Save Changes</span>
                  </button>
                  <button
                    onClick={() => setEditMode(false)}
                    className="flex-1 px-4 py-3 text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300 transition-all font-medium"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'availability' && (
          <div className="bg-white rounded-xl shadow-lg p-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Your Availability</h2>
              {!showAddAvailability && (
                <button
                  onClick={() => setShowAddAvailability(true)}
                  className="flex items-center space-x-2 px-4 py-2 text-white bg-gradient-to-r from-blue-500 to-green-400 rounded-lg hover:from-blue-600 hover:to-green-500 transition-all"
                >
                  <Plus className="w-5 h-5" />
                  <span>Add Schedule</span>
                </button>
              )}
            </div>

            {showAddAvailability && (
              <div className="bg-blue-50 rounded-lg p-6 mb-6 border border-blue-200">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Add Availability</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Day</label>
                    <select
                      value={newAvailability.day_of_week}
                      onChange={(e) =>
                        setNewAvailability({
                          ...newAvailability,
                          day_of_week: parseInt(e.target.value),
                        })
                      }
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      {days.map((day, index) => (
                        <option key={index} value={index}>
                          {day}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Duration (minutes)</label>
                    <input
                      type="number"
                      value={newAvailability.session_duration_minutes}
                      onChange={(e) =>
                        setNewAvailability({
                          ...newAvailability,
                          session_duration_minutes: parseInt(e.target.value),
                        })
                      }
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Start Time</label>
                    <input
                      type="time"
                      value={newAvailability.start_time}
                      onChange={(e) =>
                        setNewAvailability({ ...newAvailability, start_time: e.target.value })
                      }
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">End Time</label>
                    <input
                      type="time"
                      value={newAvailability.end_time}
                      onChange={(e) =>
                        setNewAvailability({ ...newAvailability, end_time: e.target.value })
                      }
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div className="flex space-x-3">
                  <button
                    onClick={handleAddAvailability}
                    className="px-6 py-2 text-white bg-green-500 rounded-lg hover:bg-green-600 transition-all font-medium"
                  >
                    Add
                  </button>
                  <button
                    onClick={() => setShowAddAvailability(false)}
                    className="px-6 py-2 text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300 transition-all font-medium"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            <div className="space-y-3">
              {availability.length === 0 ? (
                <p className="text-gray-500 text-center py-8">No availability scheduled yet</p>
              ) : (
                availability.map((slot) => (
                  <div
                    key={slot.id}
                    className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200"
                  >
                    <div className="flex items-center space-x-4">
                      <Calendar className="w-5 h-5 text-blue-500" />
                      <div>
                        <p className="font-medium text-gray-900">{days[slot.day_of_week]}</p>
                        <p className="text-sm text-gray-600">
                          {slot.start_time} - {slot.end_time}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          {slot.session_duration_minutes} min sessions
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => handleDeleteAvailability(slot.id)}
                      className="px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {activeTab === 'bookings' && (
          <div className="bg-white rounded-xl shadow-lg p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Your Sessions</h2>

            {bookings.length === 0 ? (
              <div className="text-center py-12">
                <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">No bookings yet</p>
              </div>
            ) : (
              <div className="space-y-4">
                {bookings.map((booking) => (
                  <div
                    key={booking.id}
                    className="p-6 bg-gray-50 rounded-lg border border-gray-200 hover:border-blue-300 transition-colors"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="text-lg font-bold text-gray-900">{booking.user.full_name}</h3>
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
                            : booking.status === 'pending'
                              ? 'bg-yellow-100 text-yellow-700'
                              : 'bg-blue-100 text-blue-700'
                        }`}
                      >
                        {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                      </div>
                    </div>

                    <p className="text-gray-600 text-sm mb-4">
                      Duration: {booking.duration_minutes} minutes
                      {booking.user.phone && ` | Phone: ${booking.user.phone}`}
                    </p>

                    {booking.status === 'confirmed' && !booking.google_meet_link && (
                      <div className="flex space-x-2">
                        <input
                          type="url"
                          placeholder="Paste Google Meet link..."
                          value={meetLink}
                          onChange={(e) => setMeetLink(e.target.value)}
                          className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                        />
                        <button
                          onClick={() => handleUpdateMeetLink(booking.id)}
                          className="px-4 py-2 text-white bg-gradient-to-r from-blue-500 to-green-400 rounded-lg hover:from-blue-600 hover:to-green-500 transition-all font-medium"
                        >
                          Add Link
                        </button>
                      </div>
                    )}

                    {booking.google_meet_link && (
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
      </div>
    </div>
  );
}
