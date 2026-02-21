// Validation middleware
const validateJobPost = (req, res, next) => {
  const { title, company, location, description, requirements } = req.body;
  
  const errors = [];
  
  if (!title || title.trim().length < 3) {
    errors.push('Title must be at least 3 characters long');
  }
  
  if (!company || company.trim().length < 2) {
    errors.push('Company name is required');
  }
  
  if (!location || location.trim().length < 2) {
    errors.push('Location is required');
  }
  
  if (!description || description.trim().length < 50) {
    errors.push('Description must be at least 50 characters long');
  }
  
  if (!requirements || requirements.trim().length < 20) {
    errors.push('Requirements must be at least 20 characters long');
  }
  
  if (errors.length > 0) {
    return res.status(400).json({ message: 'Validation failed', errors });
  }
  
  next();
};

const validateRegistration = (req, res, next) => {
  const { name, email, password } = req.body;
  
  const errors = [];
  
  if (!name || name.trim().length < 2) {
    errors.push('Name must be at least 2 characters long');
  }
  
  if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
    errors.push('Valid email is required');
  }
  
  if (!password || password.length < 6) {
    errors.push('Password must be at least 6 characters long');
  }
  
  if (errors.length > 0) {
    return res.status(400).json({ message: 'Validation failed', errors });
  }
  
  next();
};

const validateApplication = (req, res, next) => {
  const { jobId } = req.body;
  
  if (!jobId) {
    return res.status(400).json({ message: 'Job ID is required' });
  }
  
  next();
};

module.exports = {
  validateJobPost,
  validateRegistration,
  validateApplication
};