const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

async function testConnection() {
  let mongoServer;
  
  try {
    console.log('🔄 Testing MongoDB connection...\n');
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/jobmatch';
    console.log('MongoDB URI:', mongoUri.substring(0, 60) + '...');
    
    // Try to connect to provided URI first
    try {
      await mongoose.connect(mongoUri);
      console.log('✅ MongoDB connected successfully!\n');
    } catch (connectErr) {
      // Fallback to in-memory MongoDB for development
      console.warn('⚠️  Failed to connect to MongoDB:', connectErr.message);
      console.log('📦 Starting in-memory MongoDB for development...');
      
      const { MongoMemoryServer } = require('mongodb-memory-server');
      mongoServer = await MongoMemoryServer.create();
      const memoryUri = mongoServer.getUri();
      
      await mongoose.connect(memoryUri);
      console.log('✅ MongoDB (In-Memory) connected successfully\n');
    }
    
    // Test collections
    const collections = await mongoose.connection.db.listCollections().toArray();
    console.log('📊 Available collections:', collections.map(c => c.name).join(', ') || 'None (run npm run seed)');
    
    // Count documents
    const User = require('../models/User');
    const Job = require('../models/Job');
    const Application = require('../models/Application');
    
    const userCount = await User.countDocuments();
    const jobCount = await Job.countDocuments();
    const appCount = await Application.countDocuments();
    
    console.log(`\n📈 Database Stats:`);
    console.log(`   Users: ${userCount}`);
    console.log(`   Jobs: ${jobCount}`);
    console.log(`   Applications: ${appCount}`);
    
    if (userCount === 0) {
      console.log('\n💡 Tip: Run "npm run seed" to populate with test data');
    }
    
    await mongoose.connection.close();
    console.log('\n✅ Connection test completed');
    process.exit(0);
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error.message);
    console.log('\n🔧 Troubleshooting:');
    console.log('   1. Make sure MongoDB is running OR');
    console.log('   2. System will use in-memory database automatically');
    console.log('   3. Check MONGODB_URI in .env file');
    if (mongoServer) mongoServer.stop();
    process.exit(1);
  }
}

testConnection();