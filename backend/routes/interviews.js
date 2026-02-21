const express = require('express');
const Application = require('../models/Application');
const auth = require('../middleware/auth');
const router = express.Router();

// Get available slots (dummy implementation for now)
router.get('/slots/:jobId', auth, async (req, res) => {
  try {
    const { date } = req.query;
    // Return some dummy slots
    res.json([
      '09:00', '10:00', '11:00', '14:00', '15:00', '16:00'
    ]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Schedule interview
router.post('/schedule', auth, async (req, res) => {
  try {
    const { applicationId, date, time, type, location, notes } = req.body;
    const application = await Application.findById(applicationId);
    
    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }
    
    application.interview = {
      scheduled: true,
      date,
      time,
      type,
      location,
      notes
    };
    application.status = 'Interview Scheduled';
    await application.save();
    
    res.json(application);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Reschedule interview
router.put('/reschedule/:applicationId', auth, async (req, res) => {
  try {
    const { date, time, notes } = req.body;
    const application = await Application.findById(req.params.applicationId);
    
    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }
    
    application.interview.date = date;
    application.interview.time = time;
    if (notes) application.interview.notes = notes;
    
    await application.save();
    res.json(application);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Complete interview
router.post('/complete/:applicationId', auth, async (req, res) => {
  try {
    const application = await Application.findById(req.params.applicationId);
    if (!application) return res.status(404).json({ message: 'Application not found' });
    
    application.status = 'Interview Completed';
    await application.save();
    res.json(application);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Cancel interview
router.post('/cancel/:applicationId', auth, async (req, res) => {
  try {
    const application = await Application.findById(req.params.applicationId);
    if (!application) return res.status(404).json({ message: 'Application not found' });
    
    application.interview.scheduled = false;
    application.status = 'Shortlisted'; // Revert to shortlisted
    await application.save();
    res.json(application);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get interview details
router.get('/details/:applicationId', auth, async (req, res) => {
  try {
    const application = await Application.findById(req.params.applicationId)
      .populate('jobId', 'title company')
      .populate('seekerId', 'name email');
    
    if (!application) return res.status(404).json({ message: 'Application not found' });
    res.json(application.interview);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get recruiter calendar
router.get('/calendar/recruiter', auth, async (req, res) => {
  try {
    const { month, year } = req.query;
    // For now, return all scheduled interviews for this recruiter
    // This requires finding jobs posted by this recruiter first
    const Job = require('../models/Job');
    const recruiterJobs = await Job.find({ postedBy: req.user.id }).distinct('_id');
    
    const interviews = await Application.find({
      jobId: { $in: recruiterJobs },
      'interview.scheduled': true
    }).populate('jobId', 'title').populate('seekerId', 'name');
    
    res.json(interviews);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
