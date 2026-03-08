import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000, // 10 second timeout
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

// Handle response errors consistently
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Unauthorized - clear token and redirect to login
      localStorage.removeItem('token');
      window.location.href = '/';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  getProfile: () => api.get('/auth/profile'),
  updateProfile: (data) => api.put('/auth/profile', data),
  verifyEmail: (token) => api.get(`/auth/verify-email?token=${token}`),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  resetPassword: (token, newPassword) => api.post('/auth/reset-password', { token, newPassword }),
};

// Jobs API
export const jobsAPI = {
  getAllJobs: (params = {}) => api.get('/jobs', { params }),
  getJob: (id) => api.get(`/jobs/${id}`),
  createJob: (jobData) => api.post('/jobs', jobData),
  updateJob: (id, jobData) => api.put(`/jobs/${id}`, jobData),
  deleteJob: (id) => api.delete(`/jobs/${id}`),
  getUserJobs: (userId) => api.get(`/jobs/user/${userId}`),
};

// Applications API
export const applicationsAPI = {
  getUserApplications: (userId) => api.get(`/applications/user/${userId}`),
  getJobApplications: (jobId) => api.get(`/applications/job/${jobId}`),
  applyForJob: (applicationData) => api.post('/applications', applicationData),
  updateApplication: (id, data) => api.put(`/applications/${id}`, data),
  withdrawApplication: (id) => api.delete(`/applications/${id}`),
  updateApplicationStatus: (id, status, notes) => api.put(`/applications/${id}`, { status, recruiterNotes: notes, note: notes }),
  getApplicationAnalytics: (userId) => api.get(`/applications/analytics/${userId}`),
  bulkUpdateApplications: (applicationIds, status, note) => api.put('/applications/bulk/update-status', { applicationIds, status, note }),
};

// Messages API
export const messagesAPI = {
  getConversations: () => api.get('/messages/conversations'),
  getConversation: (userId, applicationId = null) => {
    const params = applicationId ? `?applicationId=${applicationId}` : '';
    return api.get(`/messages/conversation/${userId}${params}`);
  },
  getApplicationMessages: (applicationId) => api.get(`/messages/application/${applicationId}`),
  sendMessage: (data) => api.post('/messages', data),
  retryMessage: (messageId) => api.post(`/messages/retry/${messageId}`),
  retryAllFailed: () => api.post('/messages/retry-all'),
  markAsRead: (conversationId, applicationId = null) => {
    const params = applicationId ? `?applicationId=${applicationId}` : '';
    return api.put(`/messages/read/${conversationId}${params}`);
  },
  deleteMessage: (id) => api.delete(`/messages/${id}`),
  getMessageStatus: (messageId) => api.get(`/messages/status/${messageId}`),
};

// Users API
export const usersAPI = {
  getAllUsers: () => api.get('/users'),
  getUser: (id) => api.get(`/users/${id}`),
};

// Resumes API
export const resumesAPI = {
  getUserResumes: () => api.get('/resumes'),
  getResume: (id) => api.get(`/resumes/${id}`),
  uploadResume: (formData, onUploadProgress) => api.post('/resumes/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress
  }),
  createFromBuilder: (builderData) => api.post('/resumes/builder', builderData),
  updateResume: (id, data) => api.put(`/resumes/${id}`, data),
  deleteResume: (id) => api.delete(`/resumes/${id}`),
  setPrimaryResume: (id) => api.put(`/resumes/${id}`, { isPrimary: true }),
  downloadResume: (id) => api.get(`/resumes/${id}/download`, { responseType: 'blob' }),
  getTemplates: () => api.get('/resumes/templates/list')
};

export default api;