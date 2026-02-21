const express = require('express');
const mongoose = require('mongoose');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const Resume = require('../models/Resume');
const User = require('../models/User');
const auth = require('../middleware/auth');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../uploads/resumes');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /pdf|doc|docx|txt/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only PDF, DOC, DOCX, and TXT files are allowed'));
    }
  }
});

// Get all resumes for a user
router.get('/', auth, async (req, res) => {
  try {
    const resumes = await Resume.find({
      userId: req.user.id,
      isActive: true
    }).sort({ updatedAt: -1 });

    res.json(resumes);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get a specific resume
router.get('/:id', auth, async (req, res) => {
  try {
    const resume = await Resume.findOne({
      _id: req.params.id,
      userId: req.user.id,
      isActive: true
    });

    if (!resume) {
      return res.status(404).json({ message: 'Resume not found' });
    }

    // Update view count
    resume.analytics.views += 1;
    resume.analytics.lastViewed = new Date();
    await resume.save();

    res.json(resume);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Upload a new resume
router.post('/upload', auth, upload.single('resume'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const { title, visibility = 'private' } = req.body;

    // Parse the resume content (basic text extraction)
    const parsedContent = await parseResumeContent(req.file.path, req.file.mimetype);

    // Create resume record
    const resume = new Resume({
      userId: req.user.id,
      title: title || req.file.originalname,
      fileName: req.file.originalname,
      fileUrl: `/uploads/resumes/${req.file.filename}`,
      fileType: path.extname(req.file.originalname).slice(1),
      fileSize: req.file.size,
      parsedContent,
      visibility
    });

    await resume.save();

    // If this is the first resume, make it primary
    const existingResumes = await Resume.countDocuments({
      userId: req.user.id,
      isActive: true
    });

    if (existingResumes === 1) {
      resume.isPrimary = true;
      await resume.save();
    }

    res.status(201).json(resume);
  } catch (err) {
    // Clean up uploaded file if error occurs
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    res.status(500).json({ message: err.message });
  }
});

// Create resume using builder
router.post('/builder', auth, async (req, res) => {
  try {
    const { title, template, sections, visibility = 'private' } = req.body;

    // Generate PDF from builder data (placeholder - would need PDF generation library)
    const fileName = `builder-${Date.now()}.pdf`;
    const fileUrl = `/uploads/resumes/${fileName}`;

    // Extract content from sections for parsing
    const parsedContent = extractBuilderContent(sections);

    const resume = new Resume({
      userId: req.user.id,
      title,
      fileName,
      fileUrl,
      fileType: 'pdf',
      fileSize: 0, // Would be calculated after PDF generation
      builderData: {
        template,
        sections
      },
      parsedContent,
      visibility,
      template
    });

    await resume.save();

    // If this is the first resume, make it primary
    const existingResumes = await Resume.countDocuments({
      userId: req.user.id,
      isActive: true
    });

    if (existingResumes === 1) {
      resume.isPrimary = true;
      await resume.save();
    }

    res.status(201).json(resume);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update resume
router.put('/:id', auth, async (req, res) => {
  try {
    const { title, visibility, isPrimary } = req.body;

    const resume = await Resume.findOne({
      _id: req.params.id,
      userId: req.user.id,
      isActive: true
    });

    if (!resume) {
      return res.status(404).json({ message: 'Resume not found' });
    }

    // Update fields
    if (title) resume.title = title;
    if (visibility) resume.visibility = visibility;

    // Handle primary resume logic
    if (isPrimary && !resume.isPrimary) {
      // Remove primary status from other resumes
      await Resume.updateMany(
        { userId: req.user.id, isPrimary: true },
        { isPrimary: false }
      );
      resume.isPrimary = true;
    } else if (isPrimary === false) {
      resume.isPrimary = false;
    }

    await resume.save();
    res.json(resume);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Delete resume
router.delete('/:id', auth, async (req, res) => {
  try {
    const resume = await Resume.findOne({
      _id: req.params.id,
      userId: req.user.id,
      isActive: true
    });

    if (!resume) {
      return res.status(404).json({ message: 'Resume not found' });
    }

    // Soft delete
    resume.isActive = false;
    await resume.save();

    // If this was the primary resume, set another one as primary
    if (resume.isPrimary) {
      const anotherResume = await Resume.findOne({
        userId: req.user.id,
        isActive: true,
        _id: { $ne: resume._id }
      });

      if (anotherResume) {
        anotherResume.isPrimary = true;
        await anotherResume.save();
      }
    }

    // Optionally delete the file from filesystem
    const filePath = path.join(__dirname, '..', resume.fileUrl);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    res.json({ message: 'Resume deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get resume templates
router.get('/templates/list', auth, (req, res) => {
  const templates = [
    {
      id: 'modern',
      name: 'Modern',
      description: 'Clean and contemporary design',
      preview: '/templates/modern-preview.png'
    },
    {
      id: 'classic',
      name: 'Classic',
      description: 'Traditional and professional',
      preview: '/templates/classic-preview.png'
    },
    {
      id: 'minimal',
      name: 'Minimal',
      description: 'Simple and elegant',
      preview: '/templates/minimal-preview.png'
    },
    {
      id: 'creative',
      name: 'Creative',
      description: 'Unique and eye-catching',
      preview: '/templates/creative-preview.png'
    },
    {
      id: 'professional',
      name: 'Professional',
      description: 'Corporate and formal',
      preview: '/templates/professional-preview.png'
    }
  ];

  res.json(templates);
});

// Download resume
router.get('/:id/download', auth, async (req, res) => {
  try {
    const resume = await Resume.findOne({
      _id: req.params.id,
      userId: req.user.id,
      isActive: true
    });

    if (!resume) {
      return res.status(404).json({ message: 'Resume not found' });
    }

    // Update download count
    resume.analytics.downloads += 1;
    await resume.save();

    const filePath = path.join(__dirname, '..', resume.fileUrl);

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ message: 'File not found' });
    }

    res.download(filePath, resume.fileName);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Helper function to parse resume content
async function parseResumeContent(filePath, mimeType) {
  try {
    let text = '';

    if (mimeType === 'text/plain') {
      text = fs.readFileSync(filePath, 'utf8');
    } else if (mimeType === 'application/pdf') {
      // Placeholder for PDF parsing - would need pdf-parse library
      text = 'PDF content parsing not implemented yet';
    } else {
      // For DOC/DOCX, would need additional libraries
      text = 'Document content parsing not implemented yet';
    }

    // Basic skill extraction
    const skills = extractSkillsFromText(text);

    // Basic contact info extraction
    const contactInfo = extractContactInfo(text);

    return {
      text,
      skills,
      contactInfo,
      experience: [], // Would need more sophisticated parsing
      education: []   // Would need more sophisticated parsing
    };
  } catch (err) {
    console.error('Error parsing resume:', err);
    return {
      text: '',
      skills: [],
      contactInfo: {},
      experience: [],
      education: []
    };
  }
}

// Helper function to extract skills from text
function extractSkillsFromText(text) {
  const commonSkills = [
    'javascript', 'python', 'java', 'c++', 'c#', 'php', 'ruby', 'go', 'rust',
    'react', 'angular', 'vue', 'node.js', 'express', 'django', 'flask',
    'html', 'css', 'sass', 'bootstrap', 'tailwind',
    'mongodb', 'mysql', 'postgresql', 'redis', 'elasticsearch',
    'aws', 'azure', 'gcp', 'docker', 'kubernetes', 'jenkins',
    'git', 'linux', 'agile', 'scrum', 'kanban'
  ];

  const lowerText = text.toLowerCase();
  return commonSkills.filter(skill => lowerText.includes(skill));
}

// Helper function to extract contact info
function extractContactInfo(text) {
  const emailRegex = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g;
  const phoneRegex = /(\+?\d{1,3}[-.\s]?)?\(?(\d{3})\)?[-.\s]?(\d{3})[-.\s]?(\d{4})/g;

  const emails = text.match(emailRegex) || [];
  const phones = text.match(phoneRegex) || [];

  return {
    email: emails[0] || null,
    phone: phones[0] || null
  };
}

// Helper function to extract content from builder sections
function extractBuilderContent(sections) {
  let text = '';
  const skills = [];
  const experience = [];
  const education = [];
  let contactInfo = {};

  sections.forEach(section => {
    if (section.type === 'personal') {
      text += section.content.name + ' ';
      text += section.content.email + ' ';
      text += section.content.phone + ' ';
      contactInfo = {
        email: section.content.email,
        phone: section.content.phone
      };
    } else if (section.type === 'skills') {
      if (Array.isArray(section.content)) {
        skills.push(...section.content);
        text += section.content.join(' ') + ' ';
      }
    } else if (section.type === 'experience') {
      if (Array.isArray(section.content)) {
        section.content.forEach(exp => {
          experience.push({
            company: exp.company,
            position: exp.position,
            duration: exp.duration,
            description: exp.description
          });
          text += exp.company + ' ' + exp.position + ' ' + exp.description + ' ';
        });
      }
    } else if (section.type === 'education') {
      if (Array.isArray(section.content)) {
        section.content.forEach(edu => {
          education.push({
            institution: edu.institution,
            degree: edu.degree,
            year: edu.year
          });
          text += edu.institution + ' ' + edu.degree + ' ';
        });
      }
    }
  });

  return {
    text,
    skills,
    experience,
    education,
    contactInfo
  };
}

module.exports = router;
