const mongoose = require('mongoose');

async function updateUser() {
  try {
    await mongoose.connect('mongodb://localhost:27017/skillswap');
    
    // Update User A with coding skill
    const result = await mongoose.connection.db.collection('users').updateOne(
      { email: 'a@gmail.com' },
      { 
        $set: { 
          skills: ['coding', 'javascript'],
          skillsToLearn: ['design'],
          location: 'Test City'
        } 
      }
    );
    
    console.log('✅ User updated:', result.modifiedCount, 'document modified');
    
    // Check the updated user
    const user = await mongoose.connection.db.collection('users').findOne({ email: 'a@gmail.com' });
    console.log('📊 Updated user:', {
      name: user.name,
      skills: user.skills,
      skillsToLearn: user.skillsToLearn
    });
    
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await mongoose.disconnect();
  }
}

updateUser();