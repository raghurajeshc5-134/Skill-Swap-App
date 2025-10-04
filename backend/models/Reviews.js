const express = require('express');
const Review = require('./Reviews');
const User = require('./User');
const { protect } = require('../middleware/auth');
const router = express.Router();

// Create review
router.post('/', protect, async (req, res) => {
  try {
    const { reviewee, rating, comment, session } = req.body;
    
    // Check if review already exists for this session
    const existingReview = await Review.findOne({
      reviewer: req.user.id,
      session: session
    });

    if (existingReview) {
      return res.status(400).json({
        success: false,
        message: 'You have already reviewed this session'
      });
    }

    const review = await Review.create({
      reviewer: req.user.id,
      reviewee,
      rating,
      comment,
      session
    });

    // Update user's average rating
    await updateUserRating(reviewee);

    // Populate the review with user details
    const populatedReview = await Review.findById(review._id)
      .populate('reviewer', 'name avatar')
      .populate('reviewee', 'name avatar');

    res.status(201).json({
      success: true,
      review: populatedReview
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

// Get reviews for a user
router.get('/user/:userId', async (req, res) => {
  try {
    const reviews = await Review.find({ reviewee: req.params.userId })
      .populate('reviewer', 'name avatar')
      .populate('session', 'title skill')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: reviews.length,
      reviews
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

// Get reviews by current user
router.get('/my-reviews', protect, async (req, res) => {
  try {
    const reviews = await Review.find({ reviewer: req.user.id })
      .populate('reviewee', 'name avatar')
      .populate('session', 'title skill')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: reviews.length,
      reviews
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

// Update user's average rating
const updateUserRating = async (userId) => {
  try {
    const result = await Review.aggregate([
      { $match: { reviewee: require('mongoose').Types.ObjectId(userId) } },
      { 
        $group: {
          _id: '$reviewee',
          averageRating: { $avg: '$rating' },
          reviewsCount: { $sum: 1 }
        }
      }
    ]);

    if (result.length > 0) {
      await User.findByIdAndUpdate(userId, {
        rating: Math.round(result[0].averageRating * 10) / 10,
        reviewsCount: result[0].reviewsCount
      });
    }
  } catch (error) {
    console.error('Error updating user rating:', error);
  }
};

// Delete a review (only by the reviewer)
router.delete('/:id', protect, async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);

    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Review not found'
      });
    }

    // Check if the current user is the reviewer
    if (review.reviewer.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this review'
      });
    }

    const revieweeId = review.reviewee;
    await Review.findByIdAndDelete(req.params.id);

    // Update user's average rating after deletion
    await updateUserRating(revieweeId);

    res.status(200).json({
      success: true,
      message: 'Review deleted successfully'
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

// Test route
router.get('/test', (req, res) => {
  res.json({ message: 'Reviews route is working!' });
});

module.exports = router;