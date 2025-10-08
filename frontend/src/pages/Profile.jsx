import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import { User, MapPin, BookOpen, Target, Plus, Trash2, Star, Camera, Upload } from 'lucide-react';
import toast from 'react-hot-toast';

const Profile = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    bio: '',
    location: '',
    skillsOffered: [],
    skillsNeeded: []
  });
  const [newSkillOffered, setNewSkillOffered] = useState({ skill: '', level: 'Intermediate', category: '' });
  const [newSkillNeeded, setNewSkillNeeded] = useState({ skill: '', level: 'Beginner', category: '' });
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, [user]);
  const fetchProfile = async () => {
    try {
      const response = await axios.get(`/api/users/${user.id}`);
      setProfile(response.data.user);
      setFormData({
        name: response.data.user.name,
        bio: response.data.user.bio || '',
        location: response.data.user.location || '',
        skillsOffered: response.data.user.skillsOffered || [],
        skillsNeeded: response.data.user.skillsNeeded || []
      });
    } catch (error) {
      toast.error('Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.put(`/api/users/${user.id}`, formData);
      setProfile(response.data.user);
      setEditing(false);
      toast.success('Profile updated successfully!');
    } catch (error) {
      toast.error('Failed to update profile');
    }
  };

  const addSkillOffered = () => {
    if (newSkillOffered.skill.trim()) {
      setFormData({
        ...formData,
        skillsOffered: [...formData.skillsOffered, { ...newSkillOffered }]
      });
      setNewSkillOffered({ skill: '', level: 'Intermediate', category: '' });
    }
  };

  const addSkillNeeded = () => {
    if (newSkillNeeded.skill.trim()) {
      setFormData({
        ...formData,
        skillsNeeded: [...formData.skillsNeeded, { ...newSkillNeeded }]
      });
      setNewSkillNeeded({ skill: '', level: 'Beginner', category: '' });
    }
  };

  const removeSkillOffered = (index) => {
    const updatedSkills = formData.skillsOffered.filter((_, i) => i !== index);
    setFormData({ ...formData, skillsOffered: updatedSkills });
  };

  const removeSkillNeeded = (index) => {
    const updatedSkills = formData.skillsNeeded.filter((_, i) => i !== index);
    setFormData({ ...formData, skillsNeeded: updatedSkills });
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        toast.error('Please select an image file');
        return;
      }
      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast.error('Image size should be less than 5MB');
        return;
      }
      setAvatarFile(file);
      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAvatarUpload = async () => {
    if (!avatarFile) {
      toast.error('Please select an image first');
      return;
    }
    
    setUploadingAvatar(true);
    try {
      const formData = new FormData();
      formData.append('avatar', avatarFile);
      
      const response = await axios.put(`/api/users/${user.id}/avatar`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      
      setProfile(response.data.user);
      setAvatarFile(null);
      setAvatarPreview(null);
      toast.success('Profile picture updated successfully!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to upload profile picture');
    } finally {
      setUploadingAvatar(false);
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
      <div className="max-w-4xl mx-auto px-4">
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
          {/* Profile Header */}
          <div className="bg-gradient-to-r from-primary-blue to-primary-teal p-8 text-white">
            <div className="flex items-center space-x-6">
              <div className="relative group">
                <img
                  src={avatarPreview || (profile?.avatar ? `http://localhost:5000${profile.avatar}` : '/images/default-avatar.png')}
                  alt={profile?.name}
                  className="w-24 h-24 rounded-full border-4 border-white object-cover"
                />
                {editing && (
                  <label className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50 rounded-full cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity">
                    <Camera size={24} className="text-white" />
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarChange}
                      className="hidden"
                    />
                  </label>
                )}
              </div>
              <div className="flex-1">
                <div className="flex justify-between items-start">
                  <div>
                    <h1 className="text-3xl font-bold">{profile?.name}</h1>
                    <p className="text-blue-100 mt-2">{profile?.bio || 'No bio yet'}</p>
                    <div className="flex items-center space-x-4 mt-4">
                      {profile?.location && (
                        <div className="flex items-center">
                          <MapPin size={18} className="mr-1" />
                          <span>{profile.location}</span>
                        </div>
                      )}
                      <div className="flex items-center">
                        <Star size={18} className="mr-1" fill="currentColor" />
                        <span>{profile?.rating || 0} / 5 ({profile?.reviewsCount || 0} reviews)</span>
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => setEditing(!editing)}
                    className="bg-white text-primary-blue px-6 py-2 rounded-2xl hover:bg-gray-100 transition-colors"
                  >
                    {editing ? 'Cancel' : 'Edit Profile'}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Profile Content */}
          <div className="p-8">
            {editing ? (
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Profile Picture Upload Section */}
                {avatarFile && (
                  <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <img
                          src={avatarPreview}
                          alt="Preview"
                          className="w-16 h-16 rounded-full object-cover border-2 border-blue-300"
                        />
                        <div>
                          <p className="text-sm font-medium text-gray-700">New profile picture selected</p>
                          <p className="text-xs text-gray-500">{avatarFile.name}</p>
                        </div>
                      </div>
                      <div className="flex space-x-2">
                        <button
                          type="button"
                          onClick={handleAvatarUpload}
                          disabled={uploadingAvatar}
                          className="bg-primary-blue text-white px-4 py-2 rounded-2xl hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                        >
                          {uploadingAvatar ? (
                            <>
                              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                              <span>Uploading...</span>
                            </>
                          ) : (
                            <>
                              <Upload size={16} />
                              <span>Upload</span>
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setAvatarFile(null);
                            setAvatarPreview(null);
                          }}
                          className="bg-gray-300 text-gray-700 px-4 py-2 rounded-2xl hover:bg-gray-400 transition-colors"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Name</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full p-3 border border-gray-300 rounded-2xl focus:ring-2 focus:ring-primary-blue"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Bio</label>
                  <textarea
                    value={formData.bio}
                    onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                    className="w-full p-3 border border-gray-300 rounded-2xl focus:ring-2 focus:ring-primary-blue"
                    rows="3"
                    placeholder="Tell others about yourself and your skills..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
                  <input
                    type="text"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    className="w-full p-3 border border-gray-300 rounded-2xl focus:ring-2 focus:ring-primary-blue"
                    placeholder="City, State"
                  />
                </div>

                {/* Skills Offered */}
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold flex items-center">
                      <BookOpen className="mr-2" size={20} />
                      Skills I Can Teach
                    </h3>
                  </div>
                  <div className="space-y-3">
                    {formData.skillsOffered.map((skill, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-2xl">
                        <div>
                          <span className="font-medium">{skill.skill}</span>
                          <span className="text-sm text-gray-600 ml-2">({skill.level})</span>
                          {skill.category && (
                            <span className="text-sm text-gray-500 ml-2">• {skill.category}</span>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => removeSkillOffered(index)}
                          className="text-red-500 hover:text-red-700"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    ))}
                    <div className="flex space-x-2">
                      <input
                        type="text"
                        placeholder="Skill (e.g., React, Guitar)"
                        value={newSkillOffered.skill}
                        onChange={(e) => setNewSkillOffered({ ...newSkillOffered, skill: e.target.value })}
                        className="flex-1 p-2 border border-gray-300 rounded-2xl focus:ring-2 focus:ring-primary-blue"
                      />
                      <select
                        value={newSkillOffered.level}
                        onChange={(e) => setNewSkillOffered({ ...newSkillOffered, level: e.target.value })}
                        className="p-2 border border-gray-300 rounded-2xl focus:ring-2 focus:ring-primary-blue"
                      >
                        <option value="Beginner">Beginner</option>
                        <option value="Intermediate">Intermediate</option>
                        <option value="Advanced">Advanced</option>
                        <option value="Expert">Expert</option>
                      </select>
                      <input
                        type="text"
                        placeholder="Category"
                        value={newSkillOffered.category}
                        onChange={(e) => setNewSkillOffered({ ...newSkillOffered, category: e.target.value })}
                        className="flex-1 p-2 border border-gray-300 rounded-2xl focus:ring-2 focus:ring-primary-blue"
                      />
                      <button
                        type="button"
                        onClick={addSkillOffered}
                        className="bg-primary-teal text-white p-2 rounded-2xl hover:bg-teal-600 transition-colors"
                      >
                        <Plus size={20} />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Skills Needed */}
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold flex items-center">
                      <Target className="mr-2" size={20} />
                      Skills I Want to Learn
                    </h3>
                  </div>
                  <div className="space-y-3">
                    {formData.skillsNeeded.map((skill, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-2xl">
                        <div>
                          <span className="font-medium">{skill.skill}</span>
                          <span className="text-sm text-gray-600 ml-2">({skill.level})</span>
                          {skill.category && (
                            <span className="text-sm text-gray-500 ml-2">• {skill.category}</span>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => removeSkillNeeded(index)}
                          className="text-red-500 hover:text-red-700"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    ))}
                    <div className="flex space-x-2">
                      <input
                        type="text"
                        placeholder="Skill (e.g., Photography, Spanish)"
                        value={newSkillNeeded.skill}
                        onChange={(e) => setNewSkillNeeded({ ...newSkillNeeded, skill: e.target.value })}
                        className="flex-1 p-2 border border-gray-300 rounded-2xl focus:ring-2 focus:ring-primary-blue"
                      />
                      <select
                        value={newSkillNeeded.level}
                        onChange={(e) => setNewSkillNeeded({ ...newSkillNeeded, level: e.target.value })}
                        className="p-2 border border-gray-300 rounded-2xl focus:ring-2 focus:ring-primary-blue"
                      >
                        <option value="Beginner">Beginner</option>
                        <option value="Intermediate">Intermediate</option>
                        <option value="Advanced">Advanced</option>
                      </select>
                      <input
                        type="text"
                        placeholder="Category"
                        value={newSkillNeeded.category}
                        onChange={(e) => setNewSkillNeeded({ ...newSkillNeeded, category: e.target.value })}
                        className="flex-1 p-2 border border-gray-300 rounded-2xl focus:ring-2 focus:ring-primary-blue"
                      />
                      <button
                        type="button"
                        onClick={addSkillNeeded}
                        className="bg-primary-blue text-white p-2 rounded-2xl hover:bg-blue-600 transition-colors"
                      >
                        <Plus size={20} />
                      </button>
                    </div>
                  </div>
                </div>

                <div className="flex space-x-4">
                  <button
                    type="submit"
                    className="bg-primary-blue text-white px-6 py-3 rounded-2xl hover:bg-blue-700 transition-colors"
                  >
                    Save Changes
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditing(false)}
                    className="bg-gray-300 text-gray-700 px-6 py-3 rounded-2xl hover:bg-gray-400 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Skills Offered */}
                <div>
                  <h3 className="text-xl font-semibold mb-4 flex items-center">
                    <BookOpen className="mr-2" size={20} />
                    Skills I Can Teach
                  </h3>
                  <div className="space-y-3">
                    {profile?.skillsOffered?.length > 0 ? (
                      profile.skillsOffered.map((skill, index) => (
                        <div key={index} className="p-4 bg-gray-50 rounded-2xl">
                          <div className="flex justify-between items-start">
                            <div>
                              <h4 className="font-semibold">{skill.skill}</h4>
                              <p className="text-sm text-gray-600">Level: {skill.level}</p>
                              {skill.category && (
                                <p className="text-sm text-gray-500">Category: {skill.category}</p>
                              )}
                            </div>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-gray-500">No skills added yet</p>
                    )}
                  </div>
                </div>

                {/* Skills Needed */}
                <div>
                  <h3 className="text-xl font-semibold mb-4 flex items-center">
                    <Target className="mr-2" size={20} />
                    Skills I Want to Learn
                  </h3>
                  <div className="space-y-3">
                    {profile?.skillsNeeded?.length > 0 ? (
                      profile.skillsNeeded.map((skill, index) => (
                        <div key={index} className="p-4 bg-gray-50 rounded-2xl">
                          <div className="flex justify-between items-start">
                            <div>
                              <h4 className="font-semibold">{skill.skill}</h4>
                              <p className="text-sm text-gray-600">Level: {skill.level}</p>
                              {skill.category && (
                                <p className="text-sm text-gray-500">Category: {skill.category}</p>
                              )}
                            </div>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-gray-500">No skills added yet</p>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;