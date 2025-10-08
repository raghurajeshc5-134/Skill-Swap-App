// ============================================
// ADD THIS CODE TO YOUR server.js FILE
// ============================================

// 1. ADD THESE IMPORTS AT THE TOP (after line 7):
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// 2. ADD THIS AFTER app.use(express.json()) - around line 25:

// Serve static files from uploads directory
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, 'uploads/avatars');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure multer for avatar uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadsDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'avatar-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed!'), false);
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  }
});

// 3. ADD THIS ROUTE AFTER THE app.put('/api/users/:id') route - around line 261:

// Upload avatar endpoint
app.put('/api/users/:id/avatar', upload.single('avatar'), async (req, res) => {
  try {
    const userId = req.params.id;
    
    console.log('📸 Avatar upload request for user:', userId);
    
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded'
      });
    }

    // Validate MongoDB ID
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid user ID'
      });
    }

    // Construct the avatar URL
    const avatarUrl = `/uploads/avatars/${req.file.filename}`;

    // Update user with new avatar
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { $set: { avatar: avatarUrl } },
      { new: true }
    );

    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    console.log('✅ Avatar updated successfully:', avatarUrl);

    res.json({
      success: true,
      message: 'Avatar uploaded successfully',
      user: {
        id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        bio: updatedUser.bio,
        skills: updatedUser.skills,
        skillsToLearn: updatedUser.skillsToLearn,
        location: updatedUser.location,
        availability: updatedUser.availability,
        avatar: updatedUser.avatar
      }
    });

  } catch (error) {
    console.error('❌ Avatar upload error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to upload avatar'
    });
  }
});

// 4. ALSO UPDATE THE PROFILE UPDATE ROUTE to include avatar in response:
// In app.put('/api/users/:id'), add avatar to the user object in the response:
/*
    res.json({
      success: true,
      message: 'Profile updated successfully',
      user: {
        id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        bio: updatedUser.bio,
        skills: updatedUser.skills,
        skillsToLearn: updatedUser.skillsToLearn,
        location: updatedUser.location,
        availability: updatedUser.availability,
        avatar: updatedUser.avatar  // ADD THIS LINE
      }
    });
*/
