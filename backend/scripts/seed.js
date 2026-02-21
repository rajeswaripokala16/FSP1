const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');

dotenv.config();

const User = require('../models/User');
const Job = require('../models/Job');
const Application = require('../models/Application');

// Sample data
const users = [
  {
    name: 'John Recruiter',
    email: 'recruiter@example.com',
    password: 'password123',
    role: 'recruiter',
    company: 'TechCorp Inc.',
    companyWebsite: 'https://techcorp.example.com',
    phone: '+1234567890',
    emailVerified: true
  },
  {
    name: 'Jane Seeker',
    email: 'seeker@example.com',
    password: 'password123',
    role: 'seeker',
    skills: ['React', 'Node.js', 'MongoDB', 'TypeScript'],
    experience: 3,
    education: 'Bachelor in Computer Science',
    bio: 'Passionate full-stack developer with 3 years of experience',
    phone: '+1234567891',
    emailVerified: true,
    preferences: {
      jobAlerts: true,
      emailNotifications: true,
      jobTypes: ['Full-time', 'Remote'],
      preferredLocations: ['Remote', 'San Francisco']
    }
  }
];

const jobs = [
  {
    title: 'Senior Frontend Developer',
    company: 'TechCorp Inc.',
    location: 'San Francisco, CA',
    isRemote: true,
    salary: {
      min: 120000,
      max: 160000,
      currency: 'USD',
      period: 'yearly'
    },
    description: 'We are looking for an experienced Frontend Developer to join our team. You will be responsible for building beautiful, responsive web applications using modern frameworks.',
    requirements: 'Minimum 5 years of experience with React, TypeScript, and modern CSS frameworks. Strong understanding of web performance and accessibility.',
    responsibilities: 'Build and maintain web applications, collaborate with designers and backend developers, write clean and maintainable code.',
    skills: ['React', 'TypeScript', 'Tailwind CSS', 'Git'],
    type: 'Full-time',
    experienceLevel: 'Senior',
    educationLevel: 'Bachelor',
    benefits: ['Health Insurance', '401k', 'Remote Work', 'Flexible Hours'],
    numberOfOpenings: 2,
    status: 'active'
  },
  {
    title: 'Full Stack Engineer',
    company: 'InnovateX Solutions',
    location: 'New York, NY',
    isRemote: false,
    salary: {
      min: 100000,
      max: 140000,
      currency: 'USD',
      period: 'yearly'
    },
    description: 'Join our innovative team to build cutting-edge web applications. We work with the latest technologies and follow best practices.',
    requirements: 'Experience with both frontend and backend development. Proficiency in React, Node.js, and databases.',
    responsibilities: 'Develop full-stack features, participate in code reviews, mentor junior developers.',
    skills: ['React', 'Node.js', 'PostgreSQL', 'Docker'],
    type: 'Full-time',
    experienceLevel: 'Mid',
    educationLevel: 'Bachelor',
    benefits: ['Health Insurance', 'Stock Options', 'Gym Membership'],
    numberOfOpenings: 1,
    status: 'active'
  },
  {
    title: 'DevOps Engineer',
    company: 'CloudScale Systems',
    location: 'Remote',
    isRemote: true,
    salary: {
      min: 110000,
      max: 150000,
      currency: 'USD',
      period: 'yearly'
    },
    description: 'Help us scale our cloud infrastructure and improve our deployment processes. Work with cutting-edge DevOps tools.',
    requirements: 'Strong experience with AWS, Docker, Kubernetes, and CI/CD pipelines. Understanding of infrastructure as code.',
    responsibilities: 'Manage cloud infrastructure, automate deployment processes, monitor system performance.',
    skills: ['AWS', 'Docker', 'Kubernetes', 'Terraform', 'Jenkins'],
    type: 'Remote',
    experienceLevel: 'Mid',
    educationLevel: 'Bachelor',
    benefits: ['Fully Remote', 'Conference Budget', 'Learning Stipend'],
    numberOfOpenings: 1,
    status: 'active'
  }
];

async function seedDatabase() {
  let mongoServer;
  try {
    // Connect to MongoDB with fallback to in-memory
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/jobmatch';
    
    try {
      await mongoose.connect(mongoUri);
      console.log('✅ Connected to MongoDB');
    } catch (connectErr) {
      // Fallback to in-memory MongoDB for development
      console.warn('⚠️  Failed to connect to MongoDB:', connectErr.message);
      console.log('📦 Starting in-memory MongoDB for development...');
      
      const { MongoMemoryServer } = require('mongodb-memory-server');
      mongoServer = await MongoMemoryServer.create();
      const memoryUri = mongoServer.getUri();
      
      await mongoose.connect(memoryUri);
      console.log('✅ Connected to MongoDB (In-Memory)');
    }

    // Clear existing data
    await User.deleteMany({});
    await Job.deleteMany({});
    await Application.deleteMany({});
    console.log('🗑️  Cleared existing data');

    // Hash passwords and create users
    const hashedUsers = await Promise.all(
      users.map(async (user) => {
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(user.password, salt);
        return { ...user, password: hashedPassword };
      })
    );

    const createdUsers = await User.insertMany(hashedUsers);
    console.log(`👥 Created ${createdUsers.length} users`);

    // Find the recruiter to assign to jobs
    const recruiter = createdUsers.find(u => u.role === 'recruiter');

    // Create jobs with the recruiter as postedBy
    const jobsWithRecruiter = jobs.map(job => ({
      ...job,
      postedBy: recruiter._id
    }));

    const createdJobs = await Job.insertMany(jobsWithRecruiter);
    console.log(`💼 Created ${createdJobs.length} jobs`);

    // Create a sample application
    const seeker = createdUsers.find(u => u.role === 'seeker');
    const sampleJob = createdJobs[0];

    const application = await Application.create({
      jobId: sampleJob._id,
      seekerId: seeker._id,
      seekerName: seeker.name,
      seekerEmail: seeker.email,
      coverLetter: 'I am very interested in this position and believe my skills align well with your requirements.',
      status: 'Applied'
    });

    console.log('📝 Created sample application');

    console.log('\n✅ Database seeded successfully!');
    console.log('\n📧 Test Credentials:');
    console.log('Recruiter: recruiter@example.com / password123');
    console.log('Seeker: seeker@example.com / password123');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    if (mongoServer) mongoServer.stop();
    process.exit(1);
  }
}

seedDatabase();