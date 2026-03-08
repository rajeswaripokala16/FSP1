const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const http = require('http');
const socketIo = require('socket.io');
const { apiLimiter, authLimiter } = require('./middleware/rateLimit');

dotenv.config();

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

const PORT = process.env.PORT || 5000;

let mongoServer;
const connectedUsers = {}; // Track online users

// Middleware
app.use(cors({
  origin: '*',  // Allow all origins for development
  credentials: false
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Serve uploaded files statically
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Apply rate limiting
// Disabled for development - uncomment for production
// app.use('/api/', apiLimiter);

// Request logging middleware
app.use((req, res, next) => {
  console.log(`📨 ${req.method} ${req.path}`);
  next();
});

// MongoDB connection with fallback to in-memory server for development
const connectDB = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/jobmatch';
    
    // Try to connect to provided URI first
    try {
      await mongoose.connect(mongoUri);
      console.log('✅ MongoDB connected successfully to:', mongoUri.substring(0, 50) + '...');
    } catch (connectErr) {
      // Fallback to in-memory MongoDB for development
      console.warn('⚠️ Failed to connect to MongoDB:', connectErr.message);
      console.log('📦 Starting in-memory MongoDB for development...');
      
      const { MongoMemoryServer } = require('mongodb-memory-server');
      mongoServer = await MongoMemoryServer.create();
      const memoryUri = mongoServer.getUri();
      
      await mongoose.connect(memoryUri);
      console.log('✅ MongoDB (In-Memory) connected successfully');
    }
  } catch (err) {
    console.error('❌ Fatal: Could not connect to MongoDB:', err.message);
    process.exit(1);
  }
};

// Start DB connection
connectDB();

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development',
    dbConnected: mongoose.connection.readyState === 1
  });
});

// Initialize test data endpoint
app.get('/api/init', async (req, res) => {
  try {
    const User = require('./models/User');
    const bcrypt = require('bcryptjs');
    
    const userCount = await User.countDocuments();
    
    if (userCount === 0) {
      console.log('📦 Creating test users for development...');
      
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash('password123', salt);
      
      const testUsers = [
        {
          name: 'Test Seeker',
          email: 'seeker@test.com',
          password: hashedPassword,
          role: 'seeker',
          emailVerified: true,
          skills: ['React', 'Node.js'],
          experience: 2,
          education: 'Bachelor',
          bio: 'Test account for job seeker'
        },
        {
          name: 'Test Recruiter',
          email: 'recruiter@test.com',
          password: hashedPassword,
          role: 'recruiter',
          emailVerified: true,
          company: 'Test Company',
          companyWebsite: 'https://test.com',
          bio: 'Test account for recruiter'
        }
      ];
      
      await User.insertMany(testUsers);
      console.log('✅ Test users created successfully');
      
      return res.json({
        message: 'Test users created successfully',
        users: [
          { email: 'seeker@test.com', password: 'password123', role: 'seeker' },
          { email: 'recruiter@test.com', password: 'password123', role: 'recruiter' }
        ]
      });
    }
    
    res.json({ message: 'Users already exist in database' });
  } catch (err) {
    console.error('Init error:', err);
    res.status(500).json({ message: 'Initialization failed: ' + err.message });
  }
});

// API Routes
// Note: authLimiter disabled for development
app.use('/api/auth', require('./routes/auth'));
app.use('/api/jobs', require('./routes/jobs'));
app.use('/api/applications', require('./routes/applications'));
app.use('/api/users', require('./routes/users'));
app.use('/api/saved-jobs', require('./routes/savedJobs'));
app.use('/api/notifications', require('./routes/notifications'));
app.use('/api/messages', require('./routes/messages'));
app.use('/api/resumes', require('./routes/resumes'));
app.use('/api/interviews', require('./routes/interviews'));
app.use('/api/upload', require('./routes/upload'));

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Error:', err);
  
  if (err.name === 'ValidationError') {
    return res.status(400).json({
      message: 'Validation Error',
      errors: Object.values(err.errors).map(e => e.message)
    });
  }
  
  if (err.name === 'CastError') {
    return res.status(400).json({ message: 'Invalid ID format' });
  }
  
  if (err.code === 11000) {
    return res.status(400).json({ message: 'Duplicate entry' });
  }
  
  res.status(err.status || 500).json({
    message: err.message || 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// Socket.io connection handling
io.on('connection', (socket) => {
  console.log(`✅ User connected: ${socket.id}`);
  
  // User comes online
  socket.on('user_online', (userId) => {
    connectedUsers[userId] = socket.id;
    console.log(`📱 User ${userId} is online`);
    io.emit('user_status_change', { userId, status: 'online' });
  });
  
  // User goes offline
  socket.on('disconnect', () => {
    for (const userId in connectedUsers) {
      if (connectedUsers[userId] === socket.id) {
        delete connectedUsers[userId];
        console.log(`📱 User ${userId} is offline`);
        io.emit('user_status_change', { userId, status: 'offline' });
      }
    }
    console.log(`❌ User disconnected: ${socket.id}`);
  });
  
  // Send message in real-time
  socket.on('send_message', (data) => {
    const recipientSocketId = connectedUsers[data.recipientId];
    if (recipientSocketId) {
      io.to(recipientSocketId).emit('receive_message', data);
    }
  });
  
  // Notify application status change
  socket.on('application_status_change', (data) => {
    io.emit('application_updated', data);
  });
  
  // Notify new job posted
  socket.on('new_job_posted', (jobData) => {
    io.emit('job_posted', jobData);
  });
  
  // Notify typing indicator
  socket.on('typing', (data) => {
    const recipientSocketId = connectedUsers[data.recipientId];
    if (recipientSocketId) {
      io.to(recipientSocketId).emit('user_typing', { userId: data.userId });
    }
  });
  
  // Notification for new application
  socket.on('new_application', (data) => {
    io.emit('application_received', data);
  });
  
  // Connection request
  socket.on('send_connection_request', (data) => {
    const recipientSocketId = connectedUsers[data.recipientId];
    if (recipientSocketId) {
      io.to(recipientSocketId).emit('connection_request_received', data);
    }
  });
});

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('SIGTERM signal received: closing HTTP server');
  try {
    await mongoose.connection.close();
    if (mongoServer) {
      await mongoServer.stop();
    }
    server.close();
    console.log('MongoDB connection closed');
    process.exit(0);
  } catch (err) {
    console.error('Error during shutdown:', err);
    process.exit(1);
  }
});

server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📝 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🌐 API available at: http://localhost:${PORT}/api`);
  console.log(`⚡ WebSocket (Socket.io) ready for real-time updates`);
});

module.exports = { app, server, io };
