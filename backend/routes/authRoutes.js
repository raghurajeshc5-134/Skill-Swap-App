const express = require('express');
const router = express.Router();

// POST /api/auth/register
router.post('/register', (req, res) => {
  console.log('📝 Registration attempt:', req.body);
  
  // Simple response for testing
  res.json({
    success: true,
    message: 'Registration successful!',
    token: 'test-jwt-token-123',
    user: {
      id: 1,
      name: req.body.name,
      email: req.body.email
    }
  });
});

// POST /api/auth/login
router.post('/login', (req, res) => {
  res.json({ message: 'Login endpoint' });
});

// GET /api/auth/me
router.get('/me', (req, res) => {
  res.json({ message: 'Me endpoint' });
});

module.exports = router;