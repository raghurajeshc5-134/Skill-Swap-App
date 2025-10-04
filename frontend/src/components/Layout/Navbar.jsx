import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { Users, MessageSquare, Calendar, Star, LogOut } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="bg-white shadow-lg border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-r from-primary-blue to-primary-teal rounded-lg"></div>
            <span className="text-xl font-bold text-text-dark">SkillSwap</span>
          </Link>

          {user ? (
            <div className="flex items-center space-x-6">
              <Link to="/dashboard" className="flex items-center space-x-1 text-text-dark hover:text-primary-blue transition-colors">
                <Users size={18} />
                <span>Dashboard</span>
              </Link>
              <Link to="/explore" className="flex items-center space-x-1 text-text-dark hover:text-primary-blue transition-colors">
                <Users size={18} />
                <span>Explore</span>
              </Link>
              <Link to="/messages" className="flex items-center space-x-1 text-text-dark hover:text-primary-blue transition-colors">
                <MessageSquare size={18} />
                <span>Messages</span>
              </Link>
              <Link to="/booking" className="flex items-center space-x-1 text-text-dark hover:text-primary-blue transition-colors">
                <Calendar size={18} />
                <span>Sessions</span>
              </Link>
              <Link to="/reviews" className="flex items-center space-x-1 text-text-dark hover:text-primary-blue transition-colors">
                <Star size={18} />
                <span>Reviews</span>
              </Link>
              <Link to="/profile" className="flex items-center space-x-2">
                <img 
                  src={user.avatar || '/images/default-avatar.png'} 
                  alt="Profile" 
                  className="w-8 h-8 rounded-full"
                />
                <span className="text-text-dark">{user.name}</span>
              </Link>
              <button 
                onClick={handleLogout}
                className="flex items-center space-x-1 text-red-600 hover:text-red-700 transition-colors"
              >
                <LogOut size={18} />
                <span>Logout</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center space-x-4">
              <Link to="/login" className="text-text-dark hover:text-primary-blue transition-colors">
                Login
              </Link>
              <Link 
                to="/register" 
                className="bg-primary-blue text-white px-4 py-2 rounded-2xl hover:bg-blue-700 transition-colors"
              >
                Get Started
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;