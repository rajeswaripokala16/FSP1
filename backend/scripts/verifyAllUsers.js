const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

const User = require('../models/User');

async function verifyAllUsers() {
  let mongoServer;
  
  try {
    console.log('🔄 Verifying all users...\n');
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/jobmatch';
    
    // Try to connect to provided URI first
    try {
      await mongoose.connect(mongoUri);
      console.log('✅ MongoDB connected successfully');
    } catch (connectErr) {
      // Fallback to in-memory MongoDB for development
      console.warn('⚠️  Failed to connect to MongoDB:', connectErr.message);
      console.log('📦 Starting in-memory MongoDB for development...');
      
      const { MongoMemoryServer } = require('mongodb-memory-server');
      mongoServer = await MongoMemoryServer.create();
      const memoryUri = mongoServer.getUri();
      
      await mongoose.connect(memoryUri);
      console.log('✅ MongoDB (In-Memory) connected successfully');
    }
    
    // Find all unverified users
    const unverifiedUsers = await User.find({ emailVerified: false });
    console.log(`\n📊 Found ${unverifiedUsers.length} unverified users`);
    
    if (unverifiedUsers.length > 0) {
      console.log('\nUnverified users:');
      unverifiedUsers.forEach(user => {
        console.log(`  - ${user.email} (${user.name})`);
      });
      
      // Update all unverified users to verified
      const result = await User.updateMany(
        { emailVerified: false },
        { emailVerified: true }
      );
      
      console.log(`\n✅ Updated ${result.modifiedCount} users to verified`);
    } else {
      console.log('\n✅ All users are already verified');
    }
    
    // Show all users
    const allUsers = await User.find({}, 'name email emailVerified role');
    console.log('\n📋 All users in database:');
    allUsers.forEach(user => {
      const status = user.emailVerified ? '✅' : '❌';
      console.log(`  ${status} ${user.email} (${user.name}) - Role: ${user.role}`);
    });
    
  } catch (err) {
    console.error('❌ Error:', err.message);
  } finally {
    await mongoose.disconnect();
    console.log('\n✅ Disconnected from database');
    process.exit(0);
  }
}

verifyAllUsers();
