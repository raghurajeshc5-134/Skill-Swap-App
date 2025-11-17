import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft, Star, MapPin, Calendar, MessageCircle, BookOpen, Target, Users, Clock, X } from 'lucide-react';
import { toast } from 'react-hot-toast';
import UserAvatar from './UserAvatar';
import { useAuth } from '../contexts/AuthContext';

const ProfileDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user: currentUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('skills');
  const [showMessageModal, setShowMessageModal] = useState(false);
  const [messageText, setMessageText] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, [id]);

  const fetchProfile = async () => {
    try {
      const response = await axios.get(`/api/users/${id}`);
      setProfile({
        ...response.data.user,
        skillsOffered: response.data.user.skillsOffered || [],
        skillsNeeded: response.data.user.skillsNeeded || [],
        reviews: response.data.user.reviews || []
      });
    } catch (error) {
      console.error('Error fetching profile:', error);
      toast.error('Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-blue"></div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-gray-900">Profile not found</h2>
          <button 
            onClick={() => navigate('/explore')}
            className="mt-4 bg-primary-blue text-white px-4 py-2 rounded-2xl hover:bg-blue-700"
          >
            Back to Explore
          </button>
        </div>
      </div>
    );
  }

  const handleSendMessage = async (e) => {
    e.preventDefault();
    
    if (!messageText.trim()) {
      toast.error('Please enter a message');
      return;
    }

    if (!profile) {
      toast.error('Recipient information not available');
      return;
    }

    setSending(true);
    
    try {
      // Include recipient's name and email in the message
      const recipientInfo = [
        `To: ${profile.name || 'User'}`,
        profile.email ? `Email: ${profile.email}` : ''
      ].filter(Boolean).join('\n');
      
      const messageWithHeader = `${recipientInfo}\n\n${messageText.trim()}`;
      
      await axios.post('/api/messages', {
        to: profile._id,
        text: messageWithHeader,
        recipientEmail: profile.email || ''
      });
      
      toast.success('Message sent successfully!');
      setShowMessageModal(false);
      setMessageText('');
      
      // Navigate to messages with the conversation selected
      navigate(`/messages?user=${profile._id}`);
    } catch (error) {
      console.error('Error sending message:', error);
      toast.error(error.response?.data?.message || 'Failed to send message');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="max-w-4xl mx-auto px-4">
        {/* Back Button */}
        <button 
          onClick={() => navigate('/explore')}
          className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 mb-6"
        >
          <ArrowLeft size={20} />
          <span>Back to Explore</span>
        </button>

        {/* Profile Header */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
          <div className="flex flex-col md:flex-row items-start space-y-4 md:space-y-0 md:space-x-6">
            <div className="w-24 h-24 rounded-full border-4 border-white overflow-hidden">
              <UserAvatar user={profile} size={24} className="w-full h-full" />
            </div>
            <div className="flex-1">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                <div>
                  <h1 className="text-2xl font-bold text-text-dark">{profile.name}</h1>
                  <div className="flex items-center space-x-4 mt-2">
                    <div className="flex items-center space-x-1 text-amber-500">
                      <Star size={18} fill="currentColor" />
                      <span className="text-gray-700 font-medium">
                        {profile.rating} ({profile.reviewsCount} reviews)
                      </span>
                    </div>
                    {profile.location && (
                      <div className="flex items-center space-x-1 text-gray-600">
                        <MapPin size={16} />
                        <span>{profile.location}</span>
                      </div>
                    )}
                  </div>
                </div>
                <div className="mt-4 md:mt-0">
                  <div className="bg-primary-blue text-white px-4 py-2 rounded-2xl text-center">
                    <div className="text-sm">Match Score</div>
                    <div className="text-xl font-bold">{profile.matchScore}%</div>
                  </div>
                </div>
              </div>
              
              <p className="text-gray-700 mt-4 leading-relaxed">{profile.bio}</p>
              
              <div className="flex flex-wrap gap-4 mt-4 text-sm text-gray-600">
                <div className="flex items-center space-x-1">
                  <Calendar size={16} />
                  <span>Available: {profile.availability}</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Clock size={16} />
                  <span>Experience: {profile.experience}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-2xl shadow-lg mb-6">
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 px-6">
              {['skills', 'teaching', 'reviews'].map((tab) => (
                <button
                  key={tab}
                  className={`py-4 px-1 border-b-2 font-medium text-sm capitalize ${
                    activeTab === tab
                      ? 'border-primary-blue text-primary-blue'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                  onClick={() => setActiveTab(tab)}
                >
                  {tab === 'skills' && 'Skills Exchange'}
                  {tab === 'teaching' && 'Teaching Style'}
                  {tab === 'reviews' && `Reviews (${profile.reviewsCount})`}
                </button>
              ))}
            </nav>
          </div>

          <div className="p-6">
            {/* Skills Tab */}
            {activeTab === 'skills' && (
              <div className="space-y-8">
                {/* Skills Offered */}
                <div>
                  <h3 className="text-lg font-semibold text-text-dark mb-4 flex items-center">
                    <BookOpen className="mr-2" size={20} />
                    Skills I Can Teach
                  </h3>
                  <div className="grid gap-4">
                    {profile.skillsOffered.map((skill, index) => (
                      <div key={index} className="border border-gray-200 rounded-2xl p-4">
                        <div className="flex justify-between items-start mb-2">
                          <span className="font-medium text-text-dark">{skill.skill}</span>
                          <span className="bg-primary-teal text-white text-xs px-2 py-1 rounded-full">
                            {skill.level}
                          </span>
                        </div>
                        <p className="text-gray-600 text-sm">{skill.description}</p>
                        <div className="text-xs text-gray-500 mt-2">Category: {skill.category}</div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Skills Needed */}
                <div>
                  <h3 className="text-lg font-semibold text-text-dark mb-4 flex items-center">
                    <Target className="mr-2" size={20} />
                    Skills I Want to Learn
                  </h3>
                  <div className="grid gap-4">
                    {profile.skillsNeeded.map((skill, index) => (
                      <div key={index} className="border border-gray-200 rounded-2xl p-4">
                        <div className="flex justify-between items-start mb-2">
                          <span className="font-medium text-text-dark">{skill.skill}</span>
                          <span className="bg-primary-blue text-white text-xs px-2 py-1 rounded-full">
                            {skill.level}
                          </span>
                        </div>
                        <p className="text-gray-600 text-sm">{skill.description}</p>
                        <div className="text-xs text-gray-500 mt-2">Category: {skill.category}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Teaching Style Tab */}
            {activeTab === 'teaching' && (
              <div className="space-y-6">
                <div>
                  <h4 className="font-semibold text-text-dark mb-2">Teaching Approach</h4>
                  <p className="text-gray-700">{profile.teachingStyle}</p>
                </div>
                <div>
                  <h4 className="font-semibold text-text-dark mb-2">Learning Goals</h4>
                  <p className="text-gray-700">{profile.learningGoals}</p>
                </div>
              </div>
            )}

            {/* Reviews Tab */}
            {activeTab === 'reviews' && (
              <div className="space-y-4">
                {profile.reviews.map((review, index) => (
                  <div key={index} className="border-b border-gray-200 pb-4 last:border-b-0">
                    <div className="flex items-center space-x-2 mb-2">
                      <div className="flex items-center space-x-1 text-amber-500">
                        <Star size={16} fill="currentColor" />
                        <span className="text-gray-700 font-medium">{review.rating}</span>
                      </div>
                      <span className="font-medium text-text-dark">{review.user}</span>
                      <span className="text-gray-500 text-sm">{review.date}</span>
                    </div>
                    <p className="text-gray-700">{review.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex space-x-4">
          <button 
            onClick={() => setShowMessageModal(true)}
            className="flex-1 bg-primary-blue text-white py-3 rounded-2xl hover:bg-blue-700 transition-colors font-medium flex items-center justify-center space-x-2"
            disabled={!currentUser}
          >
            <MessageCircle size={20} />
            <span>Send Message</span>
          </button>
          <button 
            className="flex-1 bg-primary-teal text-white py-3 rounded-2xl hover:bg-teal-600 transition-colors font-medium"
            disabled={!currentUser}
          >
            Propose Skill Exchange
          </button>
        </div>

        {/* Message Modal */}
        {showMessageModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl w-full max-w-md">
              <div className="p-4 border-b border-gray-200 flex justify-between items-center">
                <h3 className="text-lg font-semibold">Send Message to {profile?.name}</h3>
                <button 
                  onClick={() => {
                    setShowMessageModal(false);
                    setMessageText('');
                  }}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <X size={24} />
                </button>
              </div>
              <div className="p-4">
                <form onSubmit={handleSendMessage}>
                  <textarea
                    value={messageText}
                    onChange={(e) => setMessageText(e.target.value)}
                    placeholder={`Write a message to ${profile?.name}...`}
                    className="w-full p-3 border border-gray-300 rounded-2xl focus:ring-2 focus:ring-primary-blue focus:border-transparent mb-4"
                    rows={4}
                    disabled={sending}
                  />
                  <div className="flex justify-end space-x-3">
                    <button
                      type="button"
                      onClick={() => setShowMessageModal(false)}
                      className="px-4 py-2 border border-gray-300 rounded-2xl text-gray-700 hover:bg-gray-100 transition-colors"
                      disabled={sending}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 bg-primary-blue text-white rounded-2xl hover:bg-blue-700 transition-colors flex items-center"
                      disabled={sending || !messageText.trim()}
                    >
                      {sending ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                          Sending...
                        </>
                      ) : (
                        'Send Message'
                      )}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProfileDetail;