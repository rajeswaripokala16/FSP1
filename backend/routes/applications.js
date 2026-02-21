const express = require('express');
const Application = require('../models/Application');
const Job = require('../models/Job');
const auth = require('../middleware/auth');

const router = express.Router();

// Get applications for a user
router.get('/user/:userId', auth, async (req, res) => {
  try {
    // Verify user is requesting their own applications or is a recruiter
    if (req.user.id !== req.params.userId) {
      return res.status(403).json({ message: 'Not authorized to view these applications' });
    }
    
    let applications;
    const User = require('../models/User');
    const user = await User.findById(req.user.id);

    if (user.role === 'recruiter') {
      // If recruiter, get applications for all their posted jobs
      const jobs = await Job.find({ postedBy: req.user.id }).distinct('_id');
      applications = await Application.find({ jobId: { $in: jobs } })
        .populate('jobId', 'title company location')
        .populate('seekerId', 'name email skills experience')
        .sort({ appliedAt: -1 });
    } else {
      // If seeker, get their own applications
      applications = await Application.find({ seekerId: req.params.userId })
        .populate('jobId', 'title company location')
        .sort({ appliedAt: -1 });
    }
    
    res.json(applications);
  } catch (err) {
    console.error('Error fetching user applications:', err);
    res.status(500).json({ message: 'Failed to fetch applications' });
  }
});

