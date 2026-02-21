const express = require('express');
const mongoose = require('mongoose');
const Message = require('../models/Message');
const User = require('../models/User');
const auth = require('../middleware/auth');

const router = express.Router();

// Get all conversations for a user
router.get('/conversations', auth, async (req, res) => {
  try {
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
          lastMessage: { $first: '$$ROOT' },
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
        const otherUserId = conv.lastMessage.senderId.toString() === req.user.id
          ? conv.lastMessage.receiverId
          : conv.lastMessage.senderId;
        
        const otherUser = await User.findById(otherUserId).select('name email company role');
        
        return {
          conversationId: conv._id,
          otherUser,
          lastMessage: conv.lastMessage,
          unreadCount: conv.unreadCount
        };
      })
    );
    
    res.json(conversationsWithUsers);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get messages in a conversation
router.get('/conversation/:userId', auth, async (req, res) => {
  try {
    const conversationId = Message.generateConversationId(req.user.id, req.params.userId);
    
    const messages = await Message.find({ conversationId })
      .sort({ createdAt: 1 })
      .populate('senderId', 'name')
      .populate('receiverId', 'name');
    
    // Mark messages as read
    await Message.updateMany(
      { conversationId, receiverId: req.user.id, read: false },
      { read: true }
    );
    
    res.json(messages);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Send a message
router.post('/', auth, async (req, res) => {
  try {
    const { receiverId, content, jobId, applicationId } = req.body;
    
    if (!receiverId || !content) {
      return res.status(400).json({ message: 'Receiver and content are required' });
    }
    
    const conversationId = Message.generateConversationId(req.user.id, receiverId);
    
    const message = new Message({
      conversationId,
      senderId: req.user.id,
      receiverId,
      content,
      jobId,
      applicationId
    });
    
    await message.save();
    await message.populate('senderId', 'name');
    await message.populate('receiverId', 'name');
    
    res.status(201).json(message);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Mark messages as read
router.put('/read/:conversationId', auth, async (req, res) => {
  try {
    await Message.updateMany(
      { conversationId: req.params.conversationId, receiverId: req.user.id, read: false },
      { read: true }
    );
    
    res.json({ message: 'Messages marked as read' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Delete a message
router.delete('/:id', auth, async (req, res) => {
  try {
    const message = await Message.findOneAndDelete({
      _id: req.params.id,
      senderId: req.user.id
    });
    
    if (!message) {
      return res.status(404).json({ message: 'Message not found or unauthorized' });
    }
    
    res.json({ message: 'Message deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;