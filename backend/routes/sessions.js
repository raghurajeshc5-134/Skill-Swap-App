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
    .populate('host', 'name avatar email')
    .populate('attendee', 'name avatar email')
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

// Get single session
router.get('/:id', protect, async (req, res) => {
  try {
    const session = await Session.findById(req.params.id)
      .populate('host', 'name avatar email')
      .populate('attendee', 'name avatar email');

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found'
      });
    }

    // Check if user is part of this session
    if (session.host._id.toString() !== req.user.id && 
        session.attendee._id.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this session'
      });
    }

    res.status(200).json({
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

// Update session status
router.put('/:id/status', protect, async (req, res) => {
  try {
    const { status } = req.body;
    
    const session = await Session.findById(req.params.id);

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found'
      });
    }

    // Only host can update status
    if (session.host.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Only the host can update session status'
      });
    }

    session.status = status;
    await session.save();

    const updatedSession = await Session.findById(req.params.id)
      .populate('host', 'name avatar email')
      .populate('attendee', 'name avatar email');

    res.status(200).json({
      success: true,
      session: updatedSession
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

// Update session details
router.put('/:id', protect, async (req, res) => {
  try {
    const session = await Session.findById(req.params.id);

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found'
      });
    }

    // Only host can update session
    if (session.host.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Only the host can update this session'
      });
    }

    const updatedSession = await Session.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    )
    .populate('host', 'name avatar email')
    .populate('attendee', 'name avatar email');

    res.status(200).json({
      success: true,
      session: updatedSession
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

// Delete session
router.delete('/:id', protect, async (req, res) => {
  try {
    const session = await Session.findById(req.params.id);

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found'
      });
    }

    // Only host can delete session
    if (session.host.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Only the host can delete this session'
      });
    }

    await session.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Session deleted successfully'
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;