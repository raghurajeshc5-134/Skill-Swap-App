import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import { Search, MapPin, Users, Filter } from 'lucide-react';

const Discover = () => {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [filters, setFilters] = useState({
    skills: '',
    learn: '',
    location: ''
  });
  const [loading, setLoading] = useState(false);
  const [availableSkills, setAvailableSkills] = useState([]);
  const [showFilters, setShowFilters] = useState(false);

  // Fetch all available skills for suggestions
  const fetchSkills = async () => {
    try {
      const response = await axios.get('/api/skills');
      setAvailableSkills(response.data.skills);
    } catch (error) {
      console.error('Error fetching skills:', error);
    }
  };

  // Fetch users based on filters
  const fetchUsers = async () => {
    setLoading(true);
    try {
      const response = await axios.get('/api/users/discover', { 
        params: { ...filters, limit: 20 } 
      });
      setUsers(response.data.users);
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setLoading(false);
    }
  };

  // Fetch user's matches
  const fetchMatches = async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      const response = await axios.get(`/api/users/matches?userId=${user.id}`);
      setUsers(response.data.matches);
    } catch (error) {
      console.error('Error fetching matches:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSkills();
    fetchUsers();
  }, []);

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => {
    setFilters({ skills: '', learn: '', location: '' });
    fetchUsers();
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Discover Skill Partners
          </h1>
          <p className="text-gray-600">
            Connect with people who can teach what you want to learn
          </p>
        </div>

        {/* Filters Section */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold flex items-center gap-2">
              <Filter size={20} />
              Find Your Perfect Match
            </h2>
            <div className="flex gap-3">
              <button
                onClick={fetchMatches}
                className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-colors flex items-center gap-2"
              >
                <Users size={16} />
                Show My Matches
              </button>
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors"
              >
                {showFilters ? 'Hide Filters' : 'Show Filters'}
              </button>
            </div>
          </div>

          {showFilters && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Skills to Find (they teach)
                </label>
                <input
                  type="text"
                  placeholder="JavaScript, Design, Cooking..."
                  value={filters.skills}
                  onChange={(e) => handleFilterChange('skills', e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  list="skills-list"
                />
                <datalist id="skills-list">
                  {availableSkills.map(skill => (
                    <option key={skill} value={skill} />
                  ))}
                </datalist>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Skills I Want to Learn
                </label>
                <input
                  type="text"
                  placeholder="React, Guitar, Spanish..."
                  value={filters.learn}
                  onChange={(e) => handleFilterChange('learn', e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  list="learn-list"
                />
                <datalist id="learn-list">
                  {availableSkills.map(skill => (
                    <option key={skill} value={skill} />
                  ))}
                </datalist>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <MapPin size={16} className="inline mr-1" />
                  Location
                </label>
                <input
                  type="text"
                  placeholder="City, State..."
                  value={filters.location}
                  onChange={(e) => handleFilterChange('location', e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
          )}

          <div className="flex gap-3">
            <button
              onClick={fetchUsers}
              disabled={loading}
              className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-50 flex items-center gap-2"
            >
              <Search size={16} />
              {loading ? 'Searching...' : 'Search'}
            </button>
            <button
              onClick={clearFilters}
              className="bg-gray-500 text-white px-6 py-2 rounded-lg hover:bg-gray-600 transition-colors"
            >
              Clear
            </button>
          </div>
        </div>

        {/* Results Grid */}
        {loading ? (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {users.map(user => (
              <div key={user._id} className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition-shadow">
                {/* User Header */}
                <div className="text-center mb-4">
                  <div className="w-16 h-16 bg-gradient-to-r from-blue-400 to-purple-500 rounded-full mx-auto mb-3 flex items-center justify-center text-white font-bold text-xl">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <h3 className="font-bold text-lg text-gray-900">{user.name}</h3>
                  {user.location && (
                    <p className="text-gray-600 text-sm flex items-center justify-center gap-1 mt-1">
                      <MapPin size={14} />
                      {user.location}
                    </p>
                  )}
                </div>

                {/* Bio */}
                {user.bio && (
                  <p className="text-gray-700 text-sm mb-4 line-clamp-2">{user.bio}</p>
                )}

                {/* Skills They Teach */}
                <div className="mb-4">
                  <p className="font-semibold text-gray-900 text-sm mb-2">Teaches:</p>
                  <div className="flex flex-wrap gap-1">
                    {user.skills.slice(0, 3).map(skill => (
                      <span key={skill} className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs">
                        {skill}
                      </span>
                    ))}
                    {user.skills.length > 3 && (
                      <span className="bg-blue-50 text-blue-600 px-2 py-1 rounded-full text-xs">
                        +{user.skills.length - 3} more
                      </span>
                    )}
                  </div>
                </div>

                {/* Skills They Want to Learn */}
                {user.skillsToLearn && user.skillsToLearn.length > 0 && (
                  <div className="mb-4">
                    <p className="font-semibold text-gray-900 text-sm mb-2">Wants to Learn:</p>
                    <div className="flex flex-wrap gap-1">
                      {user.skillsToLearn.slice(0, 3).map(skill => (
                        <span key={skill} className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs">
                          {skill}
                        </span>
                      ))}
                      {user.skillsToLearn.length > 3 && (
                        <span className="bg-green-50 text-green-600 px-2 py-1 rounded-full text-xs">
                          +{user.skillsToLearn.length - 3} more
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex gap-2 mt-4">
                  <button className="flex-1 bg-blue-500 text-white py-2 rounded-lg hover:bg-blue-600 transition-colors text-sm font-medium">
                    Connect
                  </button>
                  <button className="flex-1 bg-gray-100 text-gray-700 py-2 rounded-lg hover:bg-gray-200 transition-colors text-sm font-medium">
                    View Profile
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && users.length === 0 && (
          <div className="text-center py-12">
            <Users size={64} className="mx-auto text-gray-400 mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No users found</h3>
            <p className="text-gray-600 mb-4">
              Try adjusting your filters or browse all users.
            </p>
            <button
              onClick={fetchUsers}
              className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600 transition-colors"
            >
              Browse All Users
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Discover;