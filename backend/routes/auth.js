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
    // Normalize email to lowercase and trim
    const name = req.body.name?.trim();
    const email = req.body.email?.toLowerCase().trim();
    const password = req.body.password;
    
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
      return res.status(400).json({ message: 'User already exists with this email' });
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
      emailVerified: !isEmailConfigured, // Auto-verify if email service not configured
      role: req.body.role || 'seeker' // Support recruiter role during registration
    });
    
    // Save user to database with comprehensive error handling
    try {
      await user.save();
      console.log('✅ User saved successfully:', email);
    } catch (saveErr) {
      console.error('❌ Error saving user:', saveErr.message);
      
      // Handle Mongoose validation errors
      if (saveErr.name === 'ValidationError') {
        const errors = Object.values(saveErr.errors).map(err => err.message);
        return res.status(400).json({ message: errors.join(', ') });
      }
      
      // Handle duplicate key error
      if (saveErr.code === 11000) {
        return res.status(400).json({ message: 'Email already registered' });
      }
      
      throw saveErr;
    }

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
      success: true,
      message: 'Registration successful. You can now log in.',
      user: { id: user._id, name: user.name, email: user.email, emailVerified: user.emailVerified }
    });
  } catch (err) {
    console.error('❌ Registration error:', err.message);
    console.error('Stack:', err.stack);
    res.status(500).json({ success: false, message: 'Registration failed: ' + err.message });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    // Normalize email to lowercase for case-insensitive login
    const email = req.body.email?.toLowerCase().trim();
    const password = req.body.password;
    
    console.log('🔐 Login attempt:', { email: email?.substring(0, 10) + '...', hasPassword: !!password });
    
    if (!email || !password) {
      console.warn('⚠️ Missing email or password');
      return res.status(400).json({ success: false, message: 'Email and password are required' });
    }
    
    // Use case-insensitive regex for email lookup to handle different email cases
    const escapedEmail = email.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const user = await User.findOne({ email: { $regex: new RegExp('^' + escapedEmail + '$', 'i') } });
    if (!user) {
      console.warn('❌ User not found:', email);
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }
    
    console.log('✅ User found:', email, '| emailVerified:', user.emailVerified);

    // Check if email is verified (skip in development mode)
    if (!user.emailVerified && process.env.NODE_ENV === 'production') {
      console.warn('❌ Email not verified for:', email);
      return res.status(401).json({ 
        success: false,
        message: 'Please verify your email before logging in. Check your inbox for the verification link.',
        unverified: true,
        email: user.email
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      console.warn('❌ Password mismatch for:', email);
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }
    
    // Update last login timestamp
    user.lastLogin = new Date();
    try {
      await user.save();
    } catch (saveErr) {
      console.warn('⚠️ Could not update lastLogin:', saveErr.message);
      // Continue anyway, this is not critical
    }
    
    console.log(`✅ Login successful for ${email}`);
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET || 'secret', { expiresIn: '7d' });
    res.json({ 
      success: true,
      token, 
      user: { 
        id: user._id, 
        name: user.name, 
        email: user.email, 
        role: user.role, 
        emailVerified: user.emailVerified,
        profileCompleted: user.profileCompleted
      } 
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ success: false, message: 'Login failed: ' + err.message });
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
    const email = req.body.email?.toLowerCase().trim();
    
    if (!email) {
      return res.status(400).json({ message: 'Email is required' });
    }
    
    const user = await User.findOne({ email });
    if (!user) {
      // For security, don't reveal if user exists
      return res.json({ message: 'If an account exists with this email, a password reset link has been sent' });
    }

    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetTokenExpiry = Date.now() + 3600000; // 1 hour

    user.resetToken = resetToken;
    user.resetTokenExpiry = resetTokenExpiry;
    await user.save();

    // Check if email is configured
    const isEmailConfigured = process.env.EMAIL_USER && 
                              process.env.EMAIL_USER !== 'your-email@gmail.com' &&
                              process.env.EMAIL_PASS && 
                              process.env.EMAIL_PASS !== 'your-app-password';

    // Send reset email
    if (isEmailConfigured) {
      try {
        await sendPasswordResetEmail(email, resetToken);
        res.json({ 
          message: 'Password reset email sent to your inbox',
          resetToken: resetToken // Include for development/testing
        });
      } catch (emailError) {
        console.error('Email sending failed:', emailError);
        // Return token for testing in development
        res.json({ 
          message: 'Email service not configured. Use the token below for testing.',
          resetToken: resetToken,
          devMode: true
        });
      }
    } else {
      // Return token directly for testing/development without email
      console.log('📧 Email not configured. Reset token:', resetToken);
      res.json({ 
        message: 'Email not configured. Use the reset token below to reset your password.',
        resetToken: resetToken,
        devMode: true
      });
    }
  } catch (err) {
    console.error('Forgot password error:', err);
    res.status(500).json({ message: err.message });
  }
});

// Reset Password
router.post('/reset-password', async (req, res) => {
  try {
    const { token, newPassword } = req.body;
    
    if (!token) {
      return res.status(400).json({ message: 'Reset token is required' });
    }
    
    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }
    
    const user = await User.findOne({
      resetToken: token,
      resetTokenExpiry: { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).json({ message: 'Invalid or expired reset token. Please request a new password reset.' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    user.password = hashedPassword;
    user.resetToken = undefined;
    user.resetTokenExpiry = undefined;
    await user.save();

    res.json({ message: 'Password reset successfully! You can now login with your new password.' });
  } catch (err) {
    console.error('Reset password error:', err);
    res.status(500).json({ message: err.message });
  }
});

// Normalize email endpoint - helps fix users who registered with wrong case
router.post('/normalize-email', async (req, res) => {
  try {
    const { email } = req.body;
    
    if (!email) {
      return res.status(400).json({ message: 'Email is required' });
    }
    
    const normalizedEmail = email.toLowerCase().trim();
    
    // Find user with any case version of email using case-insensitive regex
    const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const user = await User.findOne({ email: { $regex: new RegExp('^' + escapeRegex(email) + '$', 'i') } });
    
    if (!user) {
      return res.status(404).json({ message: 'User not found with this email' });
    }
    
    // Check if email is already normalized
    if (user.email === normalizedEmail) {
      return res.json({ message: 'Email is already normalized', email: user.email });
    }
    
    // Check if normalized email already exists
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser && existingUser._id.toString() !== user._id.toString()) {
      return res.status(400).json({ message: 'Another account already uses this email' });
    }
    
    // Update email to lowercase
    user.email = normalizedEmail;
    await user.save();
    
    res.json({ message: 'Email normalized successfully', email: normalizedEmail });
  } catch (err) {
    console.error('Normalize email error:', err);
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
