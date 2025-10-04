const express = require('express');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(express.json());

// Test route
app.get('/api/test', (req, res) => {
  res.json({ message: 'Debug server is working!' });
});

console.log('🔍 Testing route imports...');

// Test each route file individually
const routes = [
  { name: 'auth', path: './routes/auth' },
  { name: 'users', path: './routes/users' },
  { name: 'sessions', path: './routes/sessions' },
  { name: 'messages', path: './routes/messages' },
  { name: 'reviews', path: './routes/reviews' },
  { name: 'dashboard', path: './routes/dashboard' }
];

routes.forEach(route => {
  try {
    const router = require(route.path);
    if (typeof router === 'function') {
      console.log(`✅ ${route.name} - OK`);
    } else {
      console.log(`❌ ${route.name} - Not a function (type: ${typeof router})`);
    }
  } catch (error) {
    console.log(`❌ ${route.name} - Error: ${error.message}`);
  }
});

app.listen(PORT, () => {
  console.log(`\n🚀 Debug server running on port ${PORT}`);
});