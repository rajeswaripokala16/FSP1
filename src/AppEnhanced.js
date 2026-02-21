import React, { useState, useEffect, useRef } from 'react';
import {
  Search, Briefcase, TrendingUp, Loader2, User, LogOut, Mail, Lock, UserPlus,
  Award, MapPin, DollarSign, Star, CheckCircle, Calendar, Plus, Edit, MessageSquare,
  Bell, Filter, X, Eye, Bookmark, BookmarkCheck, Send, Building, Users, FileText,
  Sun, Moon, ChevronRight, Activity, Clock, Upload, Download, BarChart2, PieChart,
  Target, Zap, AlertCircle, Phone, Video, MapPinIcon, TrendingDown, FileCheck,
  GraduationCap, Layers, Settings, Share2, ExternalLink, Archive, RefreshCw
} from 'lucide-react';
import { authAPI, jobsAPI, applicationsAPI } from './api';

function AppEnhanced() {
  // Existing states
  const [step, setStep] = useState('auth');
  const [userRole, setUserRole] = useState(null);
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [activeTab, setActiveTab] = useState('dashboard');
  const [loading, setLoading] = useState(false);
  const [darkMode, setDarkMode] = useState(localStorage.getItem('darkMode') === 'true');

  // NEW: Enhanced states
  const [resumeFile, setResumeFile] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [showResumeManager, setShowResumeManager] = useState(false);
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [showSkillsGap, setShowSkillsGap] = useState(false);
  const [showSalaryInsights, setShowSalaryInsights] = useState(false);
  const [showJobAlerts, setShowJobAlerts] = useState(false);
  const [jobAlerts, setJobAlerts] = useState([]);
  const [salaryData, setSalaryData] = useState({});
  const [analytics, setAnalytics] = useState({});
  const fileInputRef = useRef(null);

  // Existing states
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [registerForm, setRegisterForm] = useState({ name: '', email: '', password: '' });
  const [jobs, setJobs] = useState([]);
  const [savedJobs, setSavedJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({ 
    location: '', 
    salary: '', 
    skills: '', 
    type: '',
    experienceLevel: '',
    remote: false 
  });
  const [selectedJob, setSelectedJob] = useState(null);
  const [showJobModal, setShowJobModal] = useState(false);
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [applyForm, setApplyForm] = useState({ coverLetter: '' });
  const [notifications, setNotifications] = useState([]);
  const [messages, setMessages] = useState([]);

  // Recruiter states
  const [postedJobs, setPostedJobs] = useState([]);
  const [jobForm, setJobForm] = useState({
    title: '', company: '', location: '', salary: '', description: '', 
    requirements: '', skills: [], type: 'Full-time', experienceLevel: 'Mid'
  });
  const [showJobForm, setShowJobForm] = useState(false);
  const [showInterviewScheduler, setShowInterviewScheduler] = useState(false);
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [interviewForm, setInterviewForm] = useState({
    date: '',
    time: '',
    type: 'Video',
    location: '',
    notes: ''
  });

  // Dark mode persistence
  useEffect(() => {
    localStorage.setItem('darkMode', darkMode);
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // Load user data
  useEffect(() => {
    if (token) {
      loadUserData();
      fetchNotifications();
      fetchAnalytics();
    }
  }, [token]);

  // NEW: Fetch notifications periodically
  useEffect(() => {
    if (token) {
      const interval = setInterval(() => {
        fetchNotifications();
      }, 30000); // Every 30 seconds
      return () => clearInterval(interval);
    }
  }, [token]);

  const loadUserData = async () => {
    try {
      const profileRes = await authAPI.getProfile();
      setUser(profileRes.data);
      setUserRole(profileRes.data.role);
      setStep('dashboard');

      const jobsRes = await jobsAPI.getAllJobs();
      setJobs(jobsRes.data.jobs || jobsRes.data);

      const appsRes = await applicationsAPI.getUserApplications(profileRes.data._id);
      setApplications(appsRes.data);

      if (profileRes.data.role === 'recruiter') {
        const postedRes = await jobsAPI.getUserJobs(profileRes.data._id);
        setPostedJobs(postedRes.data);
      }
    } catch (err) {
      console.error('Error loading user data:', err);
      if (err.response?.status === 401) {
        localStorage.removeItem('token');
        setToken(null);
        setStep('auth');
      }
    }
  };

  // NEW: Fetch real notifications from API
  const fetchNotifications = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/notifications', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      setNotifications(data.notifications || []);
    } catch (err) {
      console.error('Error fetching notifications:', err);
    }
  };

  // NEW: Fetch analytics data
  const fetchAnalytics = async () => {
    try {
      const res = await applicationsAPI.getStats();
      setAnalytics(res.data);
    } catch (err) {
      console.error('Error fetching analytics:', err);
    }
  };

  // NEW: Resume upload handler
  const handleResumeUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      alert('File size must be less than 5MB');
      return;
    }

    if (!['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'].includes(file.type)) {
      alert('Only PDF and DOC/DOCX files are allowed');
      return;
    }

    const formData = new FormData();
    formData.append('resume', file);

    try {
      setLoading(true);
      setUploadProgress(0);
      
      const xhr = new XMLHttpRequest();
      xhr.upload.addEventListener('progress', (e) => {
        if (e.lengthComputable) {
          const percent = (e.loaded / e.total) * 100;
          setUploadProgress(Math.round(percent));
        }
      });

      xhr.addEventListener('load', () => {
        if (xhr.status === 200) {
          const data = JSON.parse(xhr.responseText);
          setUser({ ...user, resumeUrl: data.resumeUrl });
          setResumeFile(file);
          alert('Resume uploaded successfully!');
          setShowResumeManager(false);
        } else {
          alert('Failed to upload resume');
        }
        setLoading(false);
        setUploadProgress(0);
      });

      xhr.open('POST', 'http://localhost:5000/api/upload/resume');
      xhr.setRequestHeader('Authorization', `Bearer ${token}`);
      xhr.send(formData);
    } catch (err) {
      console.error('Upload error:', err);
      alert('Failed to upload resume');
      setLoading(false);
      setUploadProgress(0);
    }
  };

  // NEW: Schedule interview
  const scheduleInterview = async (applicationId) => {
    try {
      await applicationsAPI.updateApplication(applicationId, {
        status: 'Interview Scheduled',
        interview: interviewForm
      });
      
      setApplications(applications.map(app =>
        app._id === applicationId 
          ? { ...app, status: 'Interview Scheduled', interview: interviewForm }
          : app
      ));
      
      setNotifications([...notifications, {
        id: Date.now(),
        message: 'Interview scheduled successfully',
        type: 'success'
      }]);
      
      setShowInterviewScheduler(false);
      setInterviewForm({ date: '', time: '', type: 'Video', location: '', notes: '' });
    } catch (err) {
      console.error('Schedule error:', err);
      alert('Failed to schedule interview');
    }
  };

  // NEW: Export applications as CSV
  const exportApplications = () => {
    const headers = ['Job Title', 'Company', 'Status', 'Applied Date', 'Salary'];
    const rows = applications.map(app => {
      const job = jobs.find(j => j._id === app.jobId);
      return [
        job?.title || 'N/A',
        job?.company || 'N/A',
        app.status,
        new Date(app.appliedAt || app.date).toLocaleDateString(),
        job?.salary || 'N/A'
      ];
    });

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `applications_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  // NEW: Calculate skills gap
  const calculateSkillsGap = () => {
    const userSkills = user?.skills || [];
    const allJobSkills = jobs.flatMap(job => job.skills || []);
    const skillFrequency = {};
    
    allJobSkills.forEach(skill => {
      skillFrequency[skill] = (skillFrequency[skill] || 0) + 1;
    });

    const missingSkills = Object.entries(skillFrequency)
      .filter(([skill]) => !userSkills.some(us => us.toLowerCase() === skill.toLowerCase()))
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10);

    return missingSkills;
  };

  // NEW: Get salary insights
  const getSalaryInsights = () => {
    const salaries = jobs.map(j => j.salary?.min || j.salary || 0).filter(s => s > 0);
    if (salaries.length === 0) return null;

    return {
      average: Math.round(salaries.reduce((a, b) => a + b, 0) / salaries.length),
      min: Math.min(...salaries),
      max: Math.max(...salaries),
      median: salaries.sort((a, b) => a - b)[Math.floor(salaries.length / 2)]
    };
  };

  // Auth handlers
  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await authAPI.login(loginForm);
      localStorage.setItem('token', res.data.token);
      setToken(res.data.token);
      setUser(res.data.user);
      setUserRole(res.data.user.role);
      setStep('dashboard');
    } catch (err) {
      console.error('Login error:', err);
      alert(err.response?.data?.message || 'Login failed');
    }
    setLoading(false);
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await authAPI.register(registerForm);
      alert(res.data.message);
      // Switch to login
    } catch (err) {
      console.error('Register error:', err);
      alert(err.response?.data?.message || 'Registration failed');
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

  const toggleSaveJob = async (jobId) => {
    try {
      if (savedJobs.includes(jobId)) {
        await fetch(`http://localhost:5000/api/saved-jobs/${jobId}`, {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${token}` }
        });
        setSavedJobs(savedJobs.filter(id => id !== jobId));
      } else {
        await fetch('http://localhost:5000/api/saved-jobs', {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}` 
          },
          body: JSON.stringify({ jobId })
        });
        setSavedJobs([...savedJobs, jobId]);
      }
    } catch (err) {
      console.error('Save job error:', err);
    }
  };

  const applyToJob = async (jobId, coverLetter = '') => {
    try {
      const res = await applicationsAPI.applyForJob({ 
        jobId, 
        coverLetter,
        resumeUrl: user.resumeUrl
      });
      setApplications([...applications, res.data]);
      setNotifications([...notifications, { 
        id: Date.now(), 
        message: `Applied for ${jobs.find(j => j._id === jobId)?.title}`, 
        type: 'success' 
      }]);
      fetchNotifications(); // Refresh notifications
    } catch (err) {
      console.error('Apply error:', err);
      alert(err.response?.data?.message || 'Failed to apply for job');
    }
  };

  const filteredJobs = jobs.filter(job => {
    const matchesSearch = job.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         job.company?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         job.skills?.some(skill => skill.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesLocation = !filters.location || job.location?.toLowerCase().includes(filters.location.toLowerCase());
    const matchesSalary = !filters.salary || (job.salary?.min || job.salary) >= parseInt(filters.salary);
    const matchesSkills = !filters.skills || job.skills?.some(skill => skill.toLowerCase().includes(filters.skills.toLowerCase()));
    const matchesType = !filters.type || job.type === filters.type;
    const matchesLevel = !filters.experienceLevel || job.experienceLevel === filters.experienceLevel;
    const matchesRemote = !filters.remote || job.isRemote === true;
    return matchesSearch && matchesLocation && matchesSalary && matchesSkills && matchesType && matchesLevel && matchesRemote;
  });

  // Render logic
  if (step === 'auth') {
    return (
      <EnhancedAuthScreen
        loginForm={loginForm}
        setLoginForm={setLoginForm}
        registerForm={registerForm}
        setRegisterForm={setRegisterForm}
        handleLogin={handleLogin}
        handleRegister={handleRegister}
        loading={loading}
        darkMode={darkMode}
        setDarkMode={setDarkMode}
      />
    );
  }

  if (userRole === 'seeker') {
    return (
      <EnhancedJobSeekerDashboard
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        jobs={filteredJobs}
        savedJobs={savedJobs}
        applications={applications}
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        filters={filters}
        setFilters={setFilters}
        user={user}
        logout={logout}
        getMatchColor={getMatchColor}
        toggleSaveJob={toggleSaveJob}
        applyToJob={applyToJob}
        selectedJob={selectedJob}
        setSelectedJob={setSelectedJob}
        showJobModal={showJobModal}
        setShowJobModal={setShowJobModal}
        showApplyModal={showApplyModal}
        setShowApplyModal={setShowApplyModal}
        applyForm={applyForm}
        setApplyForm={setApplyForm}
        notifications={notifications}
        setNotifications={setNotifications}
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        // NEW PROPS
        resumeFile={resumeFile}
        handleResumeUpload={handleResumeUpload}
        showResumeManager={showResumeManager}
        setShowResumeManager={setShowResumeManager}
        uploadProgress={uploadProgress}
        fileInputRef={fileInputRef}
        showAnalytics={showAnalytics}
        setShowAnalytics={setShowAnalytics}
        analytics={analytics}
        showSkillsGap={showSkillsGap}
        setShowSkillsGap={setShowSkillsGap}
        calculateSkillsGap={calculateSkillsGap}
        showSalaryInsights={showSalaryInsights}
        setShowSalaryInsights={setShowSalaryInsights}
        getSalaryInsights={getSalaryInsights}
        exportApplications={exportApplications}
        fetchNotifications={fetchNotifications}
      />
    );
  }

  return (
    <EnhancedRecruiterDashboard
      activeTab={activeTab}
      setActiveTab={setActiveTab}
      postedJobs={postedJobs}
      applications={applications}
      user={user}
      logout={logout}
      notifications={notifications}
      darkMode={darkMode}
      setDarkMode={setDarkMode}
      showInterviewScheduler={showInterviewScheduler}
      setShowInterviewScheduler={setShowInterviewScheduler}
      selectedApplication={selectedApplication}
      setSelectedApplication={setSelectedApplication}
      interviewForm={interviewForm}
      setInterviewForm={setInterviewForm}
      scheduleInterview={scheduleInterview}
      showAnalytics={showAnalytics}
      setShowAnalytics={setShowAnalytics}
      analytics={analytics}
    />
  );
}

// Component implementations will follow...
export default AppEnhanced;