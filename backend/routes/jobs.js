const express = require('express');
const Job = require('../models/Job');
const Application = require('../models/Application');
const Notification = require('../models/Notification');
const auth = require('../middleware/auth');

const router = express.Router();

// Get all jobs with search, filter, and pagination
router.get('/', async (req, res) => {
  try {
    const {
      search,
      location,
      type,
      minSalary,
      maxSalary,
      skills,
      experienceLevel,
      isRemote,
      sort = '-createdAt',
      page = 1,
      limit = 20
    } = req.query;
    
    // Build query
    const query = { status: 'active' };
    
    // Text search
    if (search) {
      query.$or = [
        { title: new RegExp(search, 'i') },
        { description: new RegExp(search, 'i') },
        { company: new RegExp(search, 'i') },
        { skills: new RegExp(search, 'i') }
      ];
    }
    
    // Filters
    if (location) {
      query.location = new RegExp(location, 'i');
    }
    
    if (type) {
      query.type = type;
    }
    
    if (experienceLevel) {
      query.experienceLevel = experienceLevel;
    }
    
    if (isRemote === 'true') {
      query.isRemote = true;
    }
    
    // Salary range filtering
    if (minSalary) {
      query['salary.min'] = { $gte: parseInt(minSalary) };
    }
    if (maxSalary) {
      query['salary.max'] = { $lte: parseInt(maxSalary) };
    }
    
    // Skills filter
    if (skills) {
      const skillsArray = skills.split(',').map(s => s.trim()).filter(s => s.length > 0);
      if (skillsArray.length > 0) {
        query.skills = { $in: skillsArray };
      }
    }
    
    // Execute query with pagination
    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(100, Math.max(1, parseInt(limit)));
    const skip = (pageNum - 1) * limitNum;
    
    const jobs = await Job.find(query)
      .populate('postedBy', 'name company companyWebsite')
      .sort(sort)
      .skip(skip)
      .limit(limitNum)
      .lean();
    
    const total = await Job.countDocuments(query);
    
    res.json({
      jobs,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / parseInt(limit)),
        limit: parseInt(limit)
      }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get job by id with application count
router.get('/:id', async (req, res) => {
  try {
    const job = await Job.findById(req.params.id)
      .populate('postedBy', 'name company companyWebsite email');
    
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }
    
    // Increment view count
    job.viewCount += 1;
    await job.save();
    
    // Get application count
    const applicationCount = await Application.countDocuments({ jobId: job._id });
    
    // Check if user has applied (if authenticated)
    let hasApplied = false;
    if (req.headers.authorization) {
      try {
        const token = req.headers.authorization.replace('Bearer ', '');
        const decoded = require('jsonwebtoken').verify(token, process.env.JWT_SECRET || 'secret');
        hasApplied = await Application.exists({ jobId: job._id, seekerId: decoded.id });
      } catch (err) {
        // Token invalid or expired, continue without auth check
      }
    }
    
    res.json({ ...job.toObject(), applicationCount, hasApplied: !!hasApplied });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Post a job (recruiter only)
router.post('/', auth, async (req, res) => {
  try {
    // Verify user is a recruiter
    const User = require('../models/User');
    const user = await User.findById(req.user.id);
    
    if (user.role !== 'recruiter') {
      return res.status(403).json({ message: 'Only recruiters can post jobs' });
    }
    
    const job = new Job({
      ...req.body,
      postedBy: req.user.id,
      company: user.company || req.body.company
    });
    
    await job.save();
    await job.populate('postedBy', 'name company');
    
    res.status(201).json(job);
  } catch (err) {
    if (err.name === 'ValidationError') {
      return res.status(400).json({ message: err.message });
    }
    res.status(500).json({ message: err.message });
  }
});

// Update job
router.put('/:id', auth, async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }
    if (job.postedBy.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    const updatedJob = await Job.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updatedJob);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Delete job
router.delete('/:id', auth, async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }
    if (job.postedBy.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    await Job.findByIdAndDelete(req.params.id);
    res.json({ message: 'Job deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get jobs by user (recruiter's posted jobs)
router.get('/user/:userId', auth, async (req, res) => {
  try {
    const { status } = req.query;
    const query = { postedBy: req.params.userId };
    
    if (status) {
      query.status = status;
    }
    
    const jobs = await Job.find(query)
      .sort({ createdAt: -1 })
      .populate('postedBy', 'name company');
    
    // Get application counts for each job
    const jobsWithCounts = await Promise.all(
      jobs.map(async (job) => {
        const applicationCount = await Application.countDocuments({ jobId: job._id });
        return { ...job.toObject(), applicationCount };
      })
    );
    
    res.json(jobsWithCounts);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get job recommendations for a user
router.get('/recommendations/me', auth, async (req, res) => {
  try {
    const User = require('../models/User');
    const user = await User.findById(req.user.id);
    
    if (!user || user.role !== 'seeker') {
      return res.status(403).json({ message: 'Only job seekers can get recommendations' });
    }
    
    // Build recommendation query based on user skills and preferences
    const query = { status: 'active' };
    
    if (user.skills && user.skills.length > 0) {
      query.skills = { $in: user.skills };
    }
    
    if (user.preferences?.jobTypes && user.preferences.jobTypes.length > 0) {
      query.type = { $in: user.preferences.jobTypes };
    }
    
    if (user.preferences?.preferredLocations && user.preferences.preferredLocations.length > 0) {
      query.$or = user.preferences.preferredLocations.map(loc => ({
        location: new RegExp(loc, 'i')
      }));
    }
    
    const jobs = await Job.find(query)
      .populate('postedBy', 'name company')
      .sort({ createdAt: -1 })
      .limit(10);
    
    res.json(jobs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get job statistics (for recruiters)
router.get('/stats/overview', auth, async (req, res) => {
  try {
    const User = require('../models/User');
    const user = await User.findById(req.user.id);
    
    if (user.role !== 'recruiter') {
      return res.status(403).json({ message: 'Only recruiters can view statistics' });
    }
    
    const totalJobs = await Job.countDocuments({ postedBy: req.user.id });
    const activeJobs = await Job.countDocuments({ postedBy: req.user.id, status: 'active' });
    const totalApplications = await Application.countDocuments({
      jobId: { $in: await Job.find({ postedBy: req.user.id }).distinct('_id') }
    });
    
    const jobs = await Job.find({ postedBy: req.user.id }).select('viewCount applicationCount');
    const totalViews = jobs.reduce((sum, job) => sum + (job.viewCount || 0), 0);
    
    res.json({
      totalJobs,
      activeJobs,
      totalApplications,
      totalViews
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;