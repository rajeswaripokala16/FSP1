const mongoose = require('mongoose');

const resumeSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  title: {
    type: String,
    required: true,
    maxlength: [100, 'Resume title cannot exceed 100 characters']
  },
  fileName: {
    type: String,
    required: true
  },
  fileUrl: {
    type: String,
    required: true
  },
  fileType: {
    type: String,
    enum: ['pdf', 'doc', 'docx', 'txt'],
    required: true
  },
  fileSize: {
    type: Number,
    required: true
  },
  // Parsed content for search and matching
  parsedContent: {
    text: String,
    skills: [String],
    experience: [{
      company: String,
      position: String,
      duration: String,
      description: String
    }],
    education: [{
      institution: String,
      degree: String,
      year: String
    }],
    contactInfo: {
      email: String,
      phone: String,
      linkedin: String,
      github: String
    }
  },
  // Resume builder data (if created with builder)
  builderData: {
    template: String,
    sections: [{
      type: {
        type: String,
        enum: ['personal', 'experience', 'education', 'skills', 'projects', 'certifications']
      },
      title: String,
      content: mongoose.Schema.Types.Mixed,
      order: Number
    }]
  },
  // Visibility settings
  visibility: {
    type: String,
    enum: ['private', 'public', 'recruiters_only'],
    default: 'private'
  },
  // Analytics
  analytics: {
    views: {
      type: Number,
      default: 0
    },
    downloads: {
      type: Number,
      default: 0
    },
    lastViewed: Date
  },
  // Template information
  template: {
    type: String,
    enum: ['modern', 'classic', 'minimal', 'creative', 'professional'],
    default: 'modern'
  },
  // Version control
  version: {
    type: Number,
    default: 1
  },
  isPrimary: {
    type: Boolean,
    default: false
  },
  isActive: {
    type: Boolean,
    default: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Indexes for efficient querying
resumeSchema.index({ userId: 1, isActive: 1 });
resumeSchema.index({ userId: 1, isPrimary: 1 });
resumeSchema.index({ visibility: 1 });

// Update timestamp before saving
resumeSchema.pre('save', function() {
  this.updatedAt = Date.now();
});

// Helper method to extract skills from text
resumeSchema.methods.extractSkills = function() {
  const commonSkills = [
    'javascript', 'python', 'java', 'c++', 'c#', 'php', 'ruby', 'go', 'rust',
    'react', 'angular', 'vue', 'node.js', 'express', 'django', 'flask',
    'html', 'css', 'sass', 'bootstrap', 'tailwind',
    'mongodb', 'mysql', 'postgresql', 'redis', 'elasticsearch',
    'aws', 'azure', 'gcp', 'docker', 'kubernetes', 'jenkins',
    'git', 'linux', 'agile', 'scrum', 'kanban'
  ];

  const text = this.parsedContent?.text?.toLowerCase() || '';
  const foundSkills = commonSkills.filter(skill =>
    text.includes(skill.toLowerCase())
  );

  return foundSkills;
};

module.exports = mongoose.model('Resume', resumeSchema);
