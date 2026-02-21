import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import SocketService from '../services/socketService';
import {
  AnimatedButton,
  AnimatedCard,
  AnimatedLoader,
  NotificationBadge,
  AnimatedCounter,
  AnimatedProgressBar,
  FadeInOnScroll
} from './AnimatedComponents';
import {
  Bell, MessageSquare, Users, TrendingUp, CheckCircle,
  Clock, AlertCircle, Zap
} from 'lucide-react';

// Enhanced Dashboard with Real-time Updates
export const EnhancedDashboard = ({ 
  userRole, 
  user, 
  jobsCount = 0, 
  applicationsCount = 0,
  messagesCount = 0 
}) => {
  const [stats, setStats] = useState({
    jobsViewed: 0,
    applicationsSent: 0,
    matchPercentage: 0,
    unreadMessages: messagesCount
  });

  const [recentNotifications, setRecentNotifications] = useState([]);

  useEffect(() => {
    // Listen for real-time updates
    SocketService.on('application_updated', (data) => {
      console.log('Application updated:', data);
      setRecentNotifications(prev => [
        { id: Date.now(), message: `Application ${data.status}`, type: 'info' },
        ...prev.slice(0, 4)
      ]);
    });

    SocketService.on('user_status_change', (data) => {
      console.log('User status changed:', data);
    });

    return () => {
      SocketService.off('application_updated', () => {});
    };
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      {/* Welcome Section */}
      <FadeInOnScroll>
        <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white p-8 rounded-lg">
          <h1 className="text-4xl font-bold mb-2">Welcome, {user?.name}!</h1>
          <p className="text-blue-100">Your job portal dashboard is ready</p>
        </div>
      </FadeInOnScroll>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard
          icon={<TrendingUp className="w-6 h-6" />}
          title="Jobs Viewed"
          value={stats.jobsViewed}
          color="bg-blue-500"
        />
        <StatCard
          icon={<CheckCircle className="w-6 h-6" />}
          title="Applications"
          value={stats.applicationsSent}
          color="bg-green-500"
        />
        <StatCard
          icon={<MessageSquare className="w-6 h-6" />}
          title="Messages"
          value={stats.unreadMessages}
          color="bg-purple-500"
          badge={stats.unreadMessages > 0}
        />
        <StatCard
          icon={<Zap className="w-6 h-6" />}
          title="Match Score"
          value={`${stats.matchPercentage}%`}
          color="bg-yellow-500"
        />
      </div>

      {/* Recent Notifications */}
      <FadeInOnScroll>
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <Bell className="w-5 h-5" />
            Recent Activity
          </h2>
          <div className="space-y-3">
            <AnimatePresence>
              {recentNotifications.length > 0 ? (
                recentNotifications.map((notif) => (
                  <motion.div
                    key={notif.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg"
                  >
                    <div className="w-2 h-2 bg-blue-500 rounded-full" />
                    <span className="text-sm text-gray-700">{notif.message}</span>
                    <span className="ml-auto text-xs text-gray-500">Just now</span>
                  </motion.div>
                ))
              ) : (
                <p className="text-gray-500 text-sm">No recent activity</p>
              )}
            </AnimatePresence>
          </div>
        </div>
      </FadeInOnScroll>
    </motion.div>
  );
};

// Stat Card Component
const StatCard = ({ icon, title, value, color, badge = false }) => {
  return (
    <FadeInOnScroll>
      <motion.div
        whileHover={{ y: -5 }}
        className={`${color} text-white p-6 rounded-lg shadow-lg relative overflow-hidden`}
      >
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm opacity-90">{title}</p>
            <p className="text-3xl font-bold mt-2">
              {typeof value === 'number' ? (
                <AnimatedCounter from={0} to={value} duration={1.5} />
              ) : (
                value
              )}
            </p>
          </div>
          <div className="text-white opacity-30">{icon}</div>
        </div>
        {badge && (
          <NotificationBadge count={value} />
        )}
      </motion.div>
    </FadeInOnScroll>
  );
};

// Real-time Notifications Component
export const RealTimeNotifications = ({ notifications = [] }) => {
  return (
    <AnimatePresence>
      {notifications.map((notif) => (
        <motion.div
          key={notif.id}
          initial={{ opacity: 0, y: -20, x: 20 }}
          animate={{ opacity: 1, y: 0, x: 0 }}
          exit={{ opacity: 0, y: -20, x: 20 }}
          className={`
            fixed top-4 right-4 p-4 rounded-lg shadow-lg text-white max-w-sm
            ${notif.type === 'success' && 'bg-green-500'}
            ${notif.type === 'error' && 'bg-red-500'}
            ${notif.type === 'info' && 'bg-blue-500'}
            ${notif.type === 'warning' && 'bg-yellow-500'}
          `}
        >
          {notif.message}
        </motion.div>
      ))}
    </AnimatePresence>
  );
};

// Enhanced Job Card with Real-time Updates
export const EnhancedJobCard = ({ 
  job, 
  onApply, 
  onSave, 
  isSaved = false,
  matchPercentage = 75 
}) => {
  const [showDetails, setShowDetails] = useState(false);

  return (
    <AnimatedCard
      onClick={() => setShowDetails(!showDetails)}
      className="p-6 mb-4"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <h3 className="text-xl font-bold text-gray-900">{job.title}</h3>
          <p className="text-gray-600">{job.company}</p>
          <p className="text-sm text-gray-500">{job.location}</p>
        </div>
        <div className="text-right">
          <p className="text-2xl font-bold text-green-600">
            {job.salary?.max ? `$${job.salary.max / 1000}k` : 'Negotiable'}
          </p>
          <motion.div
            whileHover={{ scale: 1.1 }}
            className="inline-block"
          >
            <button
              onClick={(e) => {
                e.stopPropagation();
                onSave(job._id);
              }}
              className={`
                mt-2 p-2 rounded-lg transition-colors
                ${isSaved 
                  ? 'bg-yellow-200 text-yellow-800' 
                  : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
                }
              `}
            >
              ⭐
            </button>
          </motion.div>
        </div>
      </div>

      {/* Match Percentage */}
      <div className="mb-4">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium text-gray-700">Match Score</span>
          <span className="text-sm font-bold text-blue-600">{matchPercentage}%</span>
        </div>
        <AnimatedProgressBar 
          progress={matchPercentage} 
          color="blue"
          showLabel={false}
        />
      </div>

      {/* Skills Tags */}
      <div className="mb-4">
        <div className="flex flex-wrap gap-2">
          {job.skills?.slice(0, 3).map((skill, idx) => (
            <motion.span
              key={idx}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium"
            >
              {skill}
            </motion.span>
          ))}
          {job.skills?.length > 3 && (
            <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm">
              +{job.skills.length - 3} more
            </span>
          )}
        </div>
      </div>

      {/* Expandable Details */}
      <AnimatePresence>
        {showDetails && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-4 pt-4 border-t border-gray-200"
          >
            <p className="text-gray-700 mb-4">{job.description}</p>
            <div className="flex gap-3">
              <AnimatedButton
                variant="primary"
                onClick={(e) => {
                  e.stopPropagation();
                  onApply(job._id);
                }}
              >
                Apply Now
              </AnimatedButton>
              <AnimatedButton
                variant="outline"
                onClick={(e) => e.stopPropagation()}
              >
                View More
              </AnimatedButton>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </AnimatedCard>
  );
};

// Enhanced Message Component
export const EnhancedMessageList = ({ 
  messages = [], 
  onSendMessage,
  recipientName = '',
  isTyping = false 
}) => {
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <div className="flex flex-col h-full">
      {/* Message List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
        <AnimatePresence>
          {messages.map((msg, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex ${msg.senderId === localStorage.getItem('userId') ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`
                  max-w-xs px-4 py-2 rounded-lg
                  ${msg.senderId === localStorage.getItem('userId')
                    ? 'bg-blue-500 text-white rounded-br-none'
                    : 'bg-white text-gray-900 border border-gray-200 rounded-bl-none'
                  }
                `}
              >
                <p>{msg.message}</p>
                <p className="text-xs mt-1 opacity-70">
                  {new Date(msg.timestamp).toLocaleTimeString()}
                </p>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Typing Indicator */}
        {isTyping && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex items-center gap-2"
          >
            <span className="text-sm text-gray-500">{recipientName} is typing</span>
            <div className="flex gap-1">
              {[0, 1, 2].map((i) => (
                <motion.div
                  key={i}
                  animate={{ y: [-4, 4, -4] }}
                  transition={{ duration: 0.6, delay: i * 0.1, repeat: Infinity }}
                  className="w-2 h-2 bg-gray-400 rounded-full"
                />
              ))}
            </div>
          </motion.div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Message Input */}
      <div className="p-4 bg-white border-t border-gray-200">
        <form onSubmit={(e) => {
          e.preventDefault();
          const input = e.target.message;
          if (input.value.trim()) {
            onSendMessage(input.value);
            input.value = '';
          }
        }} className="flex gap-2">
          <input
            type="text"
            name="message"
            placeholder="Type a message..."
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <AnimatedButton variant="primary">Send</AnimatedButton>
        </form>
      </div>
    </div>
  );
};

// Job Filter with Real-time Updates
export const EnhancedJobFilters = ({ 
  onFilterChange, 
  filters = {},
  availableLocations = [],
  availableSkills = []
}) => {
  const [activeFilters, setActiveFilters] = useState(filters);

  const handleChange = (key, value) => {
    const updated = { ...activeFilters, [key]: value };
    setActiveFilters(updated);
    onFilterChange(updated);
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      className="bg-white p-6 rounded-lg shadow-md space-y-4"
    >
      <h3 className="text-lg font-bold text-gray-900">Filters</h3>

      {/* Location Filter */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
        <select
          value={activeFilters.location || ''}
          onChange={(e) => handleChange('location', e.target.value)}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">All Locations</option>
          {availableLocations.map(loc => (
            <option key={loc} value={loc}>{loc}</option>
          ))}
        </select>
      </div>

      {/* Job Type Filter */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Job Type</label>
        <select
          value={activeFilters.type || ''}
          onChange={(e) => handleChange('type', e.target.value)}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">All Types</option>
          <option value="Full-time">Full-time</option>
          <option value="Part-time">Part-time</option>
          <option value="Contract">Contract</option>
          <option value="Internship">Internship</option>
        </select>
      </div>

      {/* Salary Filter */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Salary Range</label>
        <input
          type="range"
          min="0"
          max="200000"
          step="10000"
          value={activeFilters.salary || 0}
          onChange={(e) => handleChange('salary', e.target.value)}
          className="w-full"
        />
        <p className="text-sm text-gray-600 mt-1">${(activeFilters.salary || 0) / 1000}k+</p>
      </div>

      {/* Clear Filters */}
      <AnimatedButton
        variant="outline"
        onClick={() => {
          setActiveFilters({});
          onFilterChange({});
        }}
      >
        Clear All Filters
      </AnimatedButton>
    </motion.div>
  );
};

export default {
  EnhancedDashboard,
  StatCard,
  RealTimeNotifications,
  EnhancedJobCard,
  EnhancedMessageList,
  EnhancedJobFilters
};
