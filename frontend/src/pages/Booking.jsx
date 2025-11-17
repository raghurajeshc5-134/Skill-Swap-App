import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import { Calendar, Clock, MapPin, Users, CheckCircle, XCircle, Clock as ClockIcon } from 'lucide-react';
import toast from 'react-hot-toast';

const Booking = () => {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showBookingForm, setShowBookingForm] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    skill: '',
    attendee: '',
    scheduledAt: '',
    duration: 60,
    location: '',
    meetingLink: ''
  });
  const { user } = useAuth();

  useEffect(() => {
    fetchSessions();
  }, []);

  const fetchSessions = async () => {
    try {
      const response = await axios.get('/api/sessions/my-sessions');
      setSessions(response.data.sessions);
    } catch (error) {
      toast.error('Failed to load sessions');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/sessions', formData);
      toast.success('Session booked successfully!');
      setShowBookingForm(false);
      setFormData({
        title: '',
        description: '',
        skill: '',
        attendee: '',
        scheduledAt: '',
        duration: 60,
        location: '',
        meetingLink: ''
      });
      fetchSessions();
    } catch (error) {
      toast.error('Failed to book session');
    }
  };

  const updateSessionStatus = async (sessionId, status) => {
    try {
      await axios.put(`/api/sessions/${sessionId}/status`, { status });
      toast.success(`Session ${status}`);
      fetchSessions();
    } catch (error) {
      toast.error('Failed to update session');
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'confirmed': return 'bg-green-100 text-green-800';
      case 'completed': return 'bg-blue-100 text-blue-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-yellow-100 text-yellow-800';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-blue"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-text-dark mb-2">Session Management</h1>
            <p className="text-gray-600">Manage your skill exchange sessions</p>
          </div>
          <button
            onClick={() => setShowBookingForm(true)}
            className="bg-primary-blue text-white px-6 py-3 rounded-2xl hover:bg-blue-700 transition-colors flex items-center"
          >
            <Calendar className="mr-2" size={20} />
            Book New Session
          </button>
        </div>

        {/* Booking Form Modal */}
        {showBookingForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-2xl p-6 w-full max-w-md">
              <h2 className="text-xl font-semibold mb-4">Book New Session</h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <input
                  type="text"
                  placeholder="Session Title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full p-3 border border-gray-300 rounded-2xl focus:ring-2 focus:ring-primary-blue"
                  required
                />
                <textarea
                  placeholder="Description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full p-3 border border-gray-300 rounded-2xl focus:ring-2 focus:ring-primary-blue"
                  rows="3"
                  required
                />
                <input
                  type="text"
                  placeholder="Skill to Exchange"
                  value={formData.skill}
                  onChange={(e) => setFormData({ ...formData, skill: e.target.value })}
                  className="w-full p-3 border border-gray-300 rounded-2xl focus:ring-2 focus:ring-primary-blue"
                  required
                />
                <input
                  type="text"
                  placeholder="Attendee User ID (paste from user profile)"
                  value={formData.attendee}
                  onChange={(e) => setFormData({ ...formData, attendee: e.target.value })}
                  className="w-full p-3 border border-gray-300 rounded-2xl focus:ring-2 focus:ring-primary-blue"
                  required
                />
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Session Date & Time *
                  </label>
                  <input
                    type="datetime-local"
                    value={formData.scheduledAt}
                    onChange={(e) => {
                      console.log('Date selected:', e.target.value);
                      setFormData({ ...formData, scheduledAt: e.target.value });
                    }}
                    className="w-full p-3 border border-gray-300 rounded-2xl focus:ring-2 focus:ring-primary-blue"
                    required
                  />
                </div>
                <input
                  type="number"
                  placeholder="Duration (minutes)"
                  value={formData.duration}
                  onChange={(e) => setFormData({ ...formData, duration: parseInt(e.target.value) })}
                  className="w-full p-3 border border-gray-300 rounded-2xl focus:ring-2 focus:ring-primary-blue"
                  min="15"
                  max="240"
                  required
                />
                <input
                  type="text"
                  placeholder="Location or Meeting Link"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  className="w-full p-3 border border-gray-300 rounded-2xl focus:ring-2 focus:ring-primary-blue"
                  required
                />
                <div className="flex space-x-4">
                  <button
                    type="submit"
                    className="flex-1 bg-primary-blue text-white py-3 rounded-2xl hover:bg-blue-700 transition-colors"
                  >
                    Book Session
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowBookingForm(false)}
                    className="flex-1 bg-gray-300 text-gray-700 py-3 rounded-2xl hover:bg-gray-400 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Sessions List */}
        <div className="grid grid-cols-1 gap-6">
          {sessions.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-2xl shadow-lg">
              <Calendar size={48} className="mx-auto mb-4 text-gray-400" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No sessions yet</h3>
              <p className="text-gray-600">Book your first skill exchange session to get started!</p>
            </div>
          ) : (
            sessions.map((session) => (
              <div key={session._id} className="bg-white rounded-2xl shadow-lg p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-xl font-semibold text-text-dark">{session.title}</h3>
                    <p className="text-gray-600 mt-1">{session.description}</p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(session.status)}`}>
                    {session.status}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                  <div className="flex items-center text-gray-600">
                    <Users className="mr-2" size={18} />
                    <span>
                      {session.host._id === user.id ? 'Teaching' : 'Learning'}: {session.skill}
                    </span>
                  </div>
                  <div className="flex items-center text-gray-600">
                    <Calendar className="mr-2" size={18} />
                    <span>{formatDate(session.scheduledAt)}</span>
                  </div>
                  <div className="flex items-center text-gray-600">
                    <Clock className="mr-2" size={18} />
                    <span>{session.duration} minutes</span>
                  </div>
                  <div className="flex items-center text-gray-600">
                    <MapPin className="mr-2" size={18} />
                    <span>{session.location}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center">
                      <img
                        src={session.host.avatar || '/images/default-avatar.png'}
                        alt={session.host.name}
                        className="w-8 h-8 rounded-full mr-2"
                      />
                      <span className="text-sm text-gray-600">
                        Host: {session.host.name} {session.host._id === user.id && '(You)'}
                      </span>
                    </div>
                    {session.attendee ? (
                      <div className="flex items-center">
                        <img
                          src={session.attendee.avatar || '/images/default-avatar.png'}
                          alt={session.attendee.name}
                          className="w-8 h-8 rounded-full mr-2"
                        />
                        <span className="text-sm text-gray-600">
                          Attendee: {session.attendee.name} {session.attendee._id === user?.id && '(You)'}
                        </span>
                      </div>
                    ) : (
                      <div className="text-sm text-gray-500">
                        Attendee: User not found
                      </div>
                    )}
                  </div>

                  <div className="flex space-x-2">
                    {session.status === 'pending' && session.host._id === user.id && (
                      <>
                        <button
                          onClick={() => updateSessionStatus(session._id, 'confirmed')}
                          className="bg-green-500 text-white px-4 py-2 rounded-2xl hover:bg-green-600 transition-colors flex items-center"
                        >
                          <CheckCircle size={16} className="mr-1" />
                          Confirm
                        </button>
                        <button
                          onClick={() => updateSessionStatus(session._id, 'cancelled')}
                          className="bg-red-500 text-white px-4 py-2 rounded-2xl hover:bg-red-600 transition-colors flex items-center"
                        >
                          <XCircle size={16} className="mr-1" />
                          Cancel
                        </button>
                      </>
                    )}
                    {session.status === 'confirmed' && (
                      <button
                        onClick={() => updateSessionStatus(session._id, 'completed')}
                        className="bg-blue-500 text-white px-4 py-2 rounded-2xl hover:bg-blue-600 transition-colors flex items-center"
                      >
                        <ClockIcon size={16} className="mr-1" />
                        Mark Complete
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default Booking;