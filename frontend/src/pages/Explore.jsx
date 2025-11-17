import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Search, Filter, MapPin, Star, Users, Calendar, MessageCircle, BookOpen } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import UserAvatar from '../components/UserAvatar';

const Explore = () => {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    category: '',
    location: '',
    onlineOnly: false
  });
  const [showMessageModal, setShowMessageModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [messageText, setMessageText] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchMatches();
  }, []);

  const fetchMatches = async () => {
    try {
      // Try to fetch real users from API
      try {
        const response = await axios.get('/api/users');
        if (response.data.users && response.data.users.length > 0) {
          setMatches(response.data.users);
          setLoading(false);
          return;
        }
      } catch (apiError) {
        console.log('API not available, using mock data');
      }
      
      // No users found
      setMatches([]);
    } catch (error) {
      console.error('Error fetching matches:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const handleProfileClick = (profileId) => {
    navigate(`/profile/${profileId}`);
  };

  const handleSendMessage = async () => {
    if (!messageText.trim()) {
      toast.error('Please enter a message');
      return;
    }

    try {
      await axios.post('/api/messages', {
        to: selectedUser._id,
        text: messageText
      });
      toast.success('Message sent successfully!');
      setShowMessageModal(false);
      setMessageText('');
      setSelectedUser(null);
      navigate('/messages');
    } catch (error) {
      toast.error('Failed to send message');
    }
  };

  const filteredMatches = matches.filter(match => {
    if (filters.category && !match.skillsOffered.some(skill => 
      skill.category?.toLowerCase().includes(filters.category.toLowerCase()) ||
      skill.skill?.toLowerCase().includes(filters.category.toLowerCase())
    )) return false;
    
    if (filters.location && !match.location?.toLowerCase().includes(filters.location.toLowerCase())) 
      return false;
    
    return true;
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-blue"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="max-w-7xl mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-text-dark mb-2">Find Skill Partners</h1>
          <p className="text-gray-600">Discover people who can teach you new skills in exchange for your expertise.</p>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-2">Search Skills</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                <input
                  type="text"
                  placeholder="e.g., Web Development, Photography..."
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-2xl focus:ring-2 focus:ring-primary-blue focus:border-transparent"
                  value={filters.category}
                  onChange={(e) => handleFilterChange('category', e.target.value)}
                />
              </div>
            </div>
            
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                <input
                  type="text"
                  placeholder="City, State..."
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-2xl focus:ring-2 focus:ring-primary-blue focus:border-transparent"
                  value={filters.location}
                  onChange={(e) => handleFilterChange('location', e.target.value)}
                />
              </div>
            </div>

            <div className="flex items-end">
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  className="rounded border-gray-300 text-primary-blue focus:ring-primary-blue"
                  checked={filters.onlineOnly}
                  onChange={(e) => handleFilterChange('onlineOnly', e.target.checked)}
                />
                <span className="text-sm text-gray-700">Online Only</span>
              </label>
            </div>
          </div>
        </div>

        {/* Results */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredMatches.map((match) => (
            <div 
              key={match._id} 
              className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow cursor-pointer"
              onClick={() => handleProfileClick(match._id)}
            >
              <div className="p-6">
                <div className="flex items-center space-x-4 mb-4">
                  <div className="w-16 h-16 rounded-full border-2 border-primary-teal overflow-hidden">
                    <UserAvatar user={match} size={16} className="w-full h-full" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-text-dark">{match.name}</h3>
                    <div className="flex items-center space-x-1 text-amber-500">
                      <Star size={16} fill="currentColor" />
                      <span className="text-sm text-gray-600">
                        {match.rating} ({match.reviewsCount} reviews)
                      </span>
                    </div>
                    {match.location && (
                      <div className="flex items-center space-x-1 text-gray-500 text-sm">
                        <MapPin size={14} />
                        <span>{match.location}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Bio Preview */}
                <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                  {match.bio}
                </p>

                <div className="mb-4">
                  <h4 className="font-medium text-text-dark mb-2 flex items-center">
                    <BookOpen size={16} className="mr-1" />
                    Skills I Can Teach
                  </h4>
                  <div className="flex flex-wrap gap-1">
                    {match.skillsOffered.slice(0, 3).map((skill, index) => (
                      <span 
                        key={index}
                        className="bg-primary-teal text-white text-xs px-2 py-1 rounded-full"
                      >
                        {skill.skill}
                      </span>
                    ))}
                    {match.skillsOffered.length > 3 && (
                      <span className="text-xs text-gray-500">
                        +{match.skillsOffered.length - 3} more
                      </span>
                    )}
                  </div>
                </div>

                <div className="mb-4">
                  <h4 className="font-medium text-text-dark mb-2">Skills I Want to Learn</h4>
                  <div className="flex flex-wrap gap-1">
                    {match.skillsNeeded.slice(0, 3).map((skill, index) => (
                      <span 
                        key={index}
                        className="bg-primary-blue text-white text-xs px-2 py-1 rounded-full"
                      >
                        {skill.skill}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex justify-between items-center pt-4 border-t border-gray-200">
                  <div className="flex items-center space-x-2 text-sm text-gray-600">
                    <Calendar size={14} />
                    <span>{match.availability}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-sm text-gray-600">
                      Match: <strong className="text-primary-blue">{match.matchScore}%</strong>
                    </span>
                    <button 
                      className="bg-primary-blue text-white p-2 rounded-full hover:bg-blue-700 transition-colors"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedUser(match);
                        setMessageText(`Hi ${match.name}! I'd like to connect and discuss skill exchange opportunities.`);
                        setShowMessageModal(true);
                      }}
                    >
                      <MessageCircle size={16} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredMatches.length === 0 && (
          <div className="text-center py-12">
            <Users size={48} className="mx-auto text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No matches found</h3>
            <p className="text-gray-600">Try adjusting your filters to find more skill partners.</p>
          </div>
        )}

        {/* Message Modal */}
        {showMessageModal && selectedUser && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-2xl p-6 w-full max-w-md">
              <h2 className="text-xl font-semibold mb-4">Send Message to {selectedUser.name}</h2>
              <textarea
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                placeholder="Type your message..."
                className="w-full p-3 border border-gray-300 rounded-2xl focus:ring-2 focus:ring-primary-blue mb-4"
                rows="4"
              />
              <div className="flex space-x-4">
                <button
                  onClick={handleSendMessage}
                  className="flex-1 bg-primary-blue text-white py-3 rounded-2xl hover:bg-blue-700 transition-colors"
                >
                  Send Message
                </button>
                <button
                  onClick={() => {
                    setShowMessageModal(false);
                    setSelectedUser(null);
                    setMessageText('');
                  }}
                  className="flex-1 bg-gray-300 text-gray-700 py-3 rounded-2xl hover:bg-gray-400 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Explore;