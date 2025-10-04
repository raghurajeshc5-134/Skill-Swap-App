const express = require('express');
const User = require('../models/User');
const { protect } = require('../middleware/auth');
const router = express.Router();

// Get user profile
router.get('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.status(200).json({
      success: true,
      user
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

// Update user profile
router.put('/:id', protect, async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    res.status(200).json({
      success: true,
      user
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

// Skill matching endpoint
router.get('/match/skills', protect, async (req, res) => {
  try {
    const currentUser = await User.findById(req.user.id);
    
    // Find users whose skillsOffered match current user's skillsNeeded
    const matches = await User.aggregate([
      {
        $match: {
          _id: { $ne: currentUser._id },
          'skillsOffered.skill': { $in: currentUser.skillsNeeded.map(s => s.skill) }
        }
      },
      {
        $addFields: {
          matchScore: {
            $size: {
              $setIntersection: [
                '$skillsOffered.skill',
                currentUser.skillsNeeded.map(s => s.skill)
              ]
            }
          }
        }
      },
      {
        $sort: { matchScore: -1, rating: -1 }
      },
      {
        $project: {
          name: 1,
          email: 1,
          avatar: 1,
          location: 1,
          skillsOffered: 1,
          skillsNeeded: 1,
          rating: 1,
          matchScore: 1
        }
      }
    ]);

    res.status(200).json({
      success: true,
      count: matches.length,
      matches
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;