const express = require('express');
const SavedJob = require('../models/SavedJob');
const Job = require('../models/Job');
const auth = require('../middleware/auth');

const router = express.Router();

// Get all saved jobs for a user
router.get('/', auth, async (req, res) => {
  try {
    const savedJobs = await SavedJob.find({ userId: req.user.id })
      .populate({
        path: 'jobId',
        populate: { path: 'postedBy', select: 'name company' }
      })
      .sort({ savedAt: -1 });
    
    res.json(savedJobs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Save a job
router.post('/', auth, async (req, res) => {
  try {
    const { jobId, notes } = req.body;
    
    // Check if job exists
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }
    
    // Check if already saved
    const existing = await SavedJob.findOne({ userId: req.user.id, jobId });
    if (existing) {
      return res.status(400).json({ message: 'Job already saved' });
    }
    
    const savedJob = new SavedJob({
      userId: req.user.id,
      jobId,
      notes
    });
    
    await savedJob.save();
    await savedJob.populate('jobId');
    
    res.status(201).json(savedJob);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update notes for a saved job
router.put('/:id', auth, async (req, res) => {
  try {
    const { notes } = req.body;
    const savedJob = await SavedJob.findOne({ _id: req.params.id, userId: req.user.id });
    
    if (!savedJob) {
      return res.status(404).json({ message: 'Saved job not found' });
    }
    
    savedJob.notes = notes;
    await savedJob.save();
    await savedJob.populate('jobId');
    
    res.json(savedJob);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Remove a saved job
router.delete('/:jobId', auth, async (req, res) => {
  try {
    const result = await SavedJob.findOneAndDelete({
      userId: req.user.id,
      jobId: req.params.jobId
    });
    
    if (!result) {
      return res.status(404).json({ message: 'Saved job not found' });
    }
    
    res.json({ message: 'Job removed from saved list' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Check if a job is saved
router.get('/check/:jobId', auth, async (req, res) => {
  try {
    const savedJob = await SavedJob.findOne({
      userId: req.user.id,
      jobId: req.params.jobId
    });
    
    res.json({ isSaved: !!savedJob });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;