import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Search, Filter, MapPin, Star, Users, Calendar, MessageCircle, BookOpen } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Explore = () => {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    category: '',
    location: '',
    onlineOnly: false
  });
  const navigate = useNavigate();

  useEffect(() => {
    fetchMatches();
  }, []);

  const fetchMatches = async () => {
    try {
      // Mock data - replace with your actual API call
      const mockMatches = [
        {
          _id: '1',
          name: 'Sarah Johnson',
          avatar: '/images/default-avatar.png',
          rating: 4.8,
          reviewsCount: 24,
          location: 'New York, NY',
          skillsOffered: [
            { skill: 'Web Development', category: 'Technology', level: 'Expert' },
            { skill: 'JavaScript', category: 'Technology', level: 'Expert' },
            { skill: 'UI/UX Design', category: 'Design', level: 'Intermediate' },
            { skill: 'React', category: 'Technology', level: 'Advanced' }
          ],
          skillsNeeded: [
            { skill: 'Photography', category: 'Arts', level: 'Beginner' },
            { skill: 'Spanish', category: 'Language', level: 'Intermediate' }
          ],
          matchScore: 92,
          bio: 'Full-stack developer with 5+ years of experience. Passionate about teaching and learning new skills.',
          availability: 'Weekends',
          teachingStyle: 'Hands-on projects',
          learningGoals: 'Want to learn photography for travel blogging'
        },
        {
          _id: '2',
          name: 'Mike Chen',
          avatar: '/images/default-avatar.png',
          rating: 4.6,
          reviewsCount: 18,
          location: 'San Francisco, CA',
          skillsOffered: [
            { skill: 'Photography', category: 'Arts', level: 'Expert' },
            { skill: 'Photo Editing', category: 'Arts', level: 'Advanced' },
            { skill: 'Digital Marketing', category: 'Business', level: 'Intermediate' }
          ],
          skillsNeeded: [
            { skill: 'Web Development', category: 'Technology', level: 'Beginner' },
            { skill: 'Data Analysis', category: 'Technology', level: 'Intermediate' }
          ],
          matchScore: 85,
          bio: 'Professional photographer turned digital marketer. Love sharing knowledge about visual storytelling.',
          availability: 'Evenings',
          teachingStyle: 'Practical sessions with feedback',
          learningGoals: 'Want to build my portfolio website'
        },
        {
          _id: '3',
          name: 'Emily Rodriguez',
          avatar: '/images/default-avatar.png',
          rating: 4.9,
          reviewsCount: 32,
          location: 'Chicago, IL',
          skillsOffered: [
            { skill: 'Spanish', category: 'Language', level: 'Native' },
            { skill: 'Cooking', category: 'Lifestyle', level: 'Expert' },
            { skill: 'Yoga', category: 'Fitness', level: 'Advanced' }
          ],
          skillsNeeded: [
            { skill: 'Graphic Design', category: 'Design', level: 'Beginner' },
            { skill: 'Social Media', category: 'Marketing', level: 'Intermediate' }
          ],
          matchScore: 78,
          bio: 'Language teacher and wellness enthusiast. Believe in the power of skill exchange.',
          availability: 'Flexible',
          teachingStyle: 'Interactive and conversational',
          learningGoals: 'Want to create engaging social media content'
        }
      ];
      setMatches(mockMatches);
      // Uncomment for real API call:
      // const response = await axios.get('/api/users/match/skills');
      // setMatches(response.data.matches);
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
                  <img 
                    src={match.avatar || '/images/default-avatar.png'} 
                    alt={match.name}
                    className="w-16 h-16 rounded-full border-2 border-primary-teal"
                  />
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
                        // Handle connect action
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
      </div>
    </div>
  );
};

export default Explore;