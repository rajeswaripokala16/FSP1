import io from 'socket.io-client';

const SOCKET_URL = process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000';

let socket = null;
const eventListeners = {};

export const SocketService = {
  // Initialize socket connection
  connect: (userId) => {
    if (socket && socket.connected) {
      console.log('Socket already connected');
      return socket;
    }
    
    socket = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      reconnectionAttempts: 5,
      query: { userId }
    });
    
    socket.on('connect', () => {
      console.log('✅ Socket connected:', socket.id);
      if (userId) {
        socket.emit('user_online', userId);
      }
    });
    
    socket.on('disconnect', () => {
      console.log('❌ Socket disconnected');
    });
    
    socket.on('error', (error) => {
      console.error('Socket error:', error);
    });
    
    return socket;
  },
  
  // Disconnect socket
  disconnect: () => {
    if (socket) {
      socket.disconnect();
      socket = null;
      console.log('Socket disconnected');
    }
  },
  
  // Listen to events
  on: (event, callback) => {
    if (!socket) {
      console.warn('Socket not connected');
      return;
    }
    
    if (!eventListeners[event]) {
      eventListeners[event] = [];
    }
    eventListeners[event].push(callback);
    
    socket.on(event, callback);
  },
  
  // Remove event listener
  off: (event, callback) => {
    if (!socket) return;
    socket.off(event, callback);
    
    if (eventListeners[event]) {
      eventListeners[event] = eventListeners[event].filter(cb => cb !== callback);
    }
  },
  
  // Emit events
  emit: (event, data) => {
    if (!socket) {
      console.warn('Socket not connected');
      return;
    }
    socket.emit(event, data);
  },
  
  // Real-time message sending
  sendMessage: (recipientId, message) => {
    const data = {
      recipientId,
      message,
      timestamp: new Date(),
      senderId: localStorage.getItem('userId')
    };
    if (socket) {
      socket.emit('send_message', data);
    }
  },
  
  // Application status change
  notifyApplicationStatusChange: (applicationId, status, userId) => {
    if (socket) {
      socket.emit('application_status_change', { applicationId, status, userId, timestamp: new Date() });
    }
  },
  
  // New job posted
  notifyNewJob: (jobData) => {
    if (socket) {
      socket.emit('new_job_posted', { ...jobData, timestamp: new Date() });
    }
  },
  
  // Typing indicator
  sendTypingIndicator: (recipientId) => {
    if (socket) {
      socket.emit('typing', { recipientId, userId: localStorage.getItem('userId') });
    }
  },
  
  // New application notification
  notifyNewApplication: (jobId, applicantData) => {
    if (socket) {
      socket.emit('new_application', { jobId, applicant: applicantData, timestamp: new Date() });
    }
  },
  
  // Send connection request
  sendConnectionRequest: (recipientId, senderData) => {
    if (socket) {
      socket.emit('send_connection_request', {
        recipientId,
        sender: senderData,
        timestamp: new Date()
      });
    }
  },
  
  // Get socket status
  isConnected: () => {
    return socket && socket.connected;
  },
  
  // Get socket instance
  getSocket: () => socket
};

export default SocketService;
