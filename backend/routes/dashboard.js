const express = require('express');
const Session = require('../models/Session');
const Message = require('../models/Message');
const Review = require('../models/Reviews');
const { protect } = require('../middleware/auth');
const router = express.Router();

router.get('/', protect, async (req, res) => {
  try {
    const userId = req.user.id;

    const [
      upcomingSessions,
      completedSessions,
      unreadMessages,
      reviews
    ] = await Promise.all([
      Session.countDocuments({
        $or: [{ host: userId }, { attendee: userId }],
        status: { $in: ['pending', 'confirmed'] },
        scheduledAt: { $gte: new Date() }
      }),
      Session.countDocuments({
        $or: [{ host: userId }, { attendee: userId }],
        status: 'completed'
      }),
      Message.countDocuments({
        to: userId,
        read: false
      }),
      Review.find({ reviewee: userId })
        .populate('reviewer', 'name avatar')
        .sort({ createdAt: -1 })
        .limit(5)
    ]);

    res.status(200).json({
      success: true,
      data: {
        stats: {
          upcomingSessions,
          completedSessions,
          unreadMessages,
          totalReviews: reviews.length
        },
        recentReviews: reviews
      }
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;