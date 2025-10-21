import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import { Star, User, Calendar, Trash2, Plus } from 'lucide-react';
import toast from 'react-hot-toast';

const Reviews = () => {
  const [reviews, setReviews] = useState([]);
  const [userReviews, setUserReviews] = useState([]);
  const [completedSessions, setCompletedSessions] = useState([]);
  const [activeTab, setActiveTab] = useState('received');
  const [loading, setLoading] = useState(true);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewForm, setReviewForm] = useState({
    reviewee: '',
    session: '',
    rating: 5,
    comment: ''
  });
  const { user } = useAuth();

  useEffect(() => {
    fetchReviews();
  }, [activeTab]);

  useEffect(() => {
    if (showReviewForm) {
      fetchCompletedSessions();
    }
  }, [showReviewForm]);

  const fetchReviews = async () => {
    try {
      setLoading(true);
      if (activeTab === 'received') {
        const response = await axios.get(`/api/reviews/user/${user.id}`);
        setReviews(response.data.reviews);
      } else {
        const response = await axios.get('/api/reviews/my-reviews');
        setUserReviews(response.data.reviews);
      }
    } catch (error) {
      toast.error('Failed to load reviews');
    } finally {
      setLoading(false);
    }
  };

  const fetchCompletedSessions = async () => {
    try {
      const response = await axios.get('/api/sessions/my-sessions');
      const completed = response.data.sessions.filter(s => s.status === 'completed');
      setCompletedSessions(completed);
    } catch (error) {
      console.error('Failed to load completed sessions:', error);
    }
  };

  const submitReview = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/reviews', reviewForm);
      toast.success('Review submitted successfully!');
      setShowReviewForm(false);
      setReviewForm({
        reviewee: '',
        session: '',
        rating: 5,
        comment: ''
      });
      fetchReviews();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit review');
    }
  };

  const handleSessionSelect = (e) => {
    const sessionId = e.target.value;
    const session = completedSessions.find(s => s._id === sessionId);
    if (session) {
      // Determine who to review (the other person in the session)
      const revieweeId = session.host._id === user.id ? session.attendee._id : session.host._id;
      setReviewForm({
        ...reviewForm,
        session: sessionId,
        reviewee: revieweeId
      });
    }
  };

  const deleteReview = async (reviewId) => {
    if (!window.confirm('Are you sure you want to delete this review?')) return;

    try {
      await axios.delete(`/api/reviews/${reviewId}`);
      toast.success('Review deleted successfully');
      fetchReviews();
    } catch (error) {
      toast.error('Failed to delete review');
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const renderStars = (rating, interactive = false, onRatingChange = null) => {
    return (
      <div className="flex items-center space-x-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type={interactive ? "button" : "button"}
            onClick={interactive ? () => onRatingChange(star) : undefined}
            className={interactive ? "focus:outline-none" : ""}
            disabled={!interactive}
          >
            <Star
              size={20}
              className={star <= rating ? 
                'text-amber-500 fill-amber-500 hover:text-amber-600' : 
                'text-gray-300 hover:text-amber-400'
              }
            />
          </button>
        ))}
        {!interactive && (
          <span className="ml-2 text-sm text-gray-600">({rating}.0)</span>
        )}
      </div>
    );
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
        <div className="mb-8">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-text-dark mb-2">Reviews & Ratings</h1>
              <p className="text-gray-600">Manage your reviews and see what others think about your skills</p>
            </div>
            <button
              onClick={() => setShowReviewForm(true)}
              className="bg-primary-blue text-white px-6 py-3 rounded-2xl hover:bg-blue-700 transition-colors flex items-center"
            >
              <Plus className="mr-2" size={20} />
              Leave Review
            </button>
          </div>
        </div>

        {/* Review Form Modal */}
        {showReviewForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-2xl p-6 w-full max-w-md">
              <h2 className="text-xl font-semibold mb-4">Leave a Review</h2>
              <form onSubmit={submitReview} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Select Completed Session</label>
                  <select
                    value={reviewForm.session}
                    onChange={handleSessionSelect}
                    className="w-full p-3 border border-gray-300 rounded-2xl focus:ring-2 focus:ring-primary-blue"
                    required
                  >
                    <option value="">-- Select a session --</option>
                    {completedSessions.map((session) => {
                      const otherPerson = session.host._id === user.id ? session.attendee : session.host;
                      return (
                        <option key={session._id} value={session._id}>
                          {session.title} - with {otherPerson.name} ({session.skill})
                        </option>
                      );
                    })}
                  </select>
                  {completedSessions.length === 0 && (
                    <p className="text-sm text-gray-500 mt-2">No completed sessions available to review</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Rating</label>
                  {renderStars(reviewForm.rating, true, (rating) => 
                    setReviewForm({ ...reviewForm, rating })
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Comment</label>
                  <textarea
                    value={reviewForm.comment}
                    onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                    className="w-full p-3 border border-gray-300 rounded-2xl focus:ring-2 focus:ring-primary-blue"
                    rows="3"
                    placeholder="Share your experience..."
                    required
                  />
                </div>
                <div className="flex space-x-4">
                  <button
                    type="submit"
                    className="flex-1 bg-primary-blue text-white py-3 rounded-2xl hover:bg-blue-700 transition-colors"
                  >
                    Submit Review
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowReviewForm(false)}
                    className="flex-1 bg-gray-300 text-gray-700 py-3 rounded-2xl hover:bg-gray-400 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="bg-white rounded-2xl shadow-lg mb-6">
          <div className="border-b border-gray-200">
            <nav className="flex -mb-px">
              <button
                onClick={() => setActiveTab('received')}
                className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                  activeTab === 'received'
                    ? 'border-primary-blue text-primary-blue'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Reviews Received
              </button>
              <button
                onClick={() => setActiveTab('given')}
                className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                  activeTab === 'given'
                    ? 'border-primary-blue text-primary-blue'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Reviews Given
              </button>
            </nav>
          </div>
        </div>

        {/* Reviews Content */}
        <div className="bg-white rounded-2xl shadow-lg">
          {activeTab === 'received' ? (
            <div className="p-6">
              <h2 className="text-xl font-semibold text-text-dark mb-6">
                Reviews About You ({reviews.length})
              </h2>
              
              {reviews.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  <Star size={48} className="mx-auto mb-4 text-gray-300" />
                  <p>No reviews yet</p>
                  <p className="text-sm">Complete skill sessions to receive reviews</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {reviews.map((review) => (
                    <div key={review._id} className="border-b border-gray-100 pb-6 last:border-b-0 last:pb-0">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center space-x-3">
                          <img
                            src={review.reviewer.avatar || '/images/default-avatar.png'}
                            alt={review.reviewer.name}
                            className="w-10 h-10 rounded-full"
                          />
                          <div>
                            <h3 className="font-semibold text-text-dark">{review.reviewer.name}</h3>
                            {renderStars(review.rating)}
                          </div>
                        </div>
                        <div className="text-sm text-gray-500 flex items-center">
                          <Calendar size={14} className="mr-1" />
                          {formatDate(review.createdAt)}
                        </div>
                      </div>
                      <p className="text-gray-700">{review.comment}</p>
                      {review.session && (
                        <div className="mt-2">
                          <span className="inline-block bg-primary-teal text-white text-xs px-2 py-1 rounded-full">
                            Session: {review.session.skill}
                          </span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="p-6">
              <h2 className="text-xl font-semibold text-text-dark mb-6">
                Reviews You've Given ({userReviews.length})
              </h2>
              
              {userReviews.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  <User size={48} className="mx-auto mb-4 text-gray-300" />
                  <p>No reviews given yet</p>
                  <p className="text-sm">Complete skill sessions to leave reviews</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {userReviews.map((review) => (
                    <div key={review._id} className="border-b border-gray-100 pb-6 last:border-b-0 last:pb-0">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center space-x-3">
                          <img
                            src={review.reviewee.avatar || '/images/default-avatar.png'}
                            alt={review.reviewee.name}
                            className="w-10 h-10 rounded-full"
                          />
                          <div>
                            <h3 className="font-semibold text-text-dark">{review.reviewee.name}</h3>
                            {renderStars(review.rating)}
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <div className="text-sm text-gray-500 flex items-center">
                            <Calendar size={14} className="mr-1" />
                            {formatDate(review.createdAt)}
                          </div>
                          <button
                            onClick={() => deleteReview(review._id)}
                            className="text-red-500 hover:text-red-700 transition-colors"
                            title="Delete review"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                      <p className="text-gray-700">{review.comment}</p>
                      {review.session && (
                        <div className="mt-2">
                          <span className="inline-block bg-primary-blue text-white text-xs px-2 py-1 rounded-full">
                            Session: {review.session.skill}
                          </span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Reviews;