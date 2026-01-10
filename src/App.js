import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, Briefcase, TrendingUp, Loader2, User, LogOut, Mail, Lock, UserPlus,
  Award, MapPin, DollarSign, Star, CheckCircle, Calendar, Plus, Edit, MessageSquare,
  Bell, Filter, X, Eye, Bookmark, BookmarkCheck, Send, Building, Users, FileText,
  Sun, Moon, ChevronRight, Activity, Clock, MoreVertical
} from 'lucide-react';
import { authAPI, jobsAPI, applicationsAPI, messagesAPI } from './api';

function App() {
  const [step, setStep] = useState('auth'); // auth → profile → dashboard
  const [userRole, setUserRole] = useState(null); // seeker/recruiter
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [activeTab, setActiveTab] = useState('dashboard');
  const [loading, setLoading] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [isLogin, setIsLogin] = useState(true);

  // Toggle Dark Mode
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // Handle URL params for verification and reset
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const token = urlParams.get('token');

    if (window.location.pathname === '/verify-email' && token) {
      handleEmailVerification(token);
    } else if (window.location.pathname === '/reset-password' && token) {
      setResetPasswordForm({ ...resetPasswordForm, token });
      setShowResetPassword(true);
    }
  }, []);

  const handleEmailVerification = async (token) => {
    try {
      const res = await authAPI.verifyEmail(token);
      alert(res.data.message);
      window.location.href = '/'; // Redirect to home
    } catch (err) {
      console.error('Verification error:', err);
      alert('Email verification failed');
    }
  };

  // Auth forms
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [registerForm, setRegisterForm] = useState({ name: '', email: '', password: '' });
  const [forgotPasswordForm, setForgotPasswordForm] = useState({ email: '' });
  const [resetPasswordForm, setResetPasswordForm] = useState({ token: '', newPassword: '' });
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [showResetPassword, setShowResetPassword] = useState(false);

  // Auth handlers
  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await authAPI.forgotPassword(forgotPasswordForm.email);
      alert(res.data.message);
      setShowForgotPassword(false);
      setForgotPasswordForm({ email: '' });
    } catch (err) {
      console.error('Forgot password error:', err);
      alert(err.response?.data?.message || 'Failed to send reset email');
    }
    setLoading(false);
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await authAPI.resetPassword(resetPasswordForm.token, resetPasswordForm.newPassword);
      alert(res.data.message);
      setShowResetPassword(false);
      setResetPasswordForm({ token: '', newPassword: '' });
      setIsLogin(true);
    } catch (err) {
      console.error('Reset password error:', err);
      alert(err.response?.data?.message || 'Failed to reset password');
    }
    setLoading(false);
  };

  // Profile forms
  const [profile, setProfile] = useState({
    name: '', email: '', skills: [], experience: 0, company: '', phone: '', resume: ''
  });

  // Job related states
  const [jobs, setJobs] = useState([]);
  const [savedJobs, setSavedJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({ location: '', salary: '', skills: '', type: '' });
  const [selectedJob, setSelectedJob] = useState(null);
  const [showJobModal, setShowJobModal] = useState(false);
  const [showInterviewTips, setShowInterviewTips] = useState(false);
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [applyForm, setApplyForm] = useState({ coverLetter: '' });
  const [notifications, setNotifications] = useState([]);
  const [messages, setMessages] = useState([]);

  // Enhanced Messaging States
  const [connectionRequests, setConnectionRequests] = useState([]);
  const [messageTemplates, setMessageTemplates] = useState([
    { id: 1, title: 'Interview Request', content: 'Hi! I\'d like to schedule an interview for the [POSITION] role. Are you available this week?' },
    { id: 2, title: 'Application Follow-up', content: 'Hi! I wanted to follow up on your application for [POSITION]. We\'re currently reviewing candidates.' },
    { id: 3, title: 'Job Offer', content: 'Congratulations! We\'d like to offer you the [POSITION] role. Please let me know your thoughts.' },
    { id: 4, title: 'Rejection Notice', content: 'Thank you for your interest in the [POSITION] role. Unfortunately, we\'ve decided to move forward with other candidates.' },
    { id: 5, title: 'General Inquiry', content: 'Hi! I have a question about the [POSITION] role. When would be a good time to discuss?' }
  ]);
  const [conversationSearch, setConversationSearch] = useState('');
  const [showTemplates, setShowTemplates] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState(new Set());

  // Messaging state variables
  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [showMessageModal, setShowMessageModal] = useState(false);
  const [messageInput, setMessageInput] = useState('');

  // Recruiter states
  const [postedJobs, setPostedJobs] = useState([]);
  const [jobForm, setJobForm] = useState({
    title: '', company: '', location: '', salary: '', description: '', requirements: '', skills: [], type: 'Full-time'
  });
  const [showJobForm, setShowJobForm] = useState(false);

  // Load data from API if token exists
  useEffect(() => {
    if (token) {
      loadUserData();
    }
  }, [token]);

  const loadUserData = async () => {
    try {
      const profileRes = await authAPI.getProfile();
      setUser(profileRes.data);
      setUserRole(profileRes.data.role);
      setProfile({
        name: profileRes.data.name || '',
        email: profileRes.data.email || '',
        skills: profileRes.data.skills || [],
        experience: profileRes.data.experience || 0,
        company: profileRes.data.company || '',
        phone: profileRes.data.phone || '',
        resume: profileRes.data.resume || ''
      });
      
      // Determine next step based on profile completion
      if (profileRes.data.profileCompleted) {
        setStep('dashboard');
      } else {
        setStep('profile');
      }

      // Load jobs
      const jobsRes = await jobsAPI.getAllJobs();
      setJobs(jobsRes.data);

      // Load applications
      const appsRes = await applicationsAPI.getUserApplications(profileRes.data._id);
      setApplications(appsRes.data);

      // Load posted jobs if recruiter
      if (profileRes.data.role === 'recruiter') {
        const postedRes = await jobsAPI.getUserJobs(profileRes.data._id);
        setPostedJobs(postedRes.data);
      }

      // Load conversations
      loadConversations();
    } catch (err) {
      console.error('Error loading user data:', err);
      localStorage.removeItem('token');
      setToken(null);
      setStep('auth');
    }
  };


  const demoJobs = [
    { id: 1, title: 'Senior Frontend Developer', company: 'TechCorp', location: 'Remote', salary: 85000, score: 95, skills: ['React', 'TypeScript', 'Tailwind'], description: 'Build amazing user interfaces...', requirements: '3+ years experience...', type: 'Full-time' },
    { id: 2, title: 'Full Stack Engineer', company: 'InnovateX', location: 'Bangalore', salary: 120000, score: 87, skills: ['React', 'Node.js', 'PostgreSQL'], description: 'Develop full stack applications...', requirements: '5+ years experience...', type: 'Remote' },
    { id: 3, title: 'AI/ML Specialist', company: 'DataWorks', location: 'Hyderabad', salary: 110000, score: 76, skills: ['Python', 'OpenCV', 'TensorFlow'], description: 'Work on cutting-edge AI projects...', requirements: 'Strong ML background...', type: 'Full-time' },
    { id: 4, title: 'DevOps Engineer', company: 'CloudScale', location: 'Remote', salary: 95000, score: 68, skills: ['Docker', 'Kubernetes', 'AWS'], description: 'Manage cloud infrastructure...', requirements: 'DevOps experience...', type: 'Contract' },
    { id: 5, title: 'Product Manager', company: 'StartupXYZ', location: 'Mumbai', salary: 130000, score: 82, skills: ['Product Strategy', 'Analytics', 'Agile'], description: 'Lead product development...', requirements: 'MBA preferred...', type: 'Full-time' },
    { id: 6, title: 'UX Designer', company: 'DesignHub', location: 'Delhi', salary: 70000, score: 71, skills: ['Figma', 'Adobe XD', 'User Research'], description: 'Create beautiful user experiences...', requirements: 'Portfolio required...', type: 'Part-time' }
  ];

  // Load jobs on component mount
  useEffect(() => {
    const loadJobs = async () => {
      try {
        const res = await jobsAPI.getAllJobs();
        setJobs(res.data);
      } catch (err) {
        console.error('Error loading jobs:', err);
      }
    };
    loadJobs();
  }, []);

  // Auth handlers
  const validatePassword = (password) => {
    const minLength = 8;
    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumber = /\d/.test(password);
    const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);
    
    return {
      isValid: password.length >= minLength && hasUpperCase && hasLowerCase && hasNumber && hasSpecialChar,
      requirements: {
        length: password.length >= minLength,
        upper: hasUpperCase,
        lower: hasLowerCase,
        number: hasNumber,
        special: hasSpecialChar
      }
    };
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await authAPI.login(loginForm);
      localStorage.setItem('token', res.data.token);
      setToken(res.data.token);
      setUser(res.data.user);
      setUserRole(res.data.user.role);
      // Step will be determined by loadUserData
    } catch (err) {
      console.error('Login error:', err);
      alert(err.response?.data?.message || 'Login failed');
    }
    setLoading(false);
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    
    const validation = validatePassword(registerForm.password);
    if (!validation.isValid) {
      alert('Password does not meet requirements. It must be at least 8 characters long and include uppercase, lowercase, number, and special character.');
      return;
    }

    setLoading(true);
    try {
      const res = await authAPI.register(registerForm);
      // Automatically login after successful registration
      const loginRes = await authAPI.login({ 
        email: registerForm.email, 
        password: registerForm.password 
      });
      localStorage.setItem('token', loginRes.data.token);
      setToken(loginRes.data.token);
      setUser(loginRes.data.user);
      setUserRole(loginRes.data.user.role);
    } catch (err) {
      console.error('Register error:', err);
      alert(err.response?.data?.message || 'Registration failed');
    }
    setLoading(false);
  };

  const handleProfileUpdate = async (e) => {
    if (e) e.preventDefault();
    setLoading(true);
    try {
      const res = await authAPI.updateProfile({ ...profile, role: userRole, profileCompleted: true });
      setUser(res.data);
      setNotifications([...notifications, { id: Date.now(), message: 'Profile updated successfully!', type: 'success' }]);
      setStep('dashboard');
    } catch (err) {
      console.error('Profile update error:', err);
      alert('Failed to update profile');
    }
    setLoading(false);
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setStep('auth');
    setUser(null);
    setUserRole(null);
    setJobs([]);
    setApplications([]);
    setPostedJobs([]);
    setSavedJobs([]);
  };

  // Job handlers
  const getMatchColor = (score) => {
    if (score >= 90) return 'from-emerald-400 to-teal-500';
    if (score >= 75) return 'from-amber-400 to-orange-500';
    return 'from-rose-400 to-pink-500';
  };

  const toggleSaveJob = (jobId) => {
    if (savedJobs.includes(jobId)) {
      setSavedJobs(savedJobs.filter(id => id !== jobId));
    } else {
      setSavedJobs([...savedJobs, jobId]);
    }
  };

  const applyToJob = async (jobId, coverLetter = '') => {
    try {
      const res = await applicationsAPI.applyForJob({ jobId, coverLetter });
      setApplications([...applications, res.data]);
      setNotifications([...notifications, { id: Date.now(), message: `Applied for ${jobs.find(j => j._id === jobId)?.title}`, type: 'success' }]);
    } catch (err) {
      console.error('Apply error:', err);
      alert('Failed to apply for job');
    }
  };

  const updateApplicationStatus = async (appId, newStatus) => {
    try {
      await applicationsAPI.updateApplication(appId, { status: newStatus });
      setApplications(applications.map(app =>
        app._id === appId ? { ...app, status: newStatus } : app
      ));
      const app = applications.find(a => a._id === appId);
      const job = jobs.find(j => j._id === app.jobId);
      setNotifications([{
        id: Date.now(),
        message: `Application for ${job?.title} updated to ${newStatus}`,
        type: 'info'
      }]);
    } catch (err) {
      console.error('Update status error:', err);
      alert('Failed to update application status');
    }
  };

  const withdrawApplication = async (appId) => {
    try {
      await applicationsAPI.withdrawApplication(appId);
      setApplications(applications.filter(app => app._id !== appId));
      setNotifications([...notifications, { id: Date.now(), message: 'Application withdrawn', type: 'info' }]);
    } catch (err) {
      console.error('Withdraw error:', err);
      alert('Failed to withdraw application');
    }
  };

  const postJob = async (e) => {
    e.preventDefault();
    try {
      const res = await jobsAPI.createJob(jobForm);
      setPostedJobs([...postedJobs, res.data]);
      setJobs([...jobs, res.data]); // Update global jobs list
      setJobForm({ title: '', company: '', location: '', salary: '', description: '', requirements: '', skills: [], type: 'Full-time' });
      setShowJobForm(false);
      setNotifications([...notifications, { id: Date.now(), message: 'Job posted successfully!', type: 'success' }]);
    } catch (err) {
      console.error('Post job error:', err);
      alert('Failed to post job');
    }
  };

  // Messaging handlers
  const loadConversations = async () => {
    try {
      const res = await messagesAPI.getConversations();
      setConversations(res.data);
    } catch (err) {
      console.error('Error loading conversations:', err);
    }
  };

  const loadConversation = async (userId) => {
    try {
      const res = await messagesAPI.getConversation(userId);
      const otherUser = res.data.length > 0
        ? (res.data[0].senderId._id === userId ? res.data[0].receiverId : res.data[0].senderId)
        : null;

      setSelectedConversation({
        userId,
        messages: res.data,
        otherUser
      });
      setShowMessageModal(true);
    } catch (err) {
      console.error('Error loading conversation:', err);
    }
  };

  const sendMessage = async (receiverId, content, jobId = null, applicationId = null) => {
    try {
      const res = await messagesAPI.sendMessage({
        receiverId,
        content,
        jobId,
        applicationId
      });
      if (selectedConversation && selectedConversation.userId === receiverId) {
        setSelectedConversation({
          ...selectedConversation,
          messages: [...selectedConversation.messages, res.data]
        });
      }
      setMessageInput('');
      loadConversations(); // Refresh conversations

      // Simulate real-time update for demo
      setTimeout(() => {
        simulateRealTimeMessage(receiverId);
      }, 2000);
    } catch (err) {
      console.error('Error sending message:', err);
      alert('Failed to send message');
    }
  };

  const startConversation = (userId, jobId = null, applicationId = null) => {
    loadConversation(userId);
  };

  // Enhanced messaging functions
  const searchConversations = (searchTerm) => {
    if (!searchTerm.trim()) return conversations;
    return conversations.filter(conv =>
      conv.otherUser?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      conv.lastMessage?.content?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  };

  const markConversationAsRead = async (conversationId) => {
    try {
      await messagesAPI.markAsRead(conversationId);
      loadConversations(); // Refresh to update unread counts
    } catch (err) {
      console.error('Error marking as read:', err);
    }
  };

  // Enhanced Messaging Functions
  const sendConnectionRequest = async (receiverId) => {
    try {
      // In a real app, this would call an API
      const newRequest = {
        id: Date.now(),
        senderId: user._id,
        receiverId,
        senderName: user.name,
        senderRole: user.role,
        status: 'pending',
        createdAt: new Date()
      };
      setConnectionRequests([...connectionRequests, newRequest]);
      setNotifications([...notifications, {
        id: Date.now(),
        message: 'Connection request sent!',
        type: 'success'
      }]);
    } catch (err) {
      console.error('Error sending connection request:', err);
    }
  };

  const handleConnectionRequest = async (requestId, action) => {
    try {
      setConnectionRequests(connectionRequests.map(req =>
        req.id === requestId ? { ...req, status: action } : req
      ));

      if (action === 'accepted') {
        // Start a conversation when connection is accepted
        const request = connectionRequests.find(req => req.id === requestId);
        if (request) {
          startConversation(request.senderId);
        }
      }

      setNotifications([...notifications, {
        id: Date.now(),
        message: `Connection request ${action}!`,
        type: 'success'
      }]);
    } catch (err) {
      console.error('Error handling connection request:', err);
    }
  };

  const useMessageTemplate = (template) => {
    const content = template.content.replace('[POSITION]', selectedJob?.title || 'position');
    setMessageInput(content);
    setShowTemplates(false);
  };

  const simulateRealTimeMessage = (senderId) => {
    if (!selectedConversation || selectedConversation.userId !== senderId) return;

    const responses = [
      "Thanks for your message! I'll get back to you soon.",
      "That sounds interesting. Can you tell me more?",
      "I appreciate your interest. Let me check my schedule.",
      "Great! Let's discuss the next steps.",
      "I'm currently reviewing your application. Stay tuned!"
    ];

    const randomResponse = responses[Math.floor(Math.random() * responses.length)];
    const newMessage = {
      _id: Date.now(),
      senderId: { _id: senderId, name: selectedConversation.otherUser?.name || 'User' },
      receiverId: user._id,
      content: randomResponse,
      createdAt: new Date()
    };

    setSelectedConversation({
      ...selectedConversation,
      messages: [...selectedConversation.messages, newMessage]
    });
  };

  const quickReplies = [
    "When can we schedule an interview?",
    "I'd like to discuss the job requirements",
    "Can you provide more details about the role?",
    "Thank you for considering my application",
    "I'm very interested in this position"
  ];



  const filteredJobs = jobs.filter(job => {
    const matchesSearch = job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         job.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         job.skills.some(skill => skill.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesLocation = !filters.location || job.location.toLowerCase().includes(filters.location.toLowerCase());
    const matchesSalary = !filters.salary || job.salary >= parseInt(filters.salary);
    const matchesSkills = !filters.skills || job.skills.some(skill => skill.toLowerCase().includes(filters.skills.toLowerCase()));
    const matchesType = !filters.type || job.type === filters.type;
    return matchesSearch && matchesLocation && matchesSalary && matchesSkills && matchesType;
  });

  // STEPS
  if (step === 'auth') {
    return <AuthScreen
      loginForm={loginForm} setLoginForm={setLoginForm}
      registerForm={registerForm} setRegisterForm={setRegisterForm}
      forgotPasswordForm={forgotPasswordForm} setForgotPasswordForm={setForgotPasswordForm}
      resetPasswordForm={resetPasswordForm} setResetPasswordForm={setResetPasswordForm}
      handleLogin={handleLogin} handleRegister={handleRegister}
      handleForgotPassword={handleForgotPassword} handleResetPassword={handleResetPassword}
      loading={loading} setStep={setStep}
      showForgotPassword={showForgotPassword} setShowForgotPassword={setShowForgotPassword}
      showResetPassword={showResetPassword} setShowResetPassword={setShowResetPassword}
      darkMode={darkMode} setDarkMode={setDarkMode}
      isLogin={isLogin} setIsLogin={setIsLogin}
      validatePassword={validatePassword}
    />;
  }

  if (step === 'profile') {
    return <ProfileCreationScreen profile={profile} setProfile={setProfile} userRole={userRole} setUserRole={setUserRole} handleProfileUpdate={handleProfileUpdate} user={user} darkMode={darkMode} setDarkMode={setDarkMode} />;
  }

  if (userRole === 'recruiter') {
  return <RecruiterDashboard
    activeTab={activeTab} setActiveTab={setActiveTab}
    postedJobs={postedJobs} setPostedJobs={setPostedJobs}
    jobForm={jobForm} setJobForm={setJobForm}
    showJobForm={showJobForm} setShowJobForm={setShowJobForm}
    postJob={postJob}
    applications={applications}
    updateApplicationStatus={updateApplicationStatus}
    jobs={jobs}
    user={user} logout={logout}
    profile={profile} setProfile={setProfile} handleProfileUpdate={handleProfileUpdate}
    notifications={notifications} setNotifications={setNotifications}
    messages={messages} setMessages={setMessages}
    darkMode={darkMode} setDarkMode={setDarkMode}
    // Messaging props
    conversations={conversations}
    selectedConversation={selectedConversation}
    setSelectedConversation={setSelectedConversation}
    showMessageModal={showMessageModal}
    setShowMessageModal={setShowMessageModal}
    messageInput={messageInput}
    setMessageInput={setMessageInput}
    sendMessage={sendMessage}
    startConversation={startConversation}
  />;
  }

  return <JobSeekerDashboard
    activeTab={activeTab} setActiveTab={setActiveTab}
    jobs={filteredJobs} savedJobs={savedJobs} applications={applications}
    searchTerm={searchTerm} setSearchTerm={setSearchTerm}
    filters={filters} setFilters={setFilters}
    user={user} logout={logout}
    profile={profile} setProfile={setProfile} handleProfileUpdate={handleProfileUpdate}
    getMatchColor={getMatchColor}
    toggleSaveJob={toggleSaveJob}
    applyToJob={applyToJob}
    withdrawApplication={withdrawApplication}
    selectedJob={selectedJob} setSelectedJob={setSelectedJob}
    showJobModal={showJobModal} setShowJobModal={setShowJobModal}
    showInterviewTips={showInterviewTips} setShowInterviewTips={setShowInterviewTips}
    showApplyModal={showApplyModal} setShowApplyModal={setShowApplyModal}
    applyForm={applyForm} setApplyForm={setApplyForm}
    notifications={notifications} setNotifications={setNotifications}
    messages={messages} setMessages={setMessages}
    darkMode={darkMode} setDarkMode={setDarkMode}
    // Messaging props
    conversations={conversations}
    selectedConversation={selectedConversation}
    setSelectedConversation={setSelectedConversation}
    showMessageModal={showMessageModal}
    setShowMessageModal={setShowMessageModal}
    messageInput={messageInput}
    setMessageInput={setMessageInput}
    sendMessage={sendMessage}
    startConversation={startConversation}
  />;
}

// AUTH SCREEN (enhanced)
function AuthScreen({
  loginForm, setLoginForm, registerForm, setRegisterForm,
  forgotPasswordForm, setForgotPasswordForm, resetPasswordForm, setResetPasswordForm,
  handleLogin, handleRegister, handleForgotPassword, handleResetPassword,
  loading, setStep, showForgotPassword, setShowForgotPassword,
  showResetPassword, setShowResetPassword, darkMode, setDarkMode,
  isLogin, setIsLogin, validatePassword
}) {
  return (
    <div className={`min-h-screen ${darkMode ? 'bg-slate-900 text-white' : 'bg-gradient-to-br from-indigo-50 via-white to-pink-50'} flex items-center justify-center p-4 transition-colors duration-500`}>
      {/* Dark Mode Toggle */}
      <button 
        onClick={() => setDarkMode(!darkMode)}
        className="fixed top-8 right-8 p-4 rounded-2xl bg-white dark:bg-slate-800 shadow-2xl z-50 hover:scale-110 transition-all duration-300"
      >
        {darkMode ? <Sun className="w-8 h-8 text-yellow-400" /> : <Moon className="w-8 h-8 text-slate-700" />}
      </button>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="max-w-4xl w-full grid grid-cols-1 lg:grid-cols-2 gap-12 items-center"
      >
        {/* Left - Branding */}
        <motion.div 
          initial={{ x: -30, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="text-center lg:text-left"
        >
          <motion.div 
            whileHover={{ scale: 1.1, rotate: 5 }}
            className="w-28 h-28 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 rounded-3xl flex items-center justify-center mx-auto lg:mx-0 mb-8 shadow-2xl"
          >
            <Briefcase className="w-12 h-12 text-white drop-shadow-lg" />
          </motion.div>
          <h1 className="text-5xl lg:text-6xl font-black bg-gradient-to-r from-gray-900 via-blue-900 to-purple-900 dark:from-white dark:via-blue-200 dark:to-purple-200 bg-clip-text text-transparent mb-6 leading-tight">
            Job<span className="text-transparent bg-gradient-to-r from-blue-500 to-purple-600 bg-clip-text">Match</span> Pro
          </h1>
          <div className="space-y-4 text-xl text-gray-600 dark:text-gray-400">
            <p className="flex items-center justify-center lg:justify-start">
              <Star className="w-6 h-6 text-yellow-400 mr-3" />
              AI-powered skill matching
            </p>
            <p className="flex items-center justify-center lg:justify-start">
              <CheckCircle className="w-6 h-6 text-emerald-500 mr-3" />
              95% accuracy • 10K+ jobs
            </p>
          </div>
          <div className="grid grid-cols-3 gap-4 mt-12">
            <motion.div whileHover={{ y: -5 }} className="bg-white/50 dark:bg-slate-800/50 backdrop-blur-sm p-4 rounded-2xl shadow-lg text-center border border-white/20">
              <Star className="w-8 h-8 text-yellow-400 mx-auto mb-2" />
              <p className="font-bold text-lg dark:text-white">4.9⭐</p>
            </motion.div>
            <motion.div whileHover={{ y: -5 }} className="bg-white/50 dark:bg-slate-800/50 backdrop-blur-sm p-4 rounded-2xl shadow-lg text-center border border-white/20">
              <Award className="w-8 h-8 text-amber-500 mx-auto mb-2" />
              <p className="font-bold text-lg dark:text-white">#1 Portal</p>
            </motion.div>
            <motion.div whileHover={{ y: -5 }} className="bg-white/50 dark:bg-slate-800/50 backdrop-blur-sm p-4 rounded-2xl shadow-lg text-center border border-white/20">
              <UserPlus className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
              <p className="font-bold text-lg dark:text-white">50K+ Users</p>
            </motion.div>
          </div>
        </motion.div>

        {/* Right - Forms */}
        <motion.div 
          initial={{ x: 30, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.5 }}
          className="bg-white/70 dark:bg-slate-800/70 backdrop-blur-xl rounded-3xl shadow-2xl p-12 border border-white/50 dark:border-slate-700"
        >
          <div className="mb-10">
            <h2 className="text-4xl font-black text-gray-900 dark:text-white mb-3">{isLogin ? 'Welcome Back' : 'Create Account'}</h2>
            <p className="text-xl text-gray-600 dark:text-gray-400">{isLogin ? 'Sign in to continue' : 'Join 50K+ professionals'}</p>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={isLogin ? 'login' : 'register'}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2 }}
            >
              {isLogin ? (
                <form onSubmit={handleLogin} className="space-y-6">
                  <div>
                    <label className="block text-lg font-semibold text-gray-800 dark:text-gray-200 mb-4">Email Address</label>
                    <div className="relative">
                      <Mail className="w-6 h-6 absolute left-4 top-5 text-gray-400" />
                      <input
                        type="email"
                        value={loginForm.email}
                        onChange={e => setLoginForm({...loginForm, email: e.target.value})}
                        className="w-full dark:text-white pl-16 pr-6 py-5 text-lg border-2 border-gray-200 dark:border-slate-700 dark:bg-slate-900 rounded-3xl focus:border-blue-500 focus:ring-4 focus:ring-blue-200/50 transition-all duration-300 hover:border-gray-300"
                        placeholder="john@example.com"
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-lg font-semibold text-gray-800 dark:text-gray-200 mb-4">Password</label>
                    <div className="relative">
                      <Lock className="w-6 h-6 absolute left-4 top-5 text-gray-400" />
                      <input
                        type="password"
                        value={loginForm.password}
                        onChange={e => setLoginForm({...loginForm, password: e.target.value})}
                        className="w-full dark:text-white pl-16 pr-6 py-5 text-lg border-2 border-gray-200 dark:border-slate-700 dark:bg-slate-900 rounded-3xl focus:border-blue-500 focus:ring-4 focus:ring-blue-200/50 transition-all duration-300 hover:border-gray-300"
                        placeholder="••••••••"
                        required
                      />
                    </div>
                  </div>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    type="submit"
                    disabled={loading}
                    className="w-full bg-gradient-to-r from-blue-600 to-purple-700 hover:from-blue-700 hover:to-purple-800 disabled:opacity-50 text-white py-6 px-8 rounded-3xl font-black text-xl shadow-2xl hover:shadow-3xl transition-all duration-300"
                  >
                    {loading ? <Loader2 className="w-8 h-8 animate-spin mx-auto" /> : 'Sign In'}
                  </motion.button>

                  <div className="text-center">
                    <button
                      type="button"
                      onClick={() => setShowForgotPassword(true)}
                      className="text-blue-600 dark:text-blue-400 hover:text-blue-700 font-semibold text-lg"
                    >
                      Forgot Password?
                    </button>
                  </div>
                </form>
              ) : (
                <form onSubmit={handleRegister} className="space-y-6">
                  <div>
                    <label className="block text-lg font-semibold text-gray-800 dark:text-gray-200 mb-4">Full Name</label>
                    <div className="relative">
                      <User className="w-6 h-6 absolute left-4 top-5 text-gray-400" />
                      <input
                        type="text"
                        value={registerForm.name}
                        onChange={e => setRegisterForm({...registerForm, name: e.target.value})}
                        className="w-full dark:text-white pl-16 pr-6 py-5 text-lg border-2 border-gray-200 dark:border-slate-700 dark:bg-slate-900 rounded-3xl focus:border-emerald-500 focus:ring-4 focus:ring-emerald-200/50"
                        placeholder="John Doe"
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-lg font-semibold text-gray-800 dark:text-gray-200 mb-4">Email Address</label>
                    <div className="relative">
                      <Mail className="w-6 h-6 absolute left-4 top-5 text-gray-400" />
                      <input
                        type="email"
                        value={registerForm.email}
                        onChange={e => setRegisterForm({...registerForm, email: e.target.value})}
                        className="w-full dark:text-white pl-16 pr-6 py-5 text-lg border-2 border-gray-200 dark:border-slate-700 dark:bg-slate-900 rounded-3xl focus:border-emerald-500 focus:ring-4 focus:ring-emerald-200/50 transition-all duration-300 hover:border-gray-300"
                        placeholder="john@example.com"
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-lg font-semibold text-gray-800 dark:text-gray-200 mb-4">Password</label>
                    <div className="relative">
                      <Lock className="w-6 h-6 absolute left-4 top-5 text-gray-400" />
                      <input 
                        type="password" 
                        placeholder="••••••••" 
                        value={registerForm.password}
                        onChange={e => setRegisterForm({...registerForm, password: e.target.value})}
                        className="w-full dark:text-white pl-16 pr-6 py-5 rounded-3xl border-2 border-gray-200 dark:border-slate-700 dark:bg-slate-900 focus:border-emerald-500 text-lg" 
                        required 
                      />
                    </div>
                    {registerForm.password && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mt-2 px-4">
                        {[
                          { key: 'length', label: '8+ Characters' },
                          { key: 'upper', label: 'Uppercase Letter' },
                          { key: 'lower', label: 'Lowercase Letter' },
                          { key: 'number', label: 'Number' },
                          { key: 'special', label: 'Special Character' }
                        ].map(({ key, label }) => {
                          const met = validatePassword(registerForm.password).requirements[key];
                          return (
                            <div key={key} className={`flex items-center space-x-2 text-sm ${met ? 'text-emerald-500' : 'text-gray-400'}`}>
                              {met ? <CheckCircle className="w-4 h-4" /> : <div className="w-4 h-4 rounded-full border-2 border-gray-300" />}
                              <span>{label}</span>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                  <motion.button 
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    type="submit" 
                    className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white py-6 rounded-3xl font-black text-xl shadow-2xl"
                  >
                    Create Account
                  </motion.button>
                </form>
              )}
            </motion.div>
          </AnimatePresence>

          <div className="text-center mt-10 pt-8 border-t border-gray-200 dark:border-slate-700">
            <button
              onClick={() => setIsLogin(!isLogin)}
              className="text-blue-600 dark:text-blue-400 hover:text-blue-700 font-semibold text-lg px-4 py-2 bg-blue-50 dark:bg-blue-900/30 rounded-2xl transition-all hover:scale-105"
            >
              {isLogin ? 'Create New Account' : 'Already have account? Sign In'}
            </button>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}

// PROFILE CREATION (unchanged)
function ProfileCreationScreen({ profile, setProfile, userRole, setUserRole, handleProfileUpdate, user }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-blue-50 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-16">
          <div className="w-24 h-24 bg-gradient-to-r from-emerald-400 to-teal-500 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-2xl">
            <CheckCircle className="w-12 h-12 text-white" />
          </div>
          <h1 className="text-5xl font-black bg-gradient-to-r from-gray-900 to-emerald-900 bg-clip-text text-transparent mb-4">
            Profile Setup Complete!
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">Choose your role and complete profile to unlock personalized job matches</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
          {/* Role Selection */}
          <div className="bg-white rounded-3xl shadow-2xl p-12 border border-white/50">
            <h2 className="text-3xl font-bold text-gray-900 mb-8">Choose Your Role</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <button
                onClick={() => setUserRole('seeker')}
                className={`group p-8 rounded-3xl border-4 transition-all duration-300 hover:scale-105 hover:shadow-3xl ${
                  userRole === 'seeker' 
                    ? 'border-emerald-400 bg-emerald-50 shadow-2xl' 
                    : 'border-gray-200 hover:border-blue-300'
                }`}
              >
                <div className="flex items-start space-x-4 mb-6">
                  <div className={`w-16 h-16 rounded-2xl flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform ${
                    userRole === 'seeker' ? 'bg-emerald-500' : 'bg-blue-500'
                  }`}>
                    <UserPlus className="w-8 h-8 text-white" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-gray-900 mb-2">Job Seeker</h3>
                    <p className="text-lg text-gray-600">Find your dream job with AI matching</p>
                  </div>
                </div>
                {userRole === 'seeker' && <div className="w-full h-1 bg-emerald-500 rounded-full" />}
              </button>
              
              <button
                onClick={() => setUserRole('recruiter')}
                className={`group p-8 rounded-3xl border-4 transition-all duration-300 hover:scale-105 hover:shadow-3xl ${
                  userRole === 'recruiter' 
                    ? 'border-purple-400 bg-purple-50 shadow-2xl' 
                    : 'border-gray-200 hover:border-purple-300'
                }`}
              >
                <div className="flex items-start space-x-4 mb-6">
                  <div className={`w-16 h-16 rounded-2xl flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform ${
                    userRole === 'recruiter' ? 'bg-purple-500' : 'bg-purple-500'
                  }`}>
                    <Briefcase className="w-8 h-8 text-white" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-gray-900 mb-2">Recruiter</h3>
                    <p className="text-lg text-gray-600">Find top talent for your company</p>
                  </div>
                </div>
                {userRole === 'recruiter' && <div className="w-full h-1 bg-purple-500 rounded-full" />}
              </button>
            </div>
          </div>

          {/* Profile Form */}
          {userRole && (
            <div className="bg-white/70 backdrop-blur-xl rounded-3xl shadow-2xl p-12 border border-white/50">
              <h2 className="text-3xl font-bold text-gray-900 mb-8">
                {userRole === 'seeker' ? 'Job Seeker Profile' : 'Company Profile'}
              </h2>
              <form onSubmit={handleProfileUpdate} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-lg font-semibold mb-4">Full Name</label>
                    <input
                      type="text"
                      value={profile.name}
                      onChange={e => setProfile({...profile, name: e.target.value})}
                      className="w-full px-6 py-5 text-lg border-2 border-gray-200 rounded-3xl focus:border-blue-500 focus:ring-4 focus:ring-blue-200/50"
                      placeholder="John Doe"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-lg font-semibold mb-4">Phone</label>
                    <input
                      type="tel"
                      value={profile.phone}
                      onChange={e => setProfile({...profile, phone: e.target.value})}
                      className="w-full px-6 py-5 text-lg border-2 border-gray-200 rounded-3xl focus:border-blue-500 focus:ring-4 focus:ring-blue-200/50"
                      placeholder="+91 98765 43210"
                    />
                  </div>
                </div>
                
                {userRole === 'seeker' && (
                  <>
                    <div>
                      <label className="block text-lg font-semibold mb-4">Skills (comma separated)</label>
                      <input
                        type="text"
                        value={profile.skills.join(', ')}
                        onChange={e => setProfile({...profile, skills: e.target.value.split(',').map(s => s.trim()).filter(Boolean)})}
                        className="w-full px-6 py-5 text-lg border-2 border-gray-200 rounded-3xl focus:border-emerald-500 focus:ring-4 focus:ring-emerald-200/50"
                        placeholder="React, Node.js, Python, JavaScript, Docker"
                      />
                    </div>
                    <div>
                      <label className="block text-lg font-semibold mb-4">Experience (years)</label>
                      <input
                        type="number"
                        value={profile.experience}
                        onChange={e => setProfile({...profile, experience: parseInt(e.target.value) || 0})}
                        className="w-full px-6 py-5 text-lg border-2 border-gray-200 rounded-3xl focus:border-emerald-500 focus:ring-4 focus:ring-emerald-200/50"
                        min="0"
                      />
                    </div>
                  </>
                )}
                
                {userRole === 'recruiter' && (
                  <div>
                    <label className="block text-lg font-semibold mb-4">Company Name</label>
                    <input
                      type="text"
                      value={profile.company}
                      onChange={e => setProfile({...profile, company: e.target.value})}
                      className="w-full px-6 py-5 text-lg border-2 border-gray-200 rounded-3xl focus:border-purple-500 focus:ring-4 focus:ring-purple-200/50"
                      placeholder="TechCorp Solutions"
                    />
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white py-6 px-8 rounded-3xl font-black text-xl shadow-2xl hover:shadow-3xl transform hover:-translate-y-1 transition-all duration-300"
                >
                  <CheckCircle className="w-7 h-7 inline mr-3" />
                  Complete Profile & Enter Dashboard
                </button>
              </form>
            </div>
          )}
        </div>
      </div>

      {/* Forgot Password Modal */}
      {showForgotPassword && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center p-4 z-[60] animate-in fade-in duration-300">
          <div className="bg-white dark:bg-slate-800 rounded-[40px] max-w-md w-full p-12 shadow-2xl relative border dark:border-slate-700">
            <button onClick={() => setShowForgotPassword(false)} className="absolute top-8 right-8 p-3 bg-gray-100 dark:bg-slate-700 rounded-2xl hover:bg-gray-200 dark:hover:bg-slate-600 transition-all">
              <X className="w-6 h-6 text-gray-600 dark:text-gray-300" />
            </button>

            <div className="mb-10">
              <h2 className="text-3xl font-black text-gray-900 dark:text-white mb-2">Forgot Password</h2>
              <p className="text-gray-500 dark:text-gray-400">Enter your email to receive a reset link</p>
            </div>

            <form onSubmit={handleForgotPassword} className="space-y-6">
              <div>
                <label className="block text-lg font-semibold text-gray-800 dark:text-gray-200 mb-4">Email Address</label>
                <input
                  type="email"
                  value={forgotPasswordForm.email}
                  onChange={e => setForgotPasswordForm({...forgotPasswordForm, email: e.target.value})}
                  className="w-full px-6 py-5 text-lg border-2 border-gray-200 dark:border-slate-700 dark:bg-slate-900 rounded-3xl focus:border-blue-500 focus:ring-4 focus:ring-blue-200/50 dark:text-white"
                  placeholder="john@example.com"
                  required
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-blue-600 to-purple-700 hover:from-blue-700 hover:to-purple-800 disabled:opacity-50 text-white py-6 px-8 rounded-3xl font-black text-xl shadow-2xl hover:shadow-3xl transform hover:-translate-y-1 transition-all duration-300"
              >
                {loading ? <Loader2 className="w-8 h-8 animate-spin mx-auto" /> : 'Send Reset Link'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Reset Password Modal */}
      {showResetPassword && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center p-4 z-[60] animate-in fade-in duration-300">
          <div className="bg-white dark:bg-slate-800 rounded-[40px] max-w-md w-full p-12 shadow-2xl relative border dark:border-slate-700">
            <button onClick={() => setShowResetPassword(false)} className="absolute top-8 right-8 p-3 bg-gray-100 dark:bg-slate-700 rounded-2xl hover:bg-gray-200 dark:hover:bg-slate-600 transition-all">
              <X className="w-6 h-6 text-gray-600 dark:text-gray-300" />
            </button>

            <div className="mb-10">
              <h2 className="text-3xl font-black text-gray-900 dark:text-white mb-2">Reset Password</h2>
              <p className="text-gray-500 dark:text-gray-400">Enter your new password</p>
            </div>

            <form onSubmit={handleResetPassword} className="space-y-6">
              <div>
                <label className="block text-lg font-semibold text-gray-800 dark:text-gray-200 mb-4">Reset Token</label>
                <input
                  type="text"
                  value={resetPasswordForm.token}
                  onChange={e => setResetPasswordForm({...resetPasswordForm, token: e.target.value})}
                  className="w-full px-6 py-5 text-lg border-2 border-gray-200 dark:border-slate-700 dark:bg-slate-900 rounded-3xl focus:border-blue-500 focus:ring-4 focus:ring-blue-200/50 dark:text-white"
                  placeholder="Enter reset token from email"
                  required
                />
              </div>
              <div>
                <label className="block text-lg font-semibold text-gray-800 dark:text-gray-200 mb-4">New Password</label>
                <input
                  type="password"
                  value={resetPasswordForm.newPassword}
                  onChange={e => setResetPasswordForm({...resetPasswordForm, newPassword: e.target.value})}
                  className="w-full px-6 py-5 text-lg border-2 border-gray-200 dark:border-slate-700 dark:bg-slate-900 rounded-3xl focus:border-blue-500 focus:ring-4 focus:ring-blue-200/50 dark:text-white"
                  placeholder="••••••••"
                  required
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-blue-600 to-purple-700 hover:from-blue-700 hover:to-purple-800 disabled:opacity-50 text-white py-6 px-8 rounded-3xl font-black text-xl shadow-2xl hover:shadow-3xl transform hover:-translate-y-1 transition-all duration-300"
              >
                {loading ? <Loader2 className="w-8 h-8 animate-spin mx-auto" /> : 'Reset Password'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// HELPERS
function NotificationDropdown({ notifications, setNotifications, darkMode }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="relative">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-3 bg-gray-100 dark:bg-slate-800 rounded-2xl hover:bg-gray-200 dark:hover:bg-slate-700 transition-all"
      >
        <Bell className="w-6 h-6 text-gray-600 dark:text-gray-300" />
        {notifications.length > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-6 h-6 flex items-center justify-center border-2 border-white dark:border-slate-900 animate-bounce">
            {notifications.length}
          </span>
        )}
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)}></div>
          <div className="absolute right-0 mt-4 w-96 bg-white dark:bg-slate-800 rounded-3xl shadow-2xl border border-gray-100 dark:border-slate-700 z-50 overflow-hidden animate-in fade-in slide-in-from-top-4 duration-300">
            <div className="p-6 border-b border-gray-100 dark:border-slate-700 flex items-center justify-between">
              <h3 className="text-xl font-bold dark:text-white">Notifications</h3>
              <button 
                onClick={() => setNotifications([])}
                className="text-sm font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-700"
              >
                Clear all
              </button>
            </div>
            <div className="max-h-[400px] overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="p-12 text-center">
                  <Bell className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500 dark:text-gray-400">No new notifications</p>
                </div>
              ) : (
                notifications.map(notif => (
                  <div key={notif.id} className="p-6 border-b border-gray-50 dark:border-slate-700/50 hover:bg-gray-50 dark:hover:bg-slate-700/50 transition-colors">
                    <div className="flex space-x-4">
                      <div className={`w-3 h-3 rounded-full mt-2 shrink-0 ${notif.type === 'success' ? 'bg-emerald-500' : 'bg-blue-500'}`}></div>
                      <div>
                        <p className="text-gray-800 dark:text-gray-200 font-medium">{notif.message}</p>
                        <p className="text-xs text-gray-500 mt-2 flex items-center">
                          <Clock className="w-3 h-3 mr-1" />
                          Just now
                        </p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

// JOB SEEKER DASHBOARD (enhanced)
function JobSeekerDashboard({
  activeTab, setActiveTab, jobs, savedJobs, applications, searchTerm, setSearchTerm,
  filters, setFilters, user, logout, getMatchColor, toggleSaveJob, applyToJob,
  selectedJob, setSelectedJob, showJobModal, setShowJobModal, showInterviewTips, setShowInterviewTips,
  showApplyModal, setShowApplyModal, applyForm, setApplyForm,
  notifications, setNotifications, messages, setMessages,
  darkMode, setDarkMode, profile, setProfile, handleProfileUpdate,
  // Messaging props
  conversations, selectedConversation, setSelectedConversation, showMessageModal, setShowMessageModal, messageInput, setMessageInput, sendMessage, startConversation
}) {
  return (
    <div className={`min-h-screen ${darkMode ? 'bg-slate-900 text-white' : 'bg-gradient-to-br from-slate-50 to-blue-50'} transition-colors duration-500`}>
      {/* Header */}
      <header className="bg-white/90 dark:bg-slate-800/90 backdrop-blur-xl shadow-lg border-b dark:border-slate-700 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-14 h-14 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg">
                <Briefcase className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-black bg-gradient-to-r from-gray-900 to-blue-900 dark:from-white dark:to-blue-300 bg-clip-text text-transparent">
                  JobMatch Pro
                </h1>
                <p className="text-lg text-gray-600 dark:text-gray-400">Welcome back, {user.name}! 👋</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              {/* Dark Mode Toggle */}
              <button 
                onClick={() => setDarkMode(!darkMode)}
                className="p-3 bg-gray-100 dark:bg-slate-700 rounded-2xl hover:bg-gray-200 dark:hover:bg-slate-600 transition-all"
              >
                {darkMode ? <Sun className="w-6 h-6 text-yellow-400" /> : <Moon className="w-6 h-6 text-slate-700" />}
              </button>
              
              <NotificationDropdown notifications={notifications} setNotifications={setNotifications} darkMode={darkMode} />
              
              <div className="hidden md:flex items-center space-x-3 px-6 py-3 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-slate-700 dark:to-slate-700 rounded-2xl border border-blue-100 dark:border-slate-600">
                <User className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                <span className="font-semibold text-gray-900 dark:text-white">{user.name}</span>
              </div>
              <button onClick={logout} className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-600 hover:to-pink-700 text-white rounded-2xl font-semibold shadow-lg hover:shadow-xl transition-all duration-300">
                <LogOut className="w-5 h-5" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-12">
        {/* Search and Filters */}
        <div className="bg-white/70 dark:bg-slate-800/70 backdrop-blur-sm rounded-3xl p-8 shadow-xl border border-white/50 dark:border-slate-700 mb-8">
          <div className="flex flex-col lg:flex-row gap-6">
            <div className="flex-1 relative">
              <Search className="w-6 h-6 absolute left-4 top-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search jobs, companies, skills..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full pl-16 pr-6 py-5 text-lg border-2 border-gray-200 dark:border-slate-700 dark:bg-slate-900 rounded-3xl focus:border-blue-500 focus:ring-4 focus:ring-blue-200/50 dark:text-white"
              />
            </div>
            <div className="flex flex-wrap gap-4">
              <div className="relative">
                <MapPin className="w-5 h-5 absolute left-4 top-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Location"
                  value={filters.location}
                  onChange={e => setFilters({...filters, location: e.target.value})}
                  className="pl-12 pr-6 py-5 text-lg border-2 border-gray-200 dark:border-slate-700 dark:bg-slate-900 rounded-3xl focus:border-blue-500 dark:text-white w-full sm:w-48"
                />
              </div>
              <div className="relative">
                <DollarSign className="w-5 h-5 absolute left-4 top-5 text-gray-400" />
                <input
                  type="number"
                  placeholder="Salary"
                  value={filters.salary}
                  onChange={e => setFilters({...filters, salary: e.target.value})}
                  className="pl-12 pr-6 py-5 text-lg border-2 border-gray-200 dark:border-slate-700 dark:bg-slate-900 rounded-3xl focus:border-blue-500 dark:text-white w-full sm:w-40"
                />
              </div>
              <select
                value={filters.type}
                onChange={e => setFilters({...filters, type: e.target.value})}
                className="px-6 py-5 text-lg border-2 border-gray-200 dark:border-slate-700 dark:bg-slate-900 rounded-3xl focus:border-blue-500 dark:text-white"
              >
                <option value="">All Types</option>
                <option value="Full-time">Full-time</option>
                <option value="Part-time">Part-time</option>
                <option value="Remote">Remote</option>
                <option value="Contract">Contract</option>
              </select>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {[
            { label: 'New Matches', value: jobs.length, icon: TrendingUp, color: 'from-emerald-400 to-teal-500', textColor: 'text-emerald-600 dark:text-emerald-400' },
            { label: 'Match Rate', value: '95%', icon: Star, color: 'from-blue-400 to-indigo-500', textColor: 'text-blue-600 dark:text-blue-400' },
            { label: 'Saved Jobs', value: savedJobs.length, icon: Award, color: 'from-purple-400 to-pink-500', textColor: 'text-purple-600 dark:text-purple-400' },
            { label: 'Applications', value: applications.length, icon: Calendar, color: 'from-orange-400 to-red-500', textColor: 'text-orange-600 dark:text-orange-400' }
          ].map((stat, idx) => (
            <div key={idx} className="bg-white/70 dark:bg-slate-800/70 backdrop-blur-sm rounded-3xl p-8 shadow-xl border border-white/50 dark:border-slate-700 group hover:shadow-2xl transition-all duration-300 hover:-translate-y-2">
              <div className="flex items-center justify-between">
                <div className={`p-4 bg-gradient-to-r ${stat.color} rounded-2xl shadow-lg`}>
                  <stat.icon className="w-8 h-8 text-white" />
                </div>
                <div className="text-right">
                  <p className={`text-4xl font-black ${stat.textColor}`}>{stat.value}</p>
                  <p className="text-lg font-semibold text-gray-700 dark:text-gray-300">{stat.label}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Navigation */}
        <div className="flex bg-white/90 dark:bg-slate-800/90 backdrop-blur-xl rounded-3xl shadow-2xl p-2 mb-12 overflow-x-auto no-scrollbar border dark:border-slate-700">
          {[
            { id: 'dashboard', label: 'Dashboard', icon: TrendingUp },
            { id: 'matches', label: 'Matches', icon: Star },
            { id: 'applications', label: 'Applied', icon: Calendar },
            { id: 'saved', label: 'Saved', icon: Bookmark },
            { id: 'messages', label: 'Inbox', icon: MessageSquare },
            { id: 'profile', label: 'Profile', icon: User }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center space-x-3 px-8 py-5 rounded-2xl font-bold transition-all mx-1 whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-xl -translate-y-1'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-white/50 dark:hover:bg-slate-700 hover:shadow-lg hover:-translate-y-0.5'
              }`}
            >
              <tab.icon className="w-6 h-6" />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Dashboard Content */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-3 space-y-8">
                <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
              >
                <>
                {activeTab === 'dashboard' && (
                  <div className="bg-white/70 dark:bg-slate-800/70 backdrop-blur-sm rounded-3xl p-12 shadow-2xl border border-white/50 dark:border-slate-700">
                    <div className="flex items-center justify-between mb-12">
                      <h2 className="text-4xl font-black bg-gradient-to-r from-gray-900 to-blue-900 dark:from-white dark:to-blue-300 bg-clip-text text-transparent">
                        🎯 Your Perfect Matches
                      </h2>
                      <div className="flex -space-x-3">
                        {[1, 2, 3, 4].map(i => (
                          <div key={i} className="w-10 h-10 rounded-full border-4 border-white dark:border-slate-800 bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-white text-xs font-bold">
                            {String.fromCharCode(64 + i)}
                          </div>
                        ))}
                        <div className="w-10 h-10 rounded-full border-4 border-white dark:border-slate-800 bg-gray-200 dark:bg-slate-700 flex items-center justify-center text-gray-600 dark:text-gray-400 text-xs font-bold">
                          +12
                        </div>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      {jobs.slice(0, 4).map(job => (
                        <JobCard key={job._id} job={job} getMatchColor={getMatchColor} toggleSaveJob={toggleSaveJob} savedJobs={savedJobs} applyToJob={applyToJob} applications={applications} setSelectedJob={setSelectedJob} setShowJobModal={setShowJobModal} setShowApplyModal={setShowApplyModal} darkMode={darkMode} />
                      ))}
                    </div>
                    <div className="mt-12 pt-12 border-t border-gray-200 dark:border-slate-700 text-center">
                      <button onClick={() => setActiveTab('matches')} className="inline-flex items-center space-x-3 px-12 py-5 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white rounded-3xl font-bold text-xl shadow-2xl hover:shadow-3xl transition-all duration-300 transform hover:-translate-y-1">
                        <Plus className="w-6 h-6" />
                        <span>Explore More Jobs</span>
                      </button>
                    </div>
                  </div>
                )}

                {activeTab === 'matches' && (
                  <div className="bg-white/70 backdrop-blur-sm rounded-3xl p-12 shadow-2xl border border-white/50">
                    <div className="flex items-center justify-between mb-12">
                      <h2 className="text-4xl font-black bg-gradient-to-r from-gray-900 to-purple-900 bg-clip-text text-transparent">
                        All Job Matches
                      </h2>
                      <div className="flex items-center space-x-4">
                        <div className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-2xl font-semibold">
                          <Star className="w-5 h-5" />
                          <span>95% Match Rate</span>
                        </div>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                      {jobs.map(job => (
                        <JobCard key={job._id} job={job} getMatchColor={getMatchColor} toggleSaveJob={toggleSaveJob} savedJobs={savedJobs} applyToJob={applyToJob} applications={applications} setSelectedJob={setSelectedJob} setShowJobModal={setShowJobModal} setShowApplyModal={setShowApplyModal} darkMode={darkMode} />
                      ))}
                    </div>
                  </div>
                )}

                {activeTab === 'saved' && (
                  <div className="bg-white/70 backdrop-blur-sm rounded-3xl p-12 shadow-2xl border border-white/50">
                    <h2 className="text-4xl font-black mb-12 bg-gradient-to-r from-gray-900 to-amber-900 bg-clip-text text-transparent">
                      Saved Jobs
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                      {jobs.filter(job => savedJobs.includes(job._id)).map(job => (
                        <JobCard key={job._id} job={job} getMatchColor={getMatchColor} toggleSaveJob={toggleSaveJob} savedJobs={savedJobs} applyToJob={applyToJob} applications={applications} setSelectedJob={setSelectedJob} setShowJobModal={setShowJobModal} setShowApplyModal={setShowApplyModal} darkMode={darkMode} />
                      ))}
                    </div>
                  </div>
                )}

                {activeTab === 'applications' && (
                  <div className="bg-white/70 backdrop-blur-sm rounded-3xl p-12 shadow-2xl border border-white/50">
                    <h2 className="text-4xl font-black mb-12 bg-gradient-to-r from-gray-900 to-orange-900 bg-clip-text text-transparent">
                      My Applications
                    </h2>
                    <div className="space-y-6">
                      {applications.map(app => {
                        const job = jobs.find(j => j._id === app.jobId);
                        return (
                          <div key={app._id} className="bg-gradient-to-r from-white to-gray-50 rounded-3xl p-8 shadow-xl border border-gray-200">
                            <div className="flex items-center justify-between">
                              <div>
                                <h3 className="text-2xl font-bold text-gray-900">{job?.title}</h3>
                                <p className="text-lg text-gray-600">{job?.company}</p>
                                <p className="text-sm text-gray-500">Applied on {new Date(app.date).toLocaleDateString()}</p>
                              </div>
                              <div className={`px-6 py-3 rounded-2xl text-white font-semibold ${app.status === 'Applied' ? 'bg-blue-500' : app.status === 'Interview' ? 'bg-yellow-500' : 'bg-green-500'}`}>
                                {app.status}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {activeTab === 'messages' && (
                  <div className="bg-white/70 dark:bg-slate-800/70 backdrop-blur-sm rounded-3xl p-12 shadow-2xl border border-white/50 dark:border-slate-700">
                    <div className="flex items-center justify-between mb-12">
                      <h2 className="text-4xl font-black bg-gradient-to-r from-gray-900 to-indigo-900 dark:from-white dark:to-indigo-300 bg-clip-text text-transparent">
                        💬 Messages & Connections
                      </h2>
                      <div className="flex items-center space-x-4">
                        <div className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-2xl font-semibold">
                          <MessageSquare className="w-5 h-5" />
                          <span>{conversations.length} Conversations</span>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                      {/* Conversations List */}
                      <div className="lg:col-span-1">
                        <div className="mb-6">
                          <h3 className="text-xl font-bold mb-4 dark:text-white">Conversations</h3>
                          <div className="relative">
                            <Search className="w-5 h-5 absolute left-4 top-4 text-gray-400" />
                            <input
                              type="text"
                              placeholder="Search conversations..."
                              value={conversationSearch}
                              onChange={e => setConversationSearch(e.target.value)}
                              className="w-full pl-12 pr-4 py-3 text-sm border-2 border-gray-200 dark:border-slate-700 dark:bg-slate-900 rounded-2xl focus:border-blue-500 dark:text-white"
                            />
                          </div>
                        </div>
                        <div className="space-y-4 max-h-[500px] overflow-y-auto">
                          {searchConversations(conversationSearch).map(conv => (
                            <div
                              key={conv.conversationId}
                              onClick={() => startConversation(conv.otherUser._id)}
                              className={`p-4 rounded-2xl shadow-lg border cursor-pointer hover:shadow-xl transition-all ${
                                selectedConversation?.userId === conv.otherUser._id
                                  ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white border-blue-500'
                                  : 'bg-gradient-to-r from-white to-blue-50 dark:from-slate-700 dark:to-slate-600 border-blue-200 dark:border-slate-600'
                              }`}
                            >
                              <div className="flex items-center justify-between">
                                <div className="flex-1">
                                  <h4 className={`font-bold ${selectedConversation?.userId === conv.otherUser._id ? 'text-white' : 'text-gray-900 dark:text-white'}`}>
                                    {conv.otherUser.name}
                                  </h4>
                                  <p className={`text-sm ${selectedConversation?.userId === conv.otherUser._id ? 'text-blue-100' : 'text-gray-600 dark:text-gray-300'}`}>
                                    {conv.otherUser.role === 'recruiter' ? conv.otherUser.company : 'Job Seeker'}
                                  </p>
                                  <p className={`text-xs mt-1 truncate ${selectedConversation?.userId === conv.otherUser._id ? 'text-blue-100' : 'text-gray-500 dark:text-gray-400'}`}>
                                    {conv.lastMessage?.content?.substring(0, 40)}...
                                  </p>
                                </div>
                                {conv.unreadCount > 0 && (
                                  <div className="bg-red-500 text-white text-xs rounded-full w-6 h-6 flex items-center justify-center ml-2">
                                    {conv.unreadCount}
                                  </div>
                                )}
                              </div>
                            </div>
                          ))}
                          {conversations.length === 0 && (
                            <div className="text-center py-12">
                              <MessageSquare className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                              <p className="text-gray-500 dark:text-gray-400">No conversations yet</p>
                              <p className="text-sm text-gray-400 mt-2">Start by applying to jobs or connecting with recruiters</p>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Message Area */}
                      <div className="lg:col-span-3">
                        {selectedConversation ? (
                          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-gray-200 dark:border-slate-700 h-[600px] flex flex-col">
                            <div className="p-6 border-b border-gray-200 dark:border-slate-700">
                              <div className="flex items-center justify-between">
                                <div>
                                  <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                                    {selectedConversation.otherUser?.name}
                                  </h3>
                                  <p className="text-sm text-gray-600 dark:text-gray-400">
                                    {selectedConversation.otherUser?.role === 'recruiter' ? selectedConversation.otherUser.company : 'Job Seeker'}
                                  </p>
                                </div>
                                <div className="flex items-center space-x-2">
                                  <button
                                    onClick={() => setShowTemplates(!showTemplates)}
                                    className="p-2 bg-gray-100 dark:bg-slate-700 rounded-xl hover:bg-gray-200 dark:hover:bg-slate-600 transition-all"
                                  >
                                    <FileText className="w-5 h-5 text-gray-600 dark:text-gray-300" />
                                  </button>
                                  <button
                                    onClick={() => setSelectedConversation(null)}
                                    className="p-2 bg-gray-100 dark:bg-slate-700 rounded-xl hover:bg-gray-200 dark:hover:bg-slate-600 transition-all"
                                  >
                                    <X className="w-5 h-5 text-gray-600 dark:text-gray-300" />
                                  </button>
                                </div>
                              </div>
                            </div>

                            {/* Message Templates */}
                            {showTemplates && (
                              <div className="p-4 border-b border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-900">
                                <h4 className="font-bold mb-3 dark:text-white">Quick Templates</h4>
                                <div className="flex flex-wrap gap-2">
                                  {messageTemplates.slice(0, 3).map(template => (
                                    <button
                                      key={template.id}
                                      onClick={() => useMessageTemplate(template)}
                                      className="px-3 py-2 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-lg text-sm hover:bg-blue-200 dark:hover:bg-blue-900/50 transition-all"
                                    >
                                      {template.title}
                                    </button>
                                  ))}
                                </div>
                              </div>
                            )}

                            <div className="flex-1 p-6 overflow-y-auto space-y-4">
                              {selectedConversation.messages.map(msg => (
                                <div key={msg._id} className={`flex ${msg.senderId._id === user._id ? 'justify-end' : 'justify-start'}`}>
                                  <div className={`max-w-xs lg:max-w-md px-4 py-2 rounded-2xl ${
                                    msg.senderId._id === user._id
                                      ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white'
                                      : 'bg-gray-200 dark:bg-slate-700 text-gray-900 dark:text-white'
                                  }`}>
                                    <p>{msg.content}</p>
                                    <p className={`text-xs mt-1 ${msg.senderId._id === user._id ? 'text-blue-100' : 'text-gray-500 dark:text-gray-400'}`}>
                                      {new Date(msg.createdAt).toLocaleTimeString()}
                                    </p>
                                  </div>
                                </div>
                              ))}
                            </div>

                            <div className="p-6 border-t border-gray-200 dark:border-slate-700">
                              <div className="flex space-x-4">
                                <input
                                  type="text"
                                  value={messageInput}
                                  onChange={e => setMessageInput(e.target.value)}
                                  onKeyPress={e => e.key === 'Enter' && messageInput.trim() && sendMessage(selectedConversation.userId, messageInput)}
                                  placeholder="Type your message..."
                                  className="flex-1 px-4 py-3 border-2 border-gray-200 dark:border-slate-700 dark:bg-slate-900 rounded-2xl focus:border-blue-500 dark:text-white"
                                />
                                <button
                                  onClick={() => sendMessage(selectedConversation.userId, messageInput)}
                                  disabled={!messageInput.trim()}
                                  className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-2xl font-semibold hover:from-blue-600 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl transition-all"
                                >
                                  <Send className="w-5 h-5" />
                                </button>
                              </div>

                              {/* Quick Replies */}
                              <div className="mt-4 flex flex-wrap gap-2">
                                {quickReplies.map((reply, idx) => (
                                  <button
                                    key={idx}
                                    onClick={() => setMessageInput(reply)}
                                    className="px-3 py-2 bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-gray-300 rounded-lg text-sm hover:bg-gray-200 dark:hover:bg-slate-600 transition-all"
                                  >
                                    {reply}
                                  </button>
                                ))}
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-gray-200 dark:border-slate-700 h-[600px] flex items-center justify-center">
                            <div className="text-center">
                              <MessageSquare className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
                              <p className="text-gray-500 dark:text-gray-400 text-lg">Select a conversation to start messaging</p>
                              <p className="text-sm text-gray-400 mt-2">Click on any conversation from the list to view messages</p>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'profile' && (
                  <div className="bg-white/70 dark:bg-slate-800/70 backdrop-blur-sm rounded-3xl p-12 shadow-2xl border border-white/50 dark:border-slate-700">
                    <div className="flex items-center justify-between mb-12">
                      <h2 className="text-4xl font-black bg-gradient-to-r from-gray-900 to-green-900 dark:from-white dark:to-green-300 bg-clip-text text-transparent">
                        👤 My Professional Profile
                      </h2>
                      <div className="p-4 bg-green-50 dark:bg-green-900/30 rounded-2xl border border-green-100 dark:border-green-800">
                        <Award className="w-8 h-8 text-green-600 dark:text-green-400" />
                      </div>
                    </div>

                    <form onSubmit={handleProfileUpdate} className="space-y-8">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div>
                          <label className="block text-lg font-semibold mb-4 dark:text-gray-200">Full Name</label>
                          <div className="relative">
                            <User className="w-6 h-6 absolute left-4 top-5 text-gray-400" />
                            <input 
                              type="text" 
                              value={profile.name} 
                              onChange={e => setProfile({...profile, name: e.target.value})}
                              className="w-full pl-14 pr-6 py-5 text-lg border-2 border-gray-200 dark:border-slate-700 dark:bg-slate-900 rounded-3xl focus:border-green-500 dark:text-white" 
                              required 
                            />
                          </div>
                        </div>
                        <div>
                          <label className="block text-lg font-semibold mb-4 dark:text-gray-200">Email Address</label>
                          <div className="relative">
                            <Mail className="w-6 h-6 absolute left-4 top-5 text-gray-400" />
                            <input 
                              type="email" 
                              value={profile.email} 
                              onChange={e => setProfile({...profile, email: e.target.value})}
                              className="w-full pl-14 pr-6 py-5 text-lg border-2 border-gray-200 dark:border-slate-700 dark:bg-slate-900 rounded-3xl focus:border-green-500 dark:text-white" 
                              required 
                            />
                          </div>
                        </div>
                        <div>
                          <label className="block text-lg font-semibold mb-4 dark:text-gray-200">Phone Number</label>
                          <div className="relative">
                            <CheckCircle className="w-6 h-6 absolute left-4 top-5 text-gray-400" />
                            <input 
                              type="tel" 
                              value={profile.phone} 
                              onChange={e => setProfile({...profile, phone: e.target.value})}
                              className="w-full pl-14 pr-6 py-5 text-lg border-2 border-gray-200 dark:border-slate-700 dark:bg-slate-900 rounded-3xl focus:border-green-500 dark:text-white" 
                            />
                          </div>
                        </div>
                        <div>
                          <label className="block text-lg font-semibold mb-4 dark:text-gray-200">Experience (Years)</label>
                          <div className="relative">
                            <TrendingUp className="w-6 h-6 absolute left-4 top-5 text-gray-400" />
                            <input 
                              type="number" 
                              value={profile.experience} 
                              onChange={e => setProfile({...profile, experience: parseInt(e.target.value) || 0})}
                              className="w-full pl-14 pr-6 py-5 text-lg border-2 border-gray-200 dark:border-slate-700 dark:bg-slate-900 rounded-3xl focus:border-green-500 dark:text-white" 
                              min="0" 
                            />
                          </div>
                        </div>
                      </div>

                      <div>
                        <label className="block text-lg font-semibold mb-4 dark:text-gray-200">Skills (Select multiple)</label>
                        <div className="flex flex-wrap gap-3 mb-4">
                          {profile.skills.map((skill, idx) => (
                            <span key={idx} className="px-4 py-2 bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 rounded-xl font-bold flex items-center">
                              {skill}
                              <button 
                                type="button" 
                                onClick={() => setProfile({...profile, skills: profile.skills.filter((_, i) => i !== idx)})}
                                className="ml-2 hover:text-red-500"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </span>
                          ))}
                        </div>
                        <div className="relative">
                          <Plus className="w-6 h-6 absolute left-4 top-5 text-gray-400" />
                          <input 
                            type="text" 
                            placeholder="Add a skill and press Enter" 
                            onKeyDown={e => {
                              if (e.key === 'Enter' && e.target.value) {
                                e.preventDefault();
                                if (!profile.skills.includes(e.target.value.trim())) {
                                  setProfile({...profile, skills: [...profile.skills, e.target.value.trim()]});
                                }
                                e.target.value = '';
                              }
                            }}
                            className="w-full pl-14 pr-6 py-5 text-lg border-2 border-gray-200 dark:border-slate-700 dark:bg-slate-900 rounded-3xl focus:border-green-500 dark:text-white" 
                          />
                        </div>
                      </div>

                      <div className="pt-8 border-t dark:border-slate-700 flex justify-end">
                        <button 
                          type="submit" 
                          className="px-12 py-5 bg-gradient-to-r from-green-500 to-teal-600 hover:from-green-600 hover:to-teal-700 text-white rounded-3xl font-black text-xl shadow-2xl hover:shadow-3xl transition-all transform hover:-translate-y-1 flex items-center"
                        >
                          <CheckCircle className="w-6 h-6 mr-3" />
                          Save Profile Changes
                        </button>
                      </div>
                    </form>
                  </div>
                )}
                </>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Sidebar */}
          <div className="space-y-8">
            {/* Connection Requests */}
            {connectionRequests.filter(req => req.status === 'pending').length > 0 && (
              <div className="bg-white/70 dark:bg-slate-800/70 backdrop-blur-sm rounded-3xl p-8 shadow-xl border border-white/50 dark:border-slate-700">
                <h4 className="text-xl font-bold mb-6 flex items-center dark:text-white">
                  <Users className="w-5 h-5 mr-2 text-blue-500" />
                  Connection Requests ({connectionRequests.filter(req => req.status === 'pending').length})
                </h4>
                <div className="space-y-4">
                  {connectionRequests.filter(req => req.status === 'pending').map(request => (
                    <div key={request.id} className="p-4 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-slate-700 dark:to-slate-700 rounded-2xl border border-blue-200 dark:border-slate-600">
                      <div className="flex items-center justify-between">
                        <div>
                          <h5 className="font-bold text-gray-900 dark:text-white">{request.senderName}</h5>
                          <p className="text-sm text-gray-600 dark:text-gray-300">{request.senderRole === 'recruiter' ? 'Recruiter' : 'Job Seeker'}</p>
                        </div>
                        <div className="flex space-x-2">
                          <button
                            onClick={() => handleConnectionRequest(request.id, 'accepted')}
                            className="px-3 py-1 bg-green-500 text-white rounded-lg text-sm hover:bg-green-600"
                          >
                            Accept
                          </button>
                          <button
                            onClick={() => handleConnectionRequest(request.id, 'declined')}
                            className="px-3 py-1 bg-red-500 text-white rounded-lg text-sm hover:bg-red-600"
                          >
                            Decline
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Activity Feed */}
            <div className="bg-white/70 dark:bg-slate-800/70 backdrop-blur-sm rounded-3xl p-8 shadow-xl border border-white/50 dark:border-slate-700">
              <h4 className="text-xl font-bold mb-6 flex items-center dark:text-white">
                <Activity className="w-5 h-5 mr-2 text-blue-500" />
                Activity Feed
              </h4>
              <div className="space-y-6">
                {[
                  { text: 'Applied to TechCorp', time: '2h ago', icon: Send, color: 'text-blue-500' },
                  { text: 'Profile viewed by Google', time: '5h ago', icon: Eye, color: 'text-purple-500' },
                  { text: 'New match found', time: '1d ago', icon: Star, color: 'text-emerald-500' },
                  { text: 'Connection request sent', time: '3h ago', icon: Users, color: 'text-indigo-500' }
                ].map((item, idx) => (
                  <div key={idx} className="flex items-start space-x-4 group cursor-pointer">
                    <div className={`p-2 rounded-xl bg-gray-50 dark:bg-slate-700 group-hover:scale-110 transition-transform ${item.color}`}>
                      <item.icon className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold dark:text-gray-200">{item.text}</p>
                      <p className="text-xs text-gray-400 mt-1">{item.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-gradient-to-br from-blue-500 to-purple-600 text-white p-8 rounded-3xl shadow-2xl relative overflow-hidden group">
              <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-white/10 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700"></div>
              <h3 className="text-2xl font-bold mb-4 flex items-center">
                <Award className="w-6 h-6 mr-2" />
                Premium
              </h3>
              <ul className="space-y-3 text-blue-100">
                <li className="flex items-center space-x-3">
                  <CheckCircle className="w-5 h-5" />
                  <span>AI Resume Score</span>
                </li>
                <li onClick={() => setShowInterviewTips(true)} className="flex items-center space-x-3 cursor-pointer hover:text-white transition-colors">
                  <Star className="w-5 h-5 fill-current" />
                  <span className="underline decoration-dotted">AI Interview Prep</span>
                </li>
              </ul>
              <button className="w-full mt-8 bg-white text-blue-600 py-4 px-6 rounded-2xl font-black shadow-lg hover:bg-blue-50 transition-all transform hover:-translate-y-1">
                Upgrade Now
              </button>
            </div>

            <div className="bg-white/70 dark:bg-slate-800/70 backdrop-blur-sm rounded-3xl p-8 shadow-xl border border-white/50 dark:border-slate-700">
              <h4 className="text-xl font-bold mb-6 text-gray-900 dark:text-white">Quick Actions</h4>
              <div className="space-y-4">
                <button className="w-full flex items-center space-x-3 p-4 bg-gradient-to-r from-emerald-400 to-teal-500 text-white rounded-2xl font-semibold hover:from-emerald-500 hover:to-teal-600 shadow-lg hover:shadow-xl transition-all transform hover:-translate-y-1">
                  <Plus className="w-5 h-5" />
                  <span>Update Profile</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Job Modal */}
      {showJobModal && selectedJob && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center p-4 z-[60] animate-in fade-in duration-300">
          <div className="bg-white dark:bg-slate-800 rounded-[40px] max-w-4xl w-full max-h-[90vh] overflow-y-auto p-12 shadow-2xl relative border dark:border-slate-700">
            <div className="flex items-center justify-between mb-10">
              <div className="flex items-center space-x-6">
                <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-3xl flex items-center justify-center text-white text-3xl font-black shadow-xl">
                  {selectedJob.company[0]}
                </div>
                <div>
                  <h2 className="text-4xl font-black text-gray-900 dark:text-white mb-2">{selectedJob.title}</h2>
                  <p className="text-xl text-blue-600 dark:text-blue-400 font-bold">{selectedJob.company}</p>
                </div>
              </div>
              <button onClick={() => setShowJobModal(false)} className="p-4 bg-gray-100 dark:bg-slate-700 rounded-3xl hover:bg-gray-200 dark:hover:bg-slate-600 transition-all">
                <X className="w-8 h-8 text-gray-600 dark:text-gray-300" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
              <div className="space-y-8">
                <div className={`inline-flex items-center px-8 py-4 rounded-3xl text-lg font-black text-white shadow-2xl ${getMatchColor(selectedJob.score)}`}>
                  <Star className="w-6 h-6 mr-2 fill-current" />
                  {selectedJob.score}% AI Match
                </div>
                
                <div className="grid grid-cols-1 gap-6">
                  <div className="flex items-center space-x-5 p-6 bg-gray-50 dark:bg-slate-900/50 rounded-3xl border dark:border-slate-700">
                    <MapPin className="w-8 h-8 text-rose-500" />
                    <div>
                      <p className="text-sm text-gray-500 font-bold uppercase tracking-wider">Location</p>
                      <p className="text-xl font-bold dark:text-white">{selectedJob.location}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-5 p-6 bg-gray-50 dark:bg-slate-900/50 rounded-3xl border dark:border-slate-700">
                    <DollarSign className="w-8 h-8 text-emerald-500" />
                    <div>
                      <p className="text-sm text-gray-500 font-bold uppercase tracking-wider">Salary</p>
                      <p className="text-xl font-bold dark:text-white">₹{selectedJob.salary.toLocaleString()}+</p>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-2xl font-black mb-6 flex items-center dark:text-white">
                    <Filter className="w-6 h-6 mr-3 text-blue-500" />
                    Required Skills
                  </h3>
                  <div className="flex flex-wrap gap-3">
                    {selectedJob.skills.map((skill, idx) => (
                      <span key={idx} className="px-6 py-3 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-300 font-bold rounded-2xl border border-blue-100 dark:border-blue-800">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-8">
                <div>
                  <h3 className="text-2xl font-black mb-4 dark:text-white">Job Overview</h3>
                  <p className="text-lg text-gray-600 dark:text-gray-400 leading-relaxed">{selectedJob.description}</p>
                </div>
                <div>
                  <h3 className="text-2xl font-black mb-4 dark:text-white">Requirements</h3>
                  <p className="text-lg text-gray-600 dark:text-gray-400 leading-relaxed">{selectedJob.requirements}</p>
                </div>
                
                <div className="pt-8 flex gap-6">
                  <button
                    onClick={() => { setShowJobModal(false); setShowApplyModal(true); }}
                    className="flex-1 bg-gradient-to-r from-blue-600 to-purple-700 hover:from-blue-700 hover:to-purple-800 text-white py-6 px-8 rounded-3xl font-black text-xl shadow-2xl hover:shadow-3xl transition-all transform hover:-translate-y-1"
                  >
                    Apply for Position
                  </button>
                  <button
                    onClick={() => startConversation(selectedJob.recruiterId)}
                    className="p-6 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white rounded-3xl shadow-xl transition-all transform hover:-translate-y-1"
                  >
                    <MessageSquare className="w-8 h-8" />
                  </button>
                  <button
                    onClick={() => { toggleSaveJob(selectedJob.id); }}
                    className={`p-6 rounded-3xl shadow-xl transition-all ${savedJobs.includes(selectedJob.id) ? 'bg-amber-500 text-white' : 'bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200'}`}
                  >
                    {savedJobs.includes(selectedJob.id) ? <BookmarkCheck className="w-8 h-8" /> : <Bookmark className="w-8 h-8" />}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Apply Modal */}
      {showApplyModal && (
        <ApplyModal 
          job={selectedJob} 
          onClose={() => setShowApplyModal(false)} 
          onSubmit={applyToJob}
          applyForm={applyForm}
          setApplyForm={setApplyForm}
          darkMode={darkMode}
        />
      )}

      {/* Interview Tips Modal */}
      {showInterviewTips && <InterviewTipsModal onClose={() => setShowInterviewTips(false)} darkMode={darkMode} />}
    </div>
  );
}

// RECRUITER DASHBOARD
function RecruiterDashboard({
  activeTab, setActiveTab, postedJobs, setPostedJobs, jobForm, setJobForm,
  showJobForm, setShowJobForm, postJob, user, logout, notifications,
  setNotifications, messages, setMessages, darkMode, setDarkMode,
  profile, setProfile, handleProfileUpdate,
  // Messaging props
  conversations, selectedConversation, setSelectedConversation, showMessageModal, setShowMessageModal, messageInput, setMessageInput, sendMessage, startConversation
}) {
  return (
    <div className={`min-h-screen ${darkMode ? 'bg-slate-900 text-white' : 'bg-gradient-to-br from-purple-50 to-pink-50'} transition-colors duration-500`}>
      {/* Header */}
      <header className="bg-white/90 dark:bg-slate-800/90 backdrop-blur-xl shadow-lg border-b dark:border-slate-700 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-14 h-14 bg-gradient-to-r from-purple-500 to-pink-600 rounded-2xl flex items-center justify-center shadow-lg">
                <Building className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-black bg-gradient-to-r from-gray-900 to-purple-900 dark:from-white dark:to-purple-300 bg-clip-text text-transparent">
                  Recruiter Portal
                </h1>
                <p className="text-lg text-gray-600 dark:text-gray-400">Welcome back, {user.name}! 👋</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              {/* Dark Mode Toggle */}
              <button 
                onClick={() => setDarkMode(!darkMode)}
                className="p-3 bg-gray-100 dark:bg-slate-700 rounded-2xl hover:bg-gray-200 dark:hover:bg-slate-600 transition-all"
              >
                {darkMode ? <Sun className="w-6 h-6 text-yellow-400" /> : <Moon className="w-6 h-6 text-slate-700" />}
              </button>

              <NotificationDropdown notifications={notifications} setNotifications={setNotifications} darkMode={darkMode} />
              
              <div className="hidden md:flex items-center space-x-3 px-6 py-3 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-slate-700 dark:to-slate-700 rounded-2xl border border-purple-100 dark:border-slate-600">
                <User className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                <span className="font-semibold text-gray-900 dark:text-white">{user.name}</span>
              </div>
              <button onClick={logout} className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-600 hover:to-pink-700 text-white rounded-2xl font-semibold shadow-lg hover:shadow-xl transition-all duration-300">
                <LogOut className="w-5 h-5" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-12">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="bg-white/70 backdrop-blur-sm rounded-3xl p-8 shadow-xl border border-white/50 group hover:shadow-2xl transition-all duration-300 hover:-translate-y-2">
            <div className="flex items-center justify-between">
              <div className="p-4 bg-gradient-to-r from-purple-400 to-pink-500 rounded-2xl">
                <Briefcase className="w-8 h-8 text-white" />
              </div>
              <div className="text-right">
                <p className="text-4xl font-black text-purple-600">{postedJobs.length}</p>
                <p className="text-lg font-semibold text-gray-700">Posted Jobs</p>
              </div>
            </div>
          </div>
          <div className="bg-white/70 backdrop-blur-sm rounded-3xl p-8 shadow-xl border border-white/50 group hover:shadow-2xl transition-all duration-300 hover:-translate-y-2">
            <div className="flex items-center justify-between">
              <div className="p-4 bg-gradient-to-r from-blue-400 to-indigo-500 rounded-2xl">
                <Users className="w-8 h-8 text-white" />
              </div>
              <div className="text-right">
                <p className="text-4xl font-black text-blue-600">24</p>
                <p className="text-lg font-semibold text-gray-700">Applications</p>
              </div>
            </div>
          </div>
          <div className="bg-white/70 backdrop-blur-sm rounded-3xl p-8 shadow-xl border border-white/50 group hover:shadow-2xl transition-all duration-300 hover:-translate-y-2">
            <div className="flex items-center justify-between">
              <div className="p-4 bg-gradient-to-r from-emerald-400 to-teal-500 rounded-2xl">
                <MessageSquare className="w-8 h-8 text-white" />
              </div>
              <div className="text-right">
                <p className="text-4xl font-black text-emerald-600">{messages.length}</p>
                <p className="text-lg font-semibold text-gray-700">Messages</p>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <div className="flex bg-white/90 backdrop-blur-xl rounded-3xl shadow-2xl p-2 mb-12 overflow-x-auto">
          {[
            { id: 'dashboard', label: 'Dashboard', icon: TrendingUp },
            { id: 'jobs', label: `My Jobs (${postedJobs.length})`, icon: Briefcase },
            { id: 'post', label: 'Post Job', icon: Plus },
            { id: 'candidates', label: 'Candidates', icon: Users },
            { id: 'messages', label: `Messages (${messages.length})`, icon: MessageSquare },
            { id: 'profile', label: 'Company Profile', icon: Building }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center space-x-3 px-8 py-5 rounded-2xl font-bold transition-all mx-1 whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-gradient-to-r from-purple-500 to-pink-600 text-white shadow-xl -translate-y-1'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-white/50 hover:shadow-lg hover:-translate-y-0.5'
              }`}
            >
              <tab.icon className="w-6 h-6" />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <div className="lg:col-span-3">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                {activeTab === 'dashboard' && (
                  <div className="bg-white/70 backdrop-blur-sm rounded-3xl p-12 shadow-2xl border border-white/50">
                    <h2 className="text-4xl font-black mb-12 bg-gradient-to-r from-gray-900 to-purple-900 bg-clip-text text-transparent">
                      Recruiter Dashboard
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      {postedJobs.slice(0, 4).map(job => (
                        <div key={job._id} className="bg-gradient-to-r from-white to-purple-50 rounded-3xl p-8 shadow-xl border border-purple-200">
                          <h3 className="text-2xl font-bold text-gray-900 mb-4">{job.title}</h3>
                          <p className="text-gray-600 mb-4">{job.company}</p>
                          <div className="flex items-center justify-between">
                            <span className="text-lg font-semibold text-purple-600">12 Applications</span>
                            <button className="px-6 py-3 bg-purple-500 text-white rounded-2xl font-semibold hover:bg-purple-600">
                              View Candidates
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {activeTab === 'profile' && (
                  <div className="bg-white/70 dark:bg-slate-800/70 backdrop-blur-sm rounded-3xl p-12 shadow-2xl border border-white/50 dark:border-slate-700">
                    <div className="flex items-center justify-between mb-12">
                      <h2 className="text-4xl font-black bg-gradient-to-r from-gray-900 to-purple-900 dark:from-white dark:to-purple-300 bg-clip-text text-transparent">
                        🏢 Company Profile
                      </h2>
                      <div className="p-4 bg-purple-50 dark:bg-purple-900/30 rounded-2xl border border-purple-100 dark:border-purple-800">
                        <Building className="w-8 h-8 text-purple-600 dark:text-purple-400" />
                      </div>
                    </div>

                    <form onSubmit={handleProfileUpdate} className="space-y-8">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div>
                          <label className="block text-lg font-semibold mb-4 dark:text-gray-200">Company Name</label>
                          <div className="relative">
                            <Building className="w-6 h-6 absolute left-4 top-5 text-gray-400" />
                            <input 
                              type="text" 
                              value={profile.company} 
                              onChange={e => setProfile({...profile, company: e.target.value})}
                              className="w-full pl-14 pr-6 py-5 text-lg border-2 border-gray-200 dark:border-slate-700 dark:bg-slate-900 rounded-3xl focus:border-purple-500 dark:text-white" 
                              required 
                            />
                          </div>
                        </div>
                        <div>
                          <label className="block text-lg font-semibold mb-4 dark:text-gray-200">Contact Person</label>
                          <div className="relative">
                            <User className="w-6 h-6 absolute left-4 top-5 text-gray-400" />
                            <input 
                              type="text" 
                              value={profile.name} 
                              onChange={e => setProfile({...profile, name: e.target.value})}
                              className="w-full pl-14 pr-6 py-5 text-lg border-2 border-gray-200 dark:border-slate-700 dark:bg-slate-900 rounded-3xl focus:border-purple-500 dark:text-white" 
                              required 
                            />
                          </div>
                        </div>
                        <div>
                          <label className="block text-lg font-semibold mb-4 dark:text-gray-200">Email Address</label>
                          <div className="relative">
                            <Mail className="w-6 h-6 absolute left-4 top-5 text-gray-400" />
                            <input 
                              type="email" 
                              value={profile.email} 
                              onChange={e => setProfile({...profile, email: e.target.value})}
                              className="w-full pl-14 pr-6 py-5 text-lg border-2 border-gray-200 dark:border-slate-700 dark:bg-slate-900 rounded-3xl focus:border-purple-500 dark:text-white" 
                              required 
                            />
                          </div>
                        </div>
                        <div>
                          <label className="block text-lg font-semibold mb-4 dark:text-gray-200">Phone Number</label>
                          <div className="relative">
                            <CheckCircle className="w-6 h-6 absolute left-4 top-5 text-gray-400" />
                            <input 
                              type="tel" 
                              value={profile.phone} 
                              onChange={e => setProfile({...profile, phone: e.target.value})}
                              className="w-full pl-14 pr-6 py-5 text-lg border-2 border-gray-200 dark:border-slate-700 dark:bg-slate-900 rounded-3xl focus:border-purple-500 dark:text-white" 
                            />
                          </div>
                        </div>
                      </div>

                      <div className="pt-8 border-t dark:border-slate-700 flex justify-end">
                        <button 
                          type="submit" 
                          className="px-12 py-5 bg-gradient-to-r from-purple-500 to-pink-600 hover:from-purple-600 hover:to-pink-700 text-white rounded-3xl font-black text-xl shadow-2xl hover:shadow-3xl transition-all transform hover:-translate-y-1 flex items-center"
                        >
                          <CheckCircle className="w-6 h-6 mr-3" />
                          Save Company Details
                        </button>
                      </div>
                    </form>
                  </div>
                )}

              {activeTab === 'jobs' && (
                <div className="bg-white/70 backdrop-blur-sm rounded-3xl p-12 shadow-2xl border border-white/50">
                  <h2 className="text-4xl font-black mb-12 bg-gradient-to-r from-gray-900 to-purple-900 bg-clip-text text-transparent">
                    My Posted Jobs
                  </h2>
                  <div className="space-y-6">
                    {postedJobs.map(job => (
                      <div key={job._id} className="bg-gradient-to-r from-white to-purple-50 rounded-3xl p-8 shadow-xl border border-purple-200">
                        <div className="flex items-center justify-between">
                          <div>
                            <h3 className="text-2xl font-bold text-gray-900">{job.title}</h3>
                            <p className="text-gray-600">{job.company} • {job.location}</p>
                            <p className="text-sm text-gray-500">Posted on {new Date().toLocaleDateString()}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-lg font-semibold text-purple-600">8 Applications</p>
                            <button className="px-6 py-3 bg-purple-500 text-white rounded-2xl font-semibold hover:bg-purple-600 mt-2">
                              Manage
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {showJobForm && (
                <div className="bg-white/70 backdrop-blur-sm rounded-3xl p-12 shadow-2xl border border-white/50">
                  <div className="flex items-center justify-between mb-8">
                    <h2 className="text-4xl font-black bg-gradient-to-r from-gray-900 to-purple-900 bg-clip-text text-transparent">
                      Post New Job
                    </h2>
                    <button onClick={() => setShowJobForm(false)} className="p-3 bg-gray-100 rounded-2xl hover:bg-gray-200">
                      <X className="w-6 h-6" />
                    </button>
                  </div>
                  <form onSubmit={postJob} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-lg font-semibold mb-4">Job Title</label>
                        <input
                          type="text"
                          value={jobForm.title}
                          onChange={e => setJobForm({...jobForm, title: e.target.value})}
                          className="w-full px-6 py-5 text-lg border-2 border-gray-200 rounded-3xl focus:border-purple-500 focus:ring-4 focus:ring-purple-200/50"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-lg font-semibold mb-4">Company</label>
                        <input
                          type="text"
                          value={jobForm.company}
                          onChange={e => setJobForm({...jobForm, company: e.target.value})}
                          className="w-full px-6 py-5 text-lg border-2 border-gray-200 rounded-3xl focus:border-purple-500 focus:ring-4 focus:ring-purple-200/50"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-lg font-semibold mb-4">Location</label>
                        <input
                          type="text"
                          value={jobForm.location}
                          onChange={e => setJobForm({...jobForm, location: e.target.value})}
                          className="w-full px-6 py-5 text-lg border-2 border-gray-200 rounded-3xl focus:border-purple-500 focus:ring-4 focus:ring-purple-200/50"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-lg font-semibold mb-4">Salary (₹)</label>
                        <input
                          type="number"
                          value={jobForm.salary}
                          onChange={e => setJobForm({...jobForm, salary: e.target.value})}
                          className="w-full px-6 py-5 text-lg border-2 border-gray-200 rounded-3xl focus:border-purple-500 focus:ring-4 focus:ring-purple-200/50"
                          required
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-lg font-semibold mb-4">Skills (comma separated)</label>
                      <input
                        type="text"
                        value={jobForm.skills.join(', ')}
                        onChange={e => setJobForm({...jobForm, skills: e.target.value.split(',').map(s => s.trim()).filter(Boolean)})}
                        className="w-full px-6 py-5 text-lg border-2 border-gray-200 rounded-3xl focus:border-purple-500 focus:ring-4 focus:ring-purple-200/50"
                        placeholder="React, Node.js, Python"
                      />
                    </div>
                    <div>
                      <label className="block text-lg font-semibold mb-4">Job Description</label>
                      <textarea
                        value={jobForm.description}
                        onChange={e => setJobForm({...jobForm, description: e.target.value})}
                        className="w-full px-6 py-5 text-lg border-2 border-gray-200 rounded-3xl focus:border-purple-500 focus:ring-4 focus:ring-purple-200/50"
                        rows="4"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-lg font-semibold mb-4">Requirements</label>
                      <textarea
                        value={jobForm.requirements}
                        onChange={e => setJobForm({...jobForm, requirements: e.target.value})}
                        className="w-full px-6 py-5 text-lg border-2 border-gray-200 rounded-3xl focus:border-purple-500 focus:ring-4 focus:ring-purple-200/50"
                        rows="4"
                        required
                      />
                    </div>
                    <button type="submit" className="w-full bg-gradient-to-r from-purple-500 to-pink-600 hover:from-purple-600 hover:to-pink-700 text-white py-6 px-8 rounded-3xl font-black text-xl shadow-2xl hover:shadow-3xl transform hover:-translate-y-1 transition-all duration-300">
                      Post Job
                    </button>
                  </form>
                </div>
              )}

              {activeTab === 'candidates' && (
                <div className="bg-white/70 backdrop-blur-sm rounded-3xl p-12 shadow-2xl border border-white/50">
                  <h2 className="text-4xl font-black mb-12 bg-gradient-to-r from-gray-900 to-blue-900 bg-clip-text text-transparent">
                    Candidate Applications
                  </h2>
                  <div className="space-y-6">
                    {Array.from({length: 8}, (_, i) => (
                      <div key={i} className="bg-gradient-to-r from-white to-blue-50 rounded-3xl p-8 shadow-xl border border-blue-200">
                        <div className="flex items-center justify-between">
                          <div>
                            <h3 className="text-2xl font-bold text-gray-900">John Doe {i+1}</h3>
                            <p className="text-gray-600">Applied for Senior Frontend Developer</p>
                            <p className="text-sm text-gray-500">95% match • 5 years experience</p>
                          </div>
                          <div className="flex gap-4">
                            <button className="px-6 py-3 bg-green-500 text-white rounded-2xl font-semibold hover:bg-green-600">
                              View Profile
                            </button>
                            <button className="px-6 py-3 bg-blue-500 text-white rounded-2xl font-semibold hover:bg-blue-600">
                              Message
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'messages' && (
                <div className="bg-white/70 backdrop-blur-sm rounded-3xl p-12 shadow-2xl border border-white/50">
                  <h2 className="text-4xl font-black mb-12 bg-gradient-to-r from-gray-900 to-indigo-900 bg-clip-text text-transparent">
                    Messages
                  </h2>
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Conversations List */}
                    <div className="lg:col-span-1">
                      <h3 className="text-xl font-bold mb-6 text-gray-900">Conversations</h3>
                      <div className="space-y-4 max-h-[600px] overflow-y-auto">
                        {conversations.map(conv => (
                          <div
                            key={conv.conversationId}
                            onClick={() => startConversation(conv.otherUser._id)}
                            className="p-4 bg-gradient-to-r from-white to-blue-50 rounded-2xl shadow-lg border border-blue-200 cursor-pointer hover:shadow-xl transition-all"
                          >
                            <div className="flex items-center justify-between">
                              <div>
                                <h4 className="font-bold text-gray-900">{conv.otherUser.name}</h4>
                                <p className="text-sm text-gray-600">{conv.otherUser.role === 'seeker' ? 'Job Seeker' : 'Recruiter'}</p>
                                <p className="text-xs text-gray-500 mt-1">{conv.lastMessage?.content?.substring(0, 50)}...</p>
                              </div>
                              {conv.unreadCount > 0 && (
                                <div className="bg-red-500 text-white text-xs rounded-full w-6 h-6 flex items-center justify-center">
                                  {conv.unreadCount}
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                        {conversations.length === 0 && (
                          <p className="text-gray-500 text-center py-8">No conversations yet</p>
                        )}
                      </div>
                    </div>

                    {/* Message Area */}
                    <div className="lg:col-span-2">
                      {selectedConversation ? (
                        <div className="bg-white rounded-2xl shadow-xl border border-gray-200 h-[600px] flex flex-col">
                          <div className="p-6 border-b border-gray-200">
                            <h3 className="text-xl font-bold text-gray-900">
                              {selectedConversation.otherUser?.name}
                            </h3>
                            <p className="text-sm text-gray-600">
                              {selectedConversation.otherUser?.role === 'seeker' ? 'Job Seeker' : 'Recruiter'}
                            </p>
                          </div>
                          <div className="flex-1 p-6 overflow-y-auto space-y-4">
                            {selectedConversation.messages.map(msg => (
                              <div key={msg._id} className={`flex ${msg.senderId._id === user._id ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-xs lg:max-w-md px-4 py-2 rounded-2xl ${
                                  msg.senderId._id === user._id
                                    ? 'bg-purple-500 text-white'
                                    : 'bg-gray-200 text-gray-900'
                                }`}>
                                  <p>{msg.content}</p>
                                  <p className="text-xs mt-1 opacity-70">
                                    {new Date(msg.createdAt).toLocaleTimeString()}
                                  </p>
                                </div>
                              </div>
                            ))}
                          </div>
                          <div className="p-6 border-t border-gray-200">
                            <div className="flex space-x-4">
                              <input
                                type="text"
                                value={messageInput}
                                onChange={e => setMessageInput(e.target.value)}
                                onKeyPress={e => e.key === 'Enter' && sendMessage(selectedConversation.userId, messageInput)}
                                placeholder="Type your message..."
                                className="flex-1 px-4 py-3 border-2 border-gray-200 rounded-2xl focus:border-purple-500 focus:ring-4 focus:ring-purple-200/50"
                              />
                              <button
                                onClick={() => sendMessage(selectedConversation.userId, messageInput)}
                                disabled={!messageInput.trim()}
                                className="px-6 py-3 bg-purple-500 text-white rounded-2xl font-semibold hover:bg-purple-600 disabled:opacity-50 disabled:cursor-not-allowed"
                              >
                                <Send className="w-5 h-5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="bg-white rounded-2xl shadow-xl border border-gray-200 h-[600px] flex items-center justify-center">
                          <p className="text-gray-500">Select a conversation to start messaging</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <div className="bg-gradient-to-br from-purple-500 to-pink-600 text-white p-8 rounded-3xl shadow-2xl">
              <h3 className="text-2xl font-bold mb-4">🚀 Premium Features</h3>
              <ul className="space-y-3 text-purple-100">
                <li className="flex items-center space-x-3">
                  <CheckCircle className="w-6 h-6" />
                  <span>Advanced Analytics</span>
                </li>
                <li className="flex items-center space-x-3">
                  <CheckCircle className="w-6 h-6" />
                  <span>Bulk Messaging</span>
                </li>
                <li className="flex items-center space-x-3">
                  <CheckCircle className="w-6 h-6" />
                  <span>Priority Support</span>
                </li>
              </ul>
              <button className="w-full mt-8 bg-white/20 backdrop-blur-sm text-white py-4 px-6 rounded-2xl font-bold border-2 border-white/30 hover:bg-white/30 transition-all">
                Upgrade Now
              </button>
            </div>

            <div className="bg-white/70 backdrop-blur-sm rounded-3xl p-8 shadow-xl border border-white/50">
              <h4 className="text-xl font-bold mb-6 text-gray-900">Quick Actions</h4>
              <div className="space-y-4">
                <button onClick={() => { setActiveTab('post'); setShowJobForm(true); }} className="w-full flex items-center space-x-3 p-4 bg-gradient-to-r from-purple-400 to-pink-500 text-white rounded-2xl font-semibold hover:from-purple-500 hover:to-pink-600 shadow-lg hover:shadow-xl transition-all">
                  <Plus className="w-5 h-5" />
                  <span>Post New Job</span>
                </button>
                <button onClick={() => setActiveTab('candidates')} className="w-full flex items-center space-x-3 p-4 bg-gradient-to-r from-blue-400 to-indigo-500 text-white rounded-2xl font-semibold hover:from-blue-500 hover:to-indigo-600 shadow-lg hover:shadow-xl transition-all">
                  <Users className="w-5 h-5" />
                  <span>View Candidates</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// JOB CARD COMPONENT (enhanced)
function JobCard({ job, getMatchColor, toggleSaveJob, savedJobs, applyToJob, applications, setSelectedJob, setShowJobModal, setShowApplyModal, darkMode }) {
  const isApplied = applications.some(app => app.jobId === job._id);
  
  return (
    <div className="group bg-white dark:bg-slate-800 backdrop-blur-sm rounded-[40px] shadow-xl hover:shadow-3xl border border-white/50 dark:border-slate-700 overflow-hidden hover:-translate-y-4 transition-all duration-500 hover:border-blue-200 dark:hover:border-blue-800">
      <div className="p-10">
        {/* Match Badge */}
        <div className={`inline-flex items-center px-6 py-3 rounded-2xl text-sm font-bold text-white mb-8 shadow-2xl transform group-hover:scale-105 transition-all duration-300 ${getMatchColor(job.score)}`}>
          {job.score}% Match
        </div>

        {/* Job Title */}
        <h3 className="text-3xl font-black text-gray-900 dark:text-white mb-6 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-all duration-300 line-clamp-2">
          {job.title}
        </h3>

        {/* Company & Location */}
        <div className="flex flex-wrap gap-4 mb-8">
          <div className="flex items-center space-x-2 px-4 py-2 bg-gray-100 dark:bg-slate-900 rounded-2xl">
            <Briefcase className="w-5 h-5 text-gray-500 dark:text-gray-400" />
            <span className="font-semibold text-gray-900 dark:text-gray-200">{job.company}</span>
          </div>
          <div className="flex items-center space-x-2 px-4 py-2 bg-blue-50 dark:bg-blue-900/30 rounded-2xl">
            <MapPin className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <span className="text-blue-600 dark:text-blue-300">{job.location}</span>
          </div>
          <div className="flex items-center space-x-2 px-4 py-2 bg-purple-50 dark:bg-purple-900/30 rounded-2xl">
            <Activity className="w-5 h-5 text-purple-600 dark:text-purple-400" />
            <span className="text-purple-600 dark:text-purple-300">{job.type}</span>
          </div>
        </div>

        {/* Salary */}
        <div className="flex items-center mb-10">
          <DollarSign className="w-7 h-7 text-emerald-600 dark:text-emerald-400 mr-3" />
          <span className="text-3xl font-black text-emerald-600 dark:text-emerald-400">₹{job.salary.toLocaleString()}+</span>
          <span className="ml-2 text-lg text-gray-600 dark:text-gray-400 font-semibold">/ month</span>
        </div>

        {/* Skills */}
        <div className="flex flex-wrap gap-3 mb-12">
          {job.skills.slice(0, 3).map((skill, idx) => (
            <span key={idx} className="px-5 py-3 bg-white dark:bg-slate-900 text-gray-700 dark:text-gray-300 font-bold rounded-2xl text-lg border border-gray-200 dark:border-slate-700 hover:border-blue-500 transition-all cursor-pointer">
              {skill}
            </span>
          ))}
          {job.skills.length > 3 && (
            <span className="px-5 py-3 bg-gray-50 dark:bg-slate-700 text-gray-500 dark:text-gray-400 font-bold rounded-2xl text-lg">
              +{job.skills.length - 3}
            </span>
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-4">
          <button onClick={() => { setSelectedJob(job); setShowJobModal(true); }} className="flex-1 flex items-center justify-center space-x-2 bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-gray-200 py-4 px-6 rounded-3xl font-bold hover:bg-gray-200 transition-all duration-300">
            <Eye className="w-5 h-5" />
            <span>Details</span>
          </button>
          <button onClick={() => toggleSaveJob(job._id)} className={`p-4 rounded-3xl font-bold shadow-lg transition-all duration-300 ${savedJobs.includes(job._id) ? 'bg-amber-500 text-white hover:bg-amber-600' : 'bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200'}`}>
            {savedJobs.includes(job.id) ? <BookmarkCheck className="w-6 h-6" /> : <Bookmark className="w-6 h-6" />}
          </button>
        </div>

        {/* Apply Button */}
        <div className="mt-4 space-y-3">
          <button
            onClick={() => { setSelectedJob(job); setShowApplyModal(true); }}
            disabled={isApplied}
            className="w-full bg-gradient-to-r from-blue-600 to-purple-700 hover:from-blue-700 hover:to-purple-800 disabled:from-emerald-500 disabled:to-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed text-white py-6 px-8 rounded-3xl font-black text-xl shadow-2xl hover:shadow-3xl transform hover:-translate-y-1 transition-all duration-300 group-hover:scale-[1.02]"
          >
            {isApplied ? 'Applied ✓' : 'Apply Now ✨'}
          </button>
          <button
            onClick={() => startConversation(job.recruiterId)}
            className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white py-4 px-8 rounded-3xl font-bold text-lg shadow-xl hover:shadow-2xl transform hover:-translate-y-1 transition-all duration-300 flex items-center justify-center space-x-2"
          >
            <MessageSquare className="w-5 h-5" />
            <span>Message Recruiter</span>
          </button>
        </div>
      </div>
    </div>
  );
}

function ApplyModal({ job, onClose, onSubmit, applyForm, setApplyForm, darkMode }) {
  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center p-4 z-[75] animate-in slide-in-from-bottom-8 duration-300">
      <div className="bg-white dark:bg-slate-800 rounded-[40px] max-w-2xl w-full p-12 shadow-2xl relative border dark:border-slate-700">
        <button onClick={onClose} className="absolute top-8 right-8 p-3 bg-gray-100 dark:bg-slate-700 rounded-2xl hover:bg-gray-200 dark:hover:bg-slate-600 transition-all">
          <X className="w-6 h-6 text-gray-600 dark:text-gray-300" />
        </button>
        
        <div className="mb-10">
          <h2 className="text-3xl font-black text-gray-900 dark:text-white mb-2">Apply for {job?.title}</h2>
          <p className="text-gray-500 dark:text-gray-400">At {job?.company}</p>
        </div>

        <div className="space-y-6">
          <div>
            <label className="block text-lg font-bold text-gray-700 dark:text-gray-200 mb-4 flex items-center">
              <FileText className="w-5 h-5 mr-2 text-blue-500" />
              Cover Letter (Optional)
            </label>
            <textarea 
              value={applyForm.coverLetter}
              onChange={e => setApplyForm({...applyForm, coverLetter: e.target.value})}
              className="w-full h-48 px-6 py-5 text-lg border-2 border-gray-100 dark:border-slate-700 dark:bg-slate-900 rounded-3xl focus:border-blue-500 transition-all resize-none dark:text-white"
              placeholder="Tell the recruiter why you are a great fit..."
            ></textarea>
          </div>
          <div className="p-6 bg-blue-50 dark:bg-blue-900/20 rounded-3xl border border-blue-100 dark:border-blue-800">
            <p className="text-sm text-blue-600 dark:text-blue-400 font-semibold leading-relaxed">
              💡 Pro Tip: Customizing your cover letter for the specific requirements of this role can increase your chance of an interview by 40%.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-6 mt-10">
          <button 
            onClick={onClose}
            className="py-5 px-8 rounded-3xl font-bold text-xl text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-slate-700 transition-all"
          >
            Cancel
          </button>
          <button
            onClick={() => { onSubmit(job._id, applyForm.coverLetter); onClose(); }}
            className="bg-gradient-to-r from-blue-600 to-purple-700 text-white py-5 px-8 rounded-3xl font-black text-xl shadow-2xl hover:shadow-3xl transition-all"
          >
            Submit Application
          </button>
        </div>
      </div>
    </div>
  );
}

function InterviewTipsModal({ onClose, darkMode }) {
  const tips = [
    { title: 'System Design', tip: 'Focus on scalability, load balancing, and database sharding for senior roles.', icon: Building },
    { title: 'Behavioral', tip: 'Use the STAR method (Situation, Task, Action, Result) to answer experience questions.', icon: Users },
    { title: 'Technical', tip: 'Explain your thought process aloud while live coding. Complexity matters.', icon: FileText }
  ];

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center p-4 z-[70] animate-in zoom-in duration-300">
      <div className="bg-white dark:bg-slate-800 rounded-[40px] max-w-2xl w-full p-12 shadow-2xl relative border dark:border-slate-700">
        <button onClick={onClose} className="absolute top-8 right-8 p-3 bg-gray-100 dark:bg-slate-700 rounded-2xl hover:bg-gray-200 dark:hover:bg-slate-600 transition-all">
          <X className="w-6 h-6 text-gray-600 dark:text-gray-300" />
        </button>
        
        <div className="text-center mb-10">
          <div className="w-20 h-20 bg-gradient-to-br from-purple-500 to-pink-500 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-xl">
            <Star className="w-10 h-10 text-white fill-current" />
          </div>
          <h2 className="text-4xl font-black text-gray-900 dark:text-white mb-2">AI Interview Coach</h2>
          <p className="text-gray-500 dark:text-gray-400">Personalized tips based on your profile</p>
        </div>

        <div className="space-y-6">
          {tips.map((item, idx) => (
            <div key={idx} className="flex items-start space-x-6 p-6 bg-gray-50 dark:bg-slate-900 rounded-3xl border dark:border-slate-700">
              <div className="p-4 bg-white dark:bg-slate-800 rounded-2xl shadow-sm text-purple-600 dark:text-purple-400">
                <item.icon className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-xl font-bold dark:text-white mb-2">{item.title}</h4>
                <p className="text-gray-600 dark:text-gray-400 leading-relaxed">{item.tip}</p>
              </div>
            </div>
          ))}
        </div>

        <button 
          onClick={onClose}
          className="w-full mt-10 bg-gradient-to-r from-purple-600 to-pink-600 text-white py-5 rounded-3xl font-black text-xl shadow-2xl hover:shadow-3xl transition-all"
        >
          Got it, thanks!
        </button>
      </div>
    </div>
  );
}

export default App;
