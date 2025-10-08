const mongoose = require('mongoose');

async function checkUsers() {
  try {
    // Connect to MongoDB
    await mongoose.connect('mongodb://localhost:27017/skillswap');
    console.log('✅ Connected to MongoDB');

    // Get all users
    const users = await mongoose.connection.db.collection('users').find({}).toArray();
    
    console.log('\n📊 ALL USERS IN DATABASE:');
    console.log('=' .repeat(50));
    
    users.forEach((user, index) => {
      console.log(`\n👤 User ${index + 1}:`);
      console.log(`   Name: ${user.name}`);
      console.log(`   Email: ${user.email}`);
      console.log(`   Skills: ${user.skills ? user.skills.join(', ') : 'None'}`);
      console.log(`   Skills to Learn: ${user.skillsToLearn ? user.skillsToLearn.join(', ') : 'None'}`);
      console.log(`   Location: ${user.location || 'Not set'}`);
    });
    
    console.log('\n' + '=' .repeat(50));
    console.log(`Total users: ${users.length}`);
    
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await mongoose.disconnect();
  }
}

checkUsers();