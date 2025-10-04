import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Users, MessageSquare, Calendar, Star, ArrowRight } from 'lucide-react';

const Dashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await axios.get('/api/dashboard');
      setDashboardData(response.data.data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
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

  const stats = [
    {
      title: 'Upcoming Sessions',
      value: dashboardData?.stats.upcomingSessions || 0,
      icon: Calendar,
      color: 'bg-blue-500',
      link: '/booking'
    },
    {
      title: 'Completed Exchanges',
      value: dashboardData?.stats.completedSessions || 0,
      icon: Users,
      color: 'bg-teal-500',
      link: '/booking'
    },
    {
      title: 'Unread Messages',
      value: dashboardData?.stats.unreadMessages || 0,
      icon: MessageSquare,
      color: 'bg-purple-500',
      link: '/messages'
    },
    {
      title: 'Total Reviews',
      value: dashboardData?.stats.totalReviews || 0,
      icon: Star,
      color: 'bg-amber-500',
      link: '/reviews'
    }
  ];

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="max-w-7xl mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-text-dark mb-2">Dashboard</h1>
          <p className="text-gray-600">Welcome back! Here's your SkillSwap overview.</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat, index) => (
            <div key={index} className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition-shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                  <p className="text-2xl font-bold text-text-dark mt-2">{stat.value}</p>
                </div>
                <div className={`${stat.color} p-3 rounded-xl text-white`}>
                  <stat.icon size={24} />
                </div>
              </div>
              <Link 
                to={stat.link}
                className="inline-flex items-center text-sm text-primary-blue hover:text-blue-700 mt-4"
              >
                View details <ArrowRight size={16} className="ml-1" />
              </Link>
            </div>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Find Skills Card */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h3 className="text-xl font-semibold text-text-dark mb-4">Find Skills to Learn</h3>
            <p className="text-gray-600 mb-6">
              Discover people who can teach you the skills you want to learn in exchange for your expertise.
            </p>
            <Link 
              to="/explore"
              className="inline-flex items-center bg-primary-blue text-white px-6 py-3 rounded-2xl hover:bg-blue-700 transition-colors"
            >
              <Users className="mr-2" size={20} />
              Explore Skills
            </Link>
          </div>

          {/* Recent Reviews */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h3 className="text-xl font-semibold text-text-dark mb-4">Recent Reviews</h3>
            {dashboardData?.recentReviews?.length > 0 ? (
              <div className="space-y-4">
                {dashboardData.recentReviews.slice(0, 3).map((review) => (
                  <div key={review._id} className="border-l-4 border-primary-teal pl-4">
                    <div className="flex items-center space-x-2 mb-1">
                      <img 
                        src={review.reviewer.avatar} 
                        alt={review.reviewer.name}
                        className="w-6 h-6 rounded-full"
                      />
                      <span className="font-medium text-sm">{review.reviewer.name}</span>
                      <div className="flex text-amber-500">
                        {'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}
                      </div>
                    </div>
                    <p className="text-sm text-gray-600 line-clamp-2">{review.comment}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-sm">No reviews yet</p>
            )}
            <Link 
              to="/reviews"
              className="inline-flex items-center text-primary-blue hover:text-blue-700 mt-4 text-sm"
            >
              View all reviews <ArrowRight size={16} className="ml-1" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;