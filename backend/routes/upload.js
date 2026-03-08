const express = require('express');
const upload = require('../middleware/upload');
const auth = require('../middleware/auth');
const { uploadLimiter } = require('../middleware/rateLimit');
const User = require('../models/User');

const router = express.Router();

// Upload resume
router.post('/resume', auth, uploadLimiter, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }
    
    const resumeUrl = `/uploads/${req.file.filename}`;
    const fullUrl = `${req.protocol}://${req.get('host')}${resumeUrl}`;
    
    // If type is specified and not 'resume', don't update user profile
    if (req.body.type === 'resume') {
      await User.findByIdAndUpdate(req.user.id, { resumeUrl: fullUrl });
    }
    
    res.json({
      message: 'File uploaded successfully',
      url: fullUrl,
      filename: req.file.filename
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Delete resume
router.delete('/resume', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    
    if (!user.resumeUrl) {
      return res.status(404).json({ message: 'No resume found' });
    }
    
    // Delete file from filesystem
    const fs = require('fs');
    const path = require('path');
    const filePath = path.join(__dirname, '..', user.resumeUrl);
    
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
    
    // Update user profile
    user.resumeUrl = null;
    await user.save();
    
    res.json({ message: 'Resume deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;