// Get applications for a job (recruiter)
router.get('/job/:jobId', auth, async (req, res) => {
  try {
    const job = await Job.findById(req.params.jobId);
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }
    if (job.postedBy.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    const applications = await Application.find({ jobId: req.params.jobId }).populate('seekerId', 'name email');
    res.json(applications);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Apply for a job
router.post('/', auth, async (req, res) => {
  try {
    const { jobId, coverLetter, resumeUrl, answers } = req.body;
    
    // Check if job exists and is active
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }
    if (job.status !== 'active') {
      return res.status(400).json({ message: 'This job is no longer accepting applications' });
    }
    
    // Check for duplicate application
    const existingApplication = await Application.findOne({ jobId, seekerId: req.user.id });
    if (existingApplication) {
      return res.status(400).json({ message: 'You have already applied for this job' });
    }
    
    const User = require('../models/User');
    const user = await User.findById(req.user.id);
    
    if (user.role !== 'seeker') {
      return res.status(403).json({ message: 'Only job seekers can apply for jobs' });
    }
    
    const application = new Application({
      jobId,
      seekerId: req.user.id,
      seekerName: user.name,
      seekerEmail: user.email,
      coverLetter,
      resumeUrl: resumeUrl || user.resumeUrl,
      answers,
      timeline: [{
        status: 'Applied',
        note: 'Application submitted',
        date: new Date()
      }]
    });
    
    await application.save();
    await application.populate('jobId');
    
    // Update job application count
    job.applicationCount += 1;
    await job.save();
    
    // Create notification for recruiter
    const Notification = require('../models/Notification');
    await Notification.create({
      userId: job.postedBy,
      type: 'application_status',
      title: 'New Application Received',
      message: `${user.name} applied for ${job.title}`,
      relatedId: application._id,
      relatedModel: 'Application'
    });
    
    res.status(201).json(application);
  } catch (err) {
    if (err.name === 'ValidationError') {
      return res.status(400).json({ message: err.message });
    }
    res.status(500).json({ message: err.message });
  }
});

// Update application status (recruiter)
router.put('/:id', auth, async (req, res) => {
  try {
    const { status, recruiterNotes, rating, interview } = req.body;
    
    const application = await Application.findById(req.params.id)
      .populate('jobId')
      .populate('seekerId', 'name email');
    
    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }
    
    if (application.jobId.postedBy.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to update this application' });
    }
    
    // Update fields
    if (status) application.status = status;
    if (recruiterNotes !== undefined) application.recruiterNotes = recruiterNotes;
    if (rating) application.rating = rating;
    if (interview) application.interview = { ...application.interview, ...interview };
    
    // Add to timeline
    if (status) {
      application.timeline.push({
        status,
        note: req.body.note || `Status updated to ${status}`,
        updatedBy: req.user.id,
        date: new Date()
      });
    }
    
    await application.save();
    
    // Create notification for applicant
    const Notification = require('../models/Notification');
    await Notification.create({
      userId: application.seekerId,
      type: 'application_status',
      title: 'Application Status Updated',
      message: `Your application for ${application.jobId.title} has been ${status}`,
      relatedId: application._id,
      relatedModel: 'Application'
    });
    
    res.json(application);
  } catch (err) {
    if (err.name === 'ValidationError') {
      return res.status(400).json({ message: err.message });
    }
    res.status(500).json({ message: err.message });
  }
});

// Withdraw application
router.delete('/:id', auth, async (req, res) => {
  try {
    const application = await Application.findById(req.params.id);
    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }
    if (application.seekerId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    await Application.findByIdAndDelete(req.params.id);
    res.json({ message: 'Application withdrawn' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get application statistics
router.get('/stats/overview', auth, async (req, res) => {
  try {
    const User = require('../models/User');
    const user = await User.findById(req.user.id);
    
    if (user.role === 'seeker') {
      // Statistics for job seekers
      const total = await Application.countDocuments({ seekerId: req.user.id });
      const pending = await Application.countDocuments({ seekerId: req.user.id, status: 'Applied' });
      const interviews = await Application.countDocuments({ seekerId: req.user.id, status: { $in: ['Interview Scheduled', 'Interview Completed'] } });
      const rejected = await Application.countDocuments({ seekerId: req.user.id, status: 'Rejected' });
      const accepted = await Application.countDocuments({ seekerId: req.user.id, status: 'Accepted' });
      
      res.json({ total, pending, interviews, rejected, accepted });
    } else {
      // Statistics for recruiters
      const jobs = await Job.find({ postedBy: req.user.id }).distinct('_id');
      const total = await Application.countDocuments({ jobId: { $in: jobs } });
      const pending = await Application.countDocuments({ jobId: { $in: jobs }, status: 'Applied' });
      const shortlisted = await Application.countDocuments({ jobId: { $in: jobs }, status: 'Shortlisted' });
      const interviewed = await Application.countDocuments({ jobId: { $in: jobs }, status: { $in: ['Interview Scheduled', 'Interview Completed'] } });
      
      res.json({ total, pending, shortlisted, interviewed });
    }
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Bulk update application statuses
router.put('/bulk/update-status', auth, async (req, res) => {
  try {
    const { applicationIds, status, note } = req.body;
    
    if (!applicationIds || !Array.isArray(applicationIds) || applicationIds.length === 0) {
      return res.status(400).json({ message: 'Application IDs are required' });
    }
    
    // Verify all applications belong to recruiter's jobs
    const applications = await Application.find({ _id: { $in: applicationIds } }).populate('jobId');
    
    const unauthorized = applications.some(app => app.jobId.postedBy.toString() !== req.user.id);
    if (unauthorized) {
      return res.status(403).json({ message: 'Not authorized to update some applications' });
    }
    
    // Update all applications
    const updates = applications.map(async (app) => {
      app.status = status;
      app.timeline.push({
        status,
        note: note || `Bulk status update to ${status}`,
        updatedBy: req.user.id,
        date: new Date()
      });
      await app.save();
      
      // Create notification
      const Notification = require('../models/Notification');
      await Notification.create({
        userId: app.seekerId,
        type: 'application_status',
        title: 'Application Status Updated',
        message: `Your application for ${app.jobId.title} has been ${status}`,
        relatedId: app._id,
        relatedModel: 'Application'
      });
    });
    
    await Promise.all(updates);
    
    res.json({ message: `${applicationIds.length} applications updated successfully` });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;