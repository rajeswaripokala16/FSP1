const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const User = require('../models/User');
const auth = require('../middleware/auth');
const { sendVerificationEmail, sendPasswordResetEmail } = require('../utils/emailService');

const router = express.Router();

// Register
const validatePassword = (password) => {
  if (!password || typeof password !== 'string') {
    return false;
  }
  
  const minLength = 6;
  const hasLetters = /[a-zA-Z]/.test(password);
  const hasNumber = /\d/.test(password);
  
  return password.length >= minLength && hasLetters && hasNumber;
};

router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    
    console.log('📝 Registration attempt');
    console.log('📋 Body received:', { name: !!name, email: !!email, password: !!password });
    console.log('📨 Headers:', req.headers['content-type']);
    
    // Validate inputs
    if (!name || !email || !password) {
      console.warn('❌ Missing required fields:', { name: !!name, email: !!email, password: !!password });
      return res.status(400).json({ message: 'Please provide name, email, and password' });
    }
    
    if (!validatePassword(password)) {
      console.warn('❌ Password validation failed');
      return res.status(400).json({ 
        message: 'Password must be at least 6 characters long and include letters and numbers.' 
      });
    }

    // Check if user exists
    let user = await User.findOne({ email });
    if (user) {
      console.warn('❌ User already exists:', email);
      return res.status(400).json({ message: 'User already exists' });
    }
    
    // Create password hash
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    const verificationToken = crypto.randomBytes(32).toString('hex');
    
    // Create new user
    const isEmailConfigured = process.env.EMAIL_USER && process.env.EMAIL_USER !== 'your-email@gmail.com';
    user = new User({
      name,
      email,
      password: hashedPassword,
      verificationToken,
      emailVerified: !isEmailConfigured // Auto-verify if email service not configured
    });
    
    // Save user to database
    await user.save();
    console.log('✅ User saved successfully:', email);

    // Send verification email (don't block registration if it fails)
    if (isEmailConfigured) {
      try {
        await sendVerificationEmail(email, verificationToken);
        console.log('✅ Verification email sent to:', email);
      } catch (emailError) {
        console.warn('⚠️ Email sending failed (continuing):', emailError.message);
      }
    } else {
      console.warn('⚠️ Email not configured - skipping verification email');
    }

    res.status(201).json({
      message: 'Registration successful. You can now log in.',
      user: { id: user._id, name: user.name, email: user.email, emailVerified: user.emailVerified }
    });
  } catch (err) {
    console.error('❌ Registration error:', err.message);
    console.error('Stack:', err.stack);
    res.status(500).json({ message: 'Registration failed: ' + err.message });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }
    
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    
    // Check if email is verified
    if (!user.emailVerified) {
      console.warn('❌ Email not verified for:', email);
      return res.status(401).json({ 
        message: 'Please verify your email before logging in. Check your inbox for the verification link.',
        unverified: true,
        email: user.email
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    
    console.log(`✅ Login successful for ${email}`);
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET || 'secret', { expiresIn: '7d' });
    res.json({ 
      token, 
      user: { 
        id: user._id, 
        name: user.name, 
        email: user.email, 
        role: user.role, 
        emailVerified: user.emailVerified 
      } 
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ message: 'Login failed: ' + err.message });
  }
});

// Get user profile
router.get('/profile', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update profile
router.put('/profile', auth, async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.user.id, req.body, { new: true }).select('-password');
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Verify Email
router.get('/verify-email', async (req, res) => {
  try {
    const { token } = req.query;
    const user = await User.findOne({ verificationToken: token });
    if (!user) {
      return res.status(400).json({ message: 'Invalid verification token' });
    }
    user.emailVerified = true;
    user.verificationToken = undefined;
    await user.save();
    res.json({ message: 'Email verified successfully. You can now log in.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Forgot Password
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: 'User with this email does not exist' });
    }

    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetTokenExpiry = Date.now() + 3600000; // 1 hour

    user.resetToken = resetToken;
    user.resetTokenExpiry = resetTokenExpiry;
    await user.save();

    // Send reset email
    try {
      await sendPasswordResetEmail(email, resetToken);
      res.json({ message: 'Password reset email sent' });
    } catch (emailError) {
      console.error('Email sending failed:', emailError);
      res.status(500).json({ message: 'Failed to send reset email' });
    }
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Reset Password
router.post('/reset-password', async (req, res) => {
  try {
    const { token, newPassword } = req.body;
    const user = await User.findOne({
      resetToken: token,
      resetTokenExpiry: { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).json({ message: 'Invalid or expired reset token' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    user.password = hashedPassword;
    user.resetToken = undefined;
    user.resetTokenExpiry = undefined;
    await user.save();

    res.json({ message: 'Password reset successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;