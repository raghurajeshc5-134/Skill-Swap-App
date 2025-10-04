const express = require('express');
const Session = require('../models/Session');
const { protect } = require('../middleware/auth');
const router = express.Router();

// Create session
router.post('/', protect, async (req, res) => {
  try {
    req.body.host = req.user.id;
    const session = await Session.create(req.body);

    res.status(201).json({
      success: true,
      session
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

// Get user sessions
router.get('/my-sessions', protect, async (req, res) => {
  try {
    const sessions = await Session.find({
      $or: [{ host: req.user.id }, { attendee: req.user.id }]
    })
    .populate('host', 'name avatar')
    .populate('attendee', 'name avatar')
    .sort({ scheduledAt: -1 });

    res.status(200).json({
      success: true,
      count: sessions.length,
      sessions
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;