const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    minlength: [2, 'Name must be at least 2 characters'],
    maxlength: [100, 'Name cannot exceed 100 characters']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email']
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [8, 'Password must be at least 8 characters']
  },
  role: {
    type: String,
    enum: {
      values: ['seeker', 'recruiter'],
      message: 'Role must be either seeker or recruiter'
    },
    default: 'seeker'
  },
  // Job Seeker specific fields
  skills: [{
    type: String,
    trim: true
  }],
  experience: {
    type: Number,
    default: 0,
    min: [0, 'Experience cannot be negative'],
    max: [50, 'Experience seems too high']
  },
  education: {
    type: String,
    trim: true
  },
  bio: {
    type: String,
    maxlength: [500, 'Bio cannot exceed 500 characters']
  },
  resume: {
    type: String,
    trim: true
  },
  resumeUrl: {
    type: String,
    trim: true
  },
  portfolio: {
    type: String,
    trim: true
  },
  linkedin: {
    type: String,
    trim: true
  },
  github: {
    type: String,
    trim: true
  },
  
  // Recruiter specific fields
  company: {
    type: String,
    trim: true
  },
  companyWebsite: {
    type: String,
    trim: true
  },
  companySize: {
    type: String,
    enum: ['1-10', '11-50', '51-200', '201-500', '500+', '']
  },
  
  // Contact information
  phone: {
    type: String,
    trim: true,
    match: [/^[\d\s\-\+\(\)]+$/, 'Please provide a valid phone number']
  },
  location: {
    city: String,
    state: String,
    country: String
  },
  
  // Preferences
  preferences: {
    jobAlerts: {
      type: Boolean,
      default: true
    },
    emailNotifications: {
      type: Boolean,
      default: true
    },
    desiredSalary: Number,
    jobTypes: [{
      type: String,
      enum: ['Full-time', 'Part-time', 'Remote', 'Contract', 'Internship']
    }],
    preferredLocations: [String]
  },
  
  // Account verification
  emailVerified: {
    type: Boolean,
    default: false
  },
  verificationToken: String,
  
  // Password reset
  resetToken: String,
  resetTokenExpiry: Date,
  
  // Profile completion
  profileCompleted: {
    type: Boolean,
    default: false
  },
  
  // Account status
  isActive: {
    type: Boolean,
    default: true
  },
  lastLogin: Date,
  
  // Timestamps
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update the updatedAt timestamp before saving
userSchema.pre('save', async function(next) {
  try {
    this.updatedAt = Date.now();
    next();
  } catch (error) {
    next(error);
  }
});

// Index for efficient searching
userSchema.index({ role: 1 });
userSchema.index({ skills: 1 });
userSchema.index({ 'location.city': 1 });

module.exports = mongoose.model('User', userSchema);