const express = require('express');
const Review = require('../models/Review');
const { protect } = require('../middleware/auth');
const router = express.Router();

// Create review
router.post('/', protect, async (req, res) => {
  try {
    req.body.reviewer = req.user.id;
    const review = await Review.create(req.body);

    res.status(201).json({
      success: true,
      review
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

// Get reviews for user
router.get('/user/:userId', async (req, res) => {
  try {
    const reviews = await Review.find({ reviewee: req.params.userId })
      .populate('reviewer', 'name avatar')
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

module.exports = router;