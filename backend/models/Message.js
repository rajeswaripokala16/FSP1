const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  conversationId: {
    type: String,
    required: true,
    index: true
  },
  senderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  receiverId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  jobId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Job'
  },
  applicationId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Application'
  },
  content: {
    type: String,
    required: true,
    maxlength: 2000
  },
  // Message status tracking
  status: {
    type: String,
    enum: ['sending', 'sent', 'delivered', 'read', 'failed'],
    default: 'sending'
  },
  // Error handling
  errorMessage: {
    type: String,
    maxlength: 500
  },
  retryCount: {
    type: Number,
    default: 0,
    max: 3
  },
  // Message transformations specific to job portal
  messageType: {
    type: String,
    enum: ['general', 'application_update', 'interview_invite', 'job_inquiry', 'offer_letter', 'rejection', 'custom'],
    default: 'general'
  },
  transformedContent: {
    type: String,
    maxlength: 2500
  },
  // Portal-specific metadata
  portalMetadata: {
    jobTitle: String,
    companyName: String,
    applicationStatus: String,
    scheduledDate: Date,
    originalMessageId: mongoose.Schema.Types.ObjectId
  },
  read: {
    type: Boolean,
    default: false
  },
  deliveredAt: {
    type: Date
  },
  readAt: {
    type: Date
  },
  createdAt: {
    type: Date,
    default: Date.now,
    index: true
  }
});

// Indexes for efficient querying
messageSchema.index({ conversationId: 1, createdAt: -1 });
messageSchema.index({ senderId: 1, receiverId: 1 });
messageSchema.index({ applicationId: 1, createdAt: -1 });
messageSchema.index({ status: 1, createdAt: -1 });

// Helper method to generate conversation ID
messageSchema.statics.generateConversationId = function(userId1, userId2) {
  const ids = [userId1.toString(), userId2.toString()].sort();
  return `${ids[0]}_${ids[1]}`;
};

// Message transformation for job portal context
messageSchema.methods.transformForJobPortal = async function() {
  const Job = mongoose.model('Job');
  const Application = mongoose.model('Application');
  const User = mongoose.model('User');
  
  let transformedContent = this.content;
  let metadata = {};
  
  // If there's an application ID, enrich the message
  if (this.applicationId) {
    try {
      const application = await Application.findById(this.applicationId).populate('jobId');
      if (application) {
        metadata.applicationStatus = application.status;
        if (application.jobId) {
          metadata.jobTitle = application.jobId.title;
          metadata.companyName = application.jobId.company;
        }
        
        // Add application context to message
        if (this.messageType === 'application_update') {
          transformedContent = `[Application Status: ${application.status}]\n\n${this.content}`;
        }
      }
    } catch (err) {
      console.error('Error enriching message with application data:', err);
    }
  }
  
  // If there's a job ID but no application, get job details
  if (this.jobId && !this.applicationId) {
    try {
      const job = await Job.findById(this.jobId);
      if (job) {
        metadata.jobTitle = job.title;
        metadata.companyName = job.company;
        
        // Add job context to message
        if (this.messageType === 'job_inquiry') {
          transformedContent = `[Re: ${job.title} at ${job.company}]\n\n${this.content}`;
        }
      }
    } catch (err) {
      console.error('Error enriching message with job data:', err);
    }
  }
  
  this.transformedContent = transformedContent;
  this.portalMetadata = metadata;
  
  return this;
};

// Static method to get messages by application
messageSchema.statics.getMessagesByApplication = async function(applicationId) {
  return this.find({ applicationId })
    .sort({ createdAt: 1 })
    .populate('senderId', 'name email role')
    .populate('receiverId', 'name email role');
};

// Static method to get failed messages for retry
messageSchema.statics.getFailedMessages = async function() {
  return this.find({ 
    status: 'failed',
    retryCount: { $lt: 3 }
  }).sort({ createdAt: 1 });
};

// Method to mark as delivered with delay simulation
messageSchema.methods.markAsDelivered = async function(delayMs = 0) {
  return new Promise((resolve) => {
    setTimeout(async () => {
      this.status = 'delivered';
      this.deliveredAt = new Date();
      await this.save();
      resolve(this);
    }, delayMs);
  });
};

// Method to mark as read
messageSchema.methods.markAsRead = async function() {
  this.status = 'read';
  this.read = true;
  this.readAt = new Date();
  await this.save();
  return this;
};

// Method to mark as failed
messageSchema.methods.markAsFailed = async function(errorMessage) {
  this.status = 'failed';
  this.errorMessage = errorMessage;
  this.retryCount += 1;
  await this.save();
  return this;
};

module.exports = mongoose.model('Message', messageSchema);