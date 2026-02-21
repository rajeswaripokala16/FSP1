const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema({
  jobId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Job',
    required: true,
    index: true
  },
  seekerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  seekerName: {
    type: String,
    required: true
  },
  seekerEmail: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: {
      values: ['Applied', 'Under Review', 'Shortlisted', 'Interview Scheduled', 'Interview Completed', 'Rejected', 'Accepted', 'Withdrawn'],
      message: 'Invalid application status'
    },
    default: 'Applied'
  },
  coverLetter: {
    type: String,
    maxlength: [2000, 'Cover letter cannot exceed 2000 characters']
  },
  resumeUrl: {
    type: String
  },
  answers: [{
    question: String,
    answer: String
  }],
  // Interview details
  interview: {
    scheduled: {
      type: Boolean,
      default: false
    },
    date: Date,
    time: String,
    location: String,
    type: {
      type: String,
      enum: ['Phone', 'Video', 'In-person', 'Not Set']
    },
    notes: String
  },
  // Timeline tracking
  timeline: [{
    status: String,
    note: String,
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    date: {
      type: Date,
      default: Date.now
    }
  }],
  // Recruiter notes
  recruiterNotes: {
    type: String,
    maxlength: [1000, 'Notes cannot exceed 1000 characters']
  },
  rating: {
    type: Number,
    min: 1,
    max: 5
  },
  appliedAt: {
    type: Date,
    default: Date.now,
    index: true
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Compound index to prevent duplicate applications
applicationSchema.index({ jobId: 1, seekerId: 1 }, { unique: true });
applicationSchema.index({ status: 1, appliedAt: -1 });

// Update timestamp before saving
applicationSchema.pre('save', function() {
  this.updatedAt = Date.now();
  
  // Add to timeline if status changed
  if (this.isModified('status')) {
    if (!this.timeline) {
      this.timeline = [];
    }
    this.timeline.push({
      status: this.status,
      date: new Date()
    });
  }
});

module.exports = mongoose.model('Application', applicationSchema);