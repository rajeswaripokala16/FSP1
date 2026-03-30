const express = require('express');
const mongoose = require('mongoose');
const Message = require('../models/Message');
const User = require('../models/User');
const Application = require('../models/Application');
const auth = require('../middleware/auth');

const router = express.Router();

// Configuration for message delays (in milliseconds)
const MESSAGE_DELAYS = {
  minDelay: 500,
  maxDelay: 2000,
  deliveryDelay: 1500
};

// Simulate network delay
const simulateDelay = (min = MESSAGE_DELAYS.minDelay, max = MESSAGE_DELAYS.maxDelay) => {
  const delay = Math.floor(Math.random() * (max - min + 1)) + min;
  return new Promise(resolve => setTimeout(resolve, delay));
};

// Validate that users can message each other for a specific application
const validateMessageAccess = async (senderId, receiverId, applicationId) => {
  if (applicationId) {
    const application = await Application.findById(applicationId);
    if (!application) {
      throw new Error('Application not found');
    }
    
    // Check if sender is either the recruiter or the seeker of this application
    const isSeeker = application.seekerId.toString() === senderId.toString();
    const job = await require('../models/Job').findById(application.jobId);
    const isRecruiter = job && job.postedBy.toString() === senderId.toString();
    
    if (!isSeeker && !isRecruiter) {
      throw new Error('You are not authorized to message for this application');
    }
    
    // Check if receiver is part of this application
    const receiverIsSeeker = application.seekerId.toString() === receiverId.toString();
    const receiverIsRecruiter = job && job.postedBy.toString() === receiverId.toString();
    
    if (!receiverIsSeeker && !receiverIsRecruiter) {
      throw new Error('Receiver is not part of this application');
    }
    
    return { isSeeker, isRecruiter, application };
  }
  return null;
};

// Get all conversations for a user
router.get('/conversations', auth, async (req, res) => {
  try {
    await simulateDelay(200, 500);
    
    const userId = new mongoose.Types.ObjectId(req.user.id);
    const messages = await Message.aggregate([
      {
        $match: {
          $or: [
            { senderId: userId },
            { receiverId: userId }
          ]
        }
      },
      { $sort: { createdAt: -1 } },
      {
        $group: {
          _id: '$conversationId',
          lastMessage: { $first: '$ROOT' },
          unreadCount: {
            $sum: {
              $cond: [
                { $and: [
                  { $eq: ['$receiverId', userId] },
                  { $eq: ['$read', false] }
                ]},
                1,
                0
              ]
            }
          }
        }
      },
      { $sort: { 'lastMessage.createdAt': -1 } }
    ]);
    
    // Populate user details
    const conversationsWithUsers = await Promise.all(
      messages.map(async (conv) => {
        if (!conv.lastMessage) {
          return null;
        }
        const otherUserId = conv.lastMessage.senderId?.toString() === req.user.id
          ? conv.lastMessage.receiverId
          : conv.lastMessage.senderId;
        
        if (!otherUserId) {
          return null;
        }
        
        const otherUser = await User.findById(otherUserId).select('name email company role');
        
        // Get application info if available
        let applicationInfo = null;
        if (conv.lastMessage.applicationId) {
          const application = await Application.findById(conv.lastMessage.applicationId)
            .populate('jobId', 'title company');
          if (application) {
            applicationInfo = {
              _id: application._id,
              status: application.status,
              jobTitle: application.jobId?.title,
              company: application.jobId?.company
            };
          }
        }
        
        return {
          conversationId: conv._id,
          otherUser,
          lastMessage: conv.lastMessage,
          unreadCount: conv.unreadCount,
          applicationInfo
        };
      })
    );
    
    res.json(conversationsWithUsers.filter(c => c !== null));
  } catch (err) {
    console.error('Error loading conversations:', err);
    res.status(500).json({ message: err.message });
  }
});

// Get messages in a conversation
router.get('/conversation/:userId', auth, async (req, res) => {
  try {
    await simulateDelay(300, 800);
    
    const { applicationId } = req.query;
    let conversationId;
    
    if (applicationId) {
      // If applicationId provided, create conversation ID based on application
      const application = await Application.findById(applicationId);
      if (!application) {
        return res.status(404).json({ message: 'Application not found' });
      }
      const job = await require('../models/Job').findById(application.jobId);
      const recruiterId = job?.postedBy.toString();
      const seekerId = application.seekerId.toString();
      
      conversationId = Message.generateConversationId(recruiterId, seekerId);
    } else {
      conversationId = Message.generateConversationId(req.user.id, req.params.userId);
    }
    
    let query = { conversationId };
    
    // Filter by application if provided
    if (applicationId) {
      query.applicationId = applicationId;
    }
    
    const messages = await Message.find(query)
      .sort({ createdAt: 1 })
      .populate('senderId', 'name email role')
      .populate('receiverId', 'name email role')
      .populate('applicationId', 'status');
    
    // Mark messages as read with delay simulation
    const unreadMessages = messages.filter(
      msg => msg.receiverId._id.toString() === req.user.id && !msg.read
    );
    
    for (const msg of unreadMessages) {
      await msg.markAsRead();
    }
    
    res.json(messages);
  } catch (err) {
    console.error('Error loading conversation:', err);
    res.status(500).json({ message: err.message });
  }
});

// Get messages for a specific application
router.get('/application/:applicationId', auth, async (req, res) => {
  try {
    await simulateDelay(200, 500);
    
    const { applicationId } = req.params;
    
    // Validate access
    await validateMessageAccess(req.user.id, null, applicationId);
    
    const messages = await Message.getMessagesByApplication(applicationId);
    
    res.json(messages);
  } catch (err) {
    console.error('Error loading application messages:', err);
    res.status(500).json({ message: err.message });
  }
});

// Send a message with error handling and delay
router.post('/', auth, async (req, res) => {
  try {
    // Simulate processing delay
    await simulateDelay();
    
    const { receiverId, content, jobId, applicationId, messageType = 'general' } = req.body;
    
    if (!receiverId || !content) {
      return res.status(400).json({ message: 'Receiver and content are required' });
    }
    
    // Validate message access if applicationId provided
    if (applicationId) {
      await validateMessageAccess(req.user.id, receiverId, applicationId);
    }
    
    // Simulate random failure (5% chance for testing error handling)
    if (Math.random() < 0.05) {
      throw new Error('Network error: Message could not be delivered');
    }
    
    const conversationId = Message.generateConversationId(req.user.id, receiverId);
    
    const message = new Message({
      conversationId,
      senderId: req.user.id,
      receiverId,
      content,
      jobId,
      applicationId,
      messageType,
      status: 'sending'
    });
    
    // Transform message for job portal context
    await message.transformForJobPortal();
    
    await message.save();
    
    // Simulate successful send - mark as sent after delay
    setTimeout(async () => {
      try {
        message.status = 'sent';
        await message.save();
        
        // Simulate delivery after additional delay
        setTimeout(async () => {
          try {
            await message.markAsDelivered(MESSAGE_DELAYS.deliveryDelay);
          } catch (err) {
            console.error('Error marking message as delivered:', err);
          }
        }, MESSAGE_DELAYS.deliveryDelay);
      } catch (err) {
        console.error('Error updating message status:', err);
      }
    }, 500);
    
    await message.populate('senderId', 'name');
    await message.populate('receiverId', 'name');
    await message.populate('applicationId', 'status jobId');
    
    res.status(201).json(message);
  } catch (err) {
    console.error('Error sending message:', err);
    
    // If we have an applicationId, try to save the failed message
    if (req.body.applicationId) {
      try {
        const conversationId = Message.generateConversationId(req.user.id, req.body.receiverId);
        const failedMessage = new Message({
          conversationId,
          senderId: req.user.id,
          receiverId: req.body.receiverId,
          content: req.body.content,
          jobId: req.body.jobId,
          applicationId: req.body.applicationId,
          messageType: req.body.messageType || 'general',
          status: 'failed',
          errorMessage: err.message
        });
        await failedMessage.save();
      } catch (saveErr) {
        console.error('Error saving failed message:', saveErr);
      }
    }
    
    res.status(500).json({ 
      message: err.message,
      retry: true,
      error: 'Message delivery failed. Will retry automatically.'
    });
  }
});

// Retry failed message
router.post('/retry/:messageId', auth, async (req, res) => {
  try {
    await simulateDelay(500, 1000);
    
    const message = await Message.findOne({
      _id: req.params.messageId,
      senderId: req.user.id,
      status: 'failed'
    });
    
    if (!message) {
      return res.status(404).json({ message: 'Failed message not found or already processed' });
    }
    
    if (message.retryCount >= 3) {
      return res.status(400).json({ message: 'Maximum retry attempts reached' });
    }
    
    // Reset status and retry
    message.status = 'sending';
    message.errorMessage = null;
    await message.save();
    
    // Simulate successful retry
    setTimeout(async () => {
      message.status = 'sent';
      await message.save();
      
      setTimeout(async () => {
        await message.markAsDelivered();
      }, MESSAGE_DELAYS.deliveryDelay);
    }, 500);
    
    await message.populate('senderId', 'name');
    await message.populate('receiverId', 'name');
    
    res.json({ message: 'Message retry successful', data: message });
  } catch (err) {
    console.error('Error retrying message:', err);
    res.status(500).json({ message: err.message });
  }
});

// Retry all failed messages
router.post('/retry-all', auth, async (req, res) => {
  try {
    await simulateDelay(1000, 2000);
    
    const failedMessages = await Message.getFailedMessages();
    const results = [];
    
    for (const message of failedMessages) {
      if (message.senderId.toString() === req.user.id && message.retryCount < 3) {
        message.status = 'sending';
        message.errorMessage = null;
        await message.save();
        
        // Simulate successful send
        setTimeout(async () => {
          message.status = 'sent';
          await message.save();
        }, 500);
        
        results.push({ messageId: message._id, status: 'retrying' });
      }
    }
    
    res.json({ 
      message: `Retrying ${results.length} failed messages`,
      results 
    });
  } catch (err) {
    console.error('Error retrying all messages:', err);
    res.status(500).json({ message: err.message });
  }
});

// Mark messages as read
router.put('/read/:conversationId', auth, async (req, res) => {
  try {
    await simulateDelay(100, 300);
    
    const { applicationId } = req.query;
    let query = { 
      conversationId: req.params.conversationId, 
      receiverId: req.user.id, 
      read: false 
    };
    
    if (applicationId) {
      query.applicationId = applicationId;
    }
    
    const messages = await Message.find(query);
    
    for (const msg of messages) {
      await msg.markAsRead();
    }
    
    res.json({ message: 'Messages marked as read', count: messages.length });
  } catch (err) {
    console.error('Error marking messages as read:', err);
    res.status(500).json({ message: err.message });
  }
});

// Delete a message
router.delete('/:id', auth, async (req, res) => {
  try {
    await simulateDelay(100, 300);
    
    const message = await Message.findOneAndDelete({
      _id: req.params.id,
      senderId: req.user.id
    });
    
    if (!message) {
      return res.status(404).json({ message: 'Message not found or unauthorized' });
    }
    
    res.json({ message: 'Message deleted' });
  } catch (err) {
    console.error('Error deleting message:', err);
    res.status(500).json({ message: err.message });
  }
});

// Get message status
router.get('/status/:messageId', auth, async (req, res) => {
  try {
    const message = await Message.findOne({
      _id: req.params.messageId,
      $or: [{ senderId: req.user.id }, { receiverId: req.user.id }]
    });
    
    if (!message) {
      return res.status(404).json({ message: 'Message not found' });
    }
    
    res.json({
      messageId: message._id,
      status: message.status,
      errorMessage: message.errorMessage,
      retryCount: message.retryCount,
      createdAt: message.createdAt,
      deliveredAt: message.deliveredAt,
      readAt: message.readAt
    });
  } catch (err) {
    console.error('Error getting message status:', err);
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;