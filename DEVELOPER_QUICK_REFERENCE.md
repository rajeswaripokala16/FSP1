# 🚀 JOB PORTAL - DEVELOPER QUICK REFERENCE

## 📌 ONE-TIME SETUP

```bash
# Clone repo (if needed)
git clone <repo-url>
cd react66

# Install everything
npm install
cd backend && npm install && cd ..

# Configure backend
cd backend
copy .env.example .env
# Edit .env with your settings

# Test database
npm run test-connection

# Seed sample data (optional)
npm run seed
cd ..
```

## 🎯 START DEVELOPMENT

```bash
# Option 1: Run everything at once (RECOMMENDED)
npm run dev

# Option 2: Run separately
# Terminal 1:
cd backend && npm run dev

# Terminal 2:
npm start
```

## 🌐 ACCESS POINTS

| Service | URL | Purpose |
|---------|-----|---------|
| Frontend | http://localhost:3000 | React app |
| Backend API | http://localhost:5000 | API endpoints |
| Health Check | http://localhost:5000/health | Server status |
| Socket.io | ws://localhost:5000 | Real-time connection |

## 🔐 TEST ACCOUNTS

```
Recruiter:
  Email: recruiter@example.com
  Password: password123

Job Seeker:
  Email: seeker@example.com
  Password: password123
```

## 📁 KEY FILES TO EDIT

```
Frontend (React):
  src/App.js                    - Main app component
  src/components/               - UI components
  src/api.js                    - API calls
  src/services/socketService.js - Real-time events

Backend (Node):
  backend/index.js              - Server & WebSocket setup
  backend/routes/               - API endpoints
  backend/models/               - Database schemas
  backend/middleware/           - Auth, validation
```

## 🎨 ADD NEW FEATURES

### Example: Add Real-Time Event

1. **Backend** - `backend/index.js`:
```javascript
socket.on('event_name', (data) => {
  io.emit('response_event', data);
});
```

2. **Frontend** - `src/services/socketService.js`:
```javascript
socket.on('response_event', (data) => {
  // Handle event
});
```

3. **Use in Component**:
```javascript
import SocketService from '../services/socketService';

// Listen
SocketService.on('response_event', (data) => {
  console.log('Event received:', data);
});

// Send
SocketService.emit('event_name', { data });
```

## 🎬 ADD ANIMATIONS

```javascript
import { motion } from 'framer-motion';
import { AnimatedButton, FadeInOnScroll } from './components/AnimatedComponents';

// Simple animation
<motion.div animate={{ opacity: 1 }} initial={{ opacity: 0 }}>
  Content
</motion.div>

// Pre-built components
<AnimatedButton variant="primary">Click Me</AnimatedButton>
<FadeInOnScroll>
  <YourComponent />
</FadeInOnScroll>
```

## 🔌 COMMON API CALLS

```javascript
import { authAPI, jobsAPI, applicationsAPI, messagesAPI } from './api';

// Auth
await authAPI.login({ email, password });
await authAPI.register({ name, email, password });
await authAPI.getProfile();
await authAPI.updateProfile(data);

// Jobs
await jobsAPI.getAllJobs({ search, location, type });
await jobsAPI.getJob(id);
await jobsAPI.createJob(jobData);
await jobsAPI.getUserJobs(userId);

// Applications
await applicationsAPI.applyForJob(data);
await applicationsAPI.getUserApplications(userId);
await applicationsAPI.updateApplicationStatus(id, status);

// Messages
await messagesAPI.getConversations();
await messagesAPI.sendMessage(data);
await messagesAPI.getConversation(userId);
```

## 🧪 TEST FEATURE CHECKLIST

### Job Seeker Features
- [ ] Register/Login
- [ ] Update profile with skills
- [ ] Browse jobs
- [ ] Filter jobs by location, salary, type
- [ ] View match percentage
- [ ] Apply for job
- [ ] Save job as favorite
- [ ] View applications
- [ ] Message recruiter
- [ ] See online status
- [ ] Receive notifications
- [ ] Upload resume

### Recruiter Features
- [ ] Register/Login as recruiter
- [ ] Post job listing
- [ ] View applications for job
- [ ] Accept/Reject applications
- [ ] Message candidates
- [ ] View candidate profiles
- [ ] Track job analytics
- [ ] Bulk manage applications
- [ ] Search candidates
- [ ] Schedule interviews

## 🐛 DEBUGGING TIPS

### Check Logs
```bash
# Backend logs (shows requests, database queries)
# Terminal where backend is running - look for 📨 symbols

# Frontend logs (shows errors, state changes)
# Browser console - F12 or Right-click > Inspect
```

### Common Issues

**Backend won't start:**
```bash
# Check port 5000 is free
netstat -ano | findstr :5000
# Kill process if needed
taskkill /PID <PID> /F
```

**Socket.io not working:**
- Check backend is running
- Verify no proxy issues
- Check CORS settings
- Try hard refresh (Ctrl+Shift+R)

**API calls failing:**
- Check backend `/health` endpoint
- Verify request URL in browser DevTools
- Check API response in Network tab
- Ensure token is in localStorage

## 📊 DATABASE

### View Data (MongoDB Compass)
```
Connection: mongodb://localhost:27017
Database: jobmatch
Collections:
  - users
  - jobs
  - applications
  - messages
  - resumes
  - notifications
```

### Reset Database
```bash
cd backend
npm run seed     # Add sample data
```

## 🚀 DEPLOYMENT CHECKLIST

- [ ] Set `NODE_ENV=production`
- [ ] Use secure MongoDB URI
- [ ] Generate new JWT_SECRET
- [ ] Build frontend: `npm run build`
- [ ] Test build: `npm run serve`
- [ ] Enable HTTPS/SSL
- [ ] Configure CORS for prod domain
- [ ] Set rate limiting limits
- [ ] Enable email notifications
- [ ] Test all features on production

## 📱 RESPONSIVE DESIGN

Test sizes:
- Mobile: 375px (iPhone SE)
- Tablet: 768px (iPad)
- Desktop: 1024px+
- Large: 1920px+

Use browser DevTools device toolbar to test.

## 🎯 PERFORMANCE MONITORING

```javascript
// In browser console
// Check bundle size
console.log(performance.getEntriesByType('navigation'));

// Check API response times
// Use Network tab in DevTools

// Monitor real-time events
// Check Socket.io connection in Network tab
```

## 🔍 SEARCHING CODEBASE

```bash
# Find where function is used
grep -r "functionName" src/

# Find all API calls
grep -r "API\." src/

# Find Socket events
grep -r "socket.on\|socket.emit" .
```

## 💾 GIT WORKFLOW

```bash
# Save your work
git add .
git commit -m "Feature: Add new feature"
git push

# Get latest changes
git pull

# See what changed
git status
git diff
```

## 📈 ANALYTICS USAGE

```javascript
// Track user actions (in components)
const handleUserAction = (action) => {
  // Send to analytics
  console.log('User action:', action);
};
```

## 🎓 LEARN MORE

- [Complete Implementation Guide](./COMPLETE_IMPLEMENTATION_GUIDE.md)
- [Framer Motion Docs](https://www.framer.com/motion/)
- [Socket.io Docs](https://socket.io/docs/)
- [React Hooks](https://react.dev/reference/react)
- [Express.js Guide](https://expressjs.com/)
- [MongoDB Docs](https://docs.mongodb.com/)

## ✨ USEFUL NPM COMMANDS

```bash
# Frontend
npm start              # Start dev server
npm run build         # Build for production
npm run test          # Run tests
npm run eject         # Eject from create-react-app (not reversible)

# Backend
npm run dev           # Start with nodemon
npm start             # Start production
npm run seed          # Seed database
npm run test-connection  # Test DB connection

# Root
npm run dev           # Run both frontend + backend
npm run backend       # Run only backend
npm run seed          # Run backend seed
```

---

## 🎉 READY TO START?

1. Run: `npm run dev`
2. Open: http://localhost:3000
3. Login with test account
4. Start building!

**Remember**: Check the [Complete Implementation Guide](./COMPLETE_IMPLEMENTATION_GUIDE.md) for detailed info! 📚
