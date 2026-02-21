# Complete Setup Guide - Job Portal Full Stack Application

## 🎯 What You're Building

A professional job portal with:
- **Job Seekers**: Browse jobs, apply, track applications, save favorites, messaging
- **Recruiters**: Post jobs, manage applications, interview scheduling, analytics
- **Real-time**: Notifications, messaging system
- **Full Auth**: Email verification, password reset, JWT tokens
- **File Uploads**: Resume upload and management

---

## 📋 Prerequisites

### Required Software

1. **Node.js** (v18 or higher)
   - Download: https://nodejs.org/
   - Verify: `node --version`

2. **MongoDB** (v6 or higher)
   - Download: https://www.mongodb.com/try/download/community
   - **Windows**: Installs as a service, starts automatically
   - **Mac**: `brew install mongodb-community`
   - **Linux**: Follow official guide
   - Verify: `mongod --version`

3. **Git** (Optional)
   - Download: https://git-scm.com/

4. **Gmail Account** (for email features)
   - You'll need to generate an app password

---

## 🚀 Step-by-Step Setup

### Step 1: Install MongoDB and Verify

**Windows:**
```powershell
# Check if MongoDB service is running
Get-Service MongoDB

# If not running, start it
Start-Service MongoDB
```

**Mac:**
```bash
# Start MongoDB
brew services start mongodb-community

# Verify it's running
brew services list
```

**Verify Connection:**
```bash
# Try connecting to MongoDB
mongosh
# You should see: "test>" prompt
# Type: exit
```

### Step 2: Backend Configuration

```bash
# Navigate to backend folder
cd backend

# Create .env file from example
copy .env.example .env     # Windows
# cp .env.example .env     # Mac/Linux
```

**Edit backend/.env file:**

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# MongoDB Configuration
MONGODB_URI=mongodb://localhost:27017/jobmatch

# JWT Configuration (IMPORTANT: Change this!)
JWT_SECRET=your-super-secret-jwt-key-change-this-now-12345
JWT_EXPIRE=7d

# Email Configuration (Gmail)
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=xxxx xxxx xxxx xxxx

# Frontend URL
FRONTEND_URL=http://localhost:3000

# File Upload Configuration
MAX_FILE_SIZE=5242880

# Rate Limiting
RATE_LIMIT_WINDOW=15
RATE_LIMIT_MAX_REQUESTS=100
```

**How to Get Gmail App Password:**

1. Go to https://myaccount.google.com/
2. Click "Security" in left sidebar
3. Under "Signing in to Google", click "2-Step Verification"
4. Enable it if not already enabled
5. Go back to Security, scroll down to "App passwords"
6. Select "Mail" and "Other (Custom name)"
7. Name it "Job Portal"
8. Copy the 16-character password (e.g., `abcd efgh ijkl mnop`)
9. Paste in .env as: `EMAIL_PASS=abcdefghijklmnop` (no spaces!)

### Step 3: Install Dependencies

```bash
# Install backend dependencies
cd backend
npm install

# Go back to root and install frontend dependencies
cd ..
npm install
```

**Expected Output:**
```
✓ Installed express, mongoose, bcryptjs, jsonwebtoken...
✓ No vulnerabilities found
```

### Step 4: Test MongoDB Connection

```bash
cd backend
npm run test-connection
```

**Expected Output:**
```
🔄 Testing MongoDB connection...
✅ MongoDB connected successfully!
📊 Available collections: 
📈 Database Stats:
   Users: 0
   Jobs: 0
   Applications: 0
💡 Tip: Run "npm run seed" to populate with test data
```

If you see errors:
- Ensure MongoDB is running (check Step 1)
- Verify MONGODB_URI in .env
- Try restarting MongoDB service

### Step 5: Seed Database with Test Data

```bash
# Still in backend folder
npm run seed
```

**Expected Output:**
```
✅ Connected to MongoDB
🗑️  Cleared existing data
👥 Created 2 users
💼 Created 3 jobs
📝 Created sample application
✅ Database seeded successfully!

📧 Test Credentials:
Recruiter: recruiter@example.com / password123
Seeker: seeker@example.com / password123
```

**What was created:**
- 2 users (1 recruiter, 1 job seeker)
- 3 sample jobs
- 1 sample application
- Test credentials you can use immediately

### Step 6: Start the Backend Server

```bash
# In backend folder
npm run dev
```

**Expected Output:**
```
[nodemon] starting `node index.js`
✅ MongoDB connected successfully
🚀 Server running on port 5000
📝 Environment: development
🌐 API available at: http://localhost:5000/api
```

**Keep this terminal open!** The server must keep running.

### Step 7: Verify Backend is Working

Open a new terminal and test:

```bash
# Test health endpoint
curl http://localhost:5000/health
```

**Expected Response:**
```json
{
  "status": "OK",
  "timestamp": "2026-01-04T...",
  "uptime": 5.123,
  "environment": "development"
}
```

Or open in browser: http://localhost:5000/health

### Step 8: Start the Frontend

**Open a NEW terminal** (keep backend running):

```bash
# From project root
npm start
```

**Expected Output:**
```
Compiled successfully!
webpack compiled successfully

You can now view react66 in the browser.
  Local: http://localhost:3000
```

**Browser should automatically open to http://localhost:3000**

---

## ✅ Verification Checklist

### Backend Verification

- [ ] MongoDB is running
- [ ] Backend starts without errors
- [ ] Health check returns OK: http://localhost:5000/health
- [ ] Test login works (see below)

**Test Login via Browser Console:**

Open http://localhost:5000 and press F12 (Developer Console), then paste:

```javascript
fetch('http://localhost:5000/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'seeker@example.com',
    password: 'password123'
  })
})
.then(r => r.json())
.then(data => console.log(data));
```

You should see a response with `token` and `user` object.

### Frontend Verification

- [ ] Frontend loads at http://localhost:3000
- [ ] You see the login/register page
- [ ] No console errors (press F12 to check)

---

## 🧪 Testing the Application

### 1. Test Login

1. Go to http://localhost:3000
2. Login with: `seeker@example.com` / `password123`
3. You should see the job seeker dashboard

### 2. Test Job Search

- Browse available jobs
- Use search filters
- Click on a job to see details

### 3. Test Apply for Job

- Click "Apply" on any job
- Fill in cover letter
- Submit application
- Check "My Applications" tab

### 4. Test as Recruiter

1. Logout
2. Login with: `recruiter@example.com` / `password123`
3. You should see recruiter dashboard
4. Try posting a new job
5. View applications for your jobs

### 5. Test Messaging

- Click on Messages
- Send a message to another user
- Check conversation thread

### 6. Test Notifications

- Bell icon shows notifications
- Apply for jobs to generate notifications
- Mark as read/unread

---

## 🎨 Features Overview

### Job Seeker Features

| Feature | Status | How to Test |
|---------|--------|-------------|
| Browse Jobs | ✅ | Dashboard → Browse Jobs |
| Search & Filter | ✅ | Use search bar and filters |
| Apply for Jobs | ✅ | Click Apply button |
| Track Applications | ✅ | My Applications tab |
| Save Jobs | ✅ | Click bookmark icon |
| Upload Resume | ✅ | Profile → Upload Resume |
| Messaging | ✅ | Messages tab |
| Notifications | ✅ | Bell icon |
| Job Recommendations | ✅ | Based on skills in profile |

### Recruiter Features

| Feature | Status | How to Test |
|---------|--------|-------------|
| Post Jobs | ✅ | Dashboard → Post Job |
| View Applications | ✅ | Jobs → View Applications |
| Update Status | ✅ | Applications → Change Status |
| Schedule Interviews | ✅ | Application → Schedule Interview |
| Message Candidates | ✅ | Messages tab |
| View Analytics | ✅ | Dashboard statistics |
| Bulk Actions | ✅ | Select multiple → Actions |

---

## 🔧 Troubleshooting Common Issues

### Issue 1: "Cannot connect to MongoDB"

**Solution:**
```bash
# Windows
net start MongoDB

# Mac
brew services start mongodb-community

# Linux
sudo systemctl start mongod
```

### Issue 2: "Port 5000 already in use"

**Solution:**
```bash
# Find process using port 5000
# Windows:
netstat -ano | findstr :5000

# Mac/Linux:
lsof -i :5000

# Kill the process or change port in backend/.env
PORT=5001
```

Then update `src/api.js`:
```javascript
const API_BASE_URL = 'http://localhost:5001/api';
```

### Issue 3: "Email verification not working"

**Temporary Solution:**
- You can skip email verification for testing
- Edit `backend/routes/auth.js` line 55:
```javascript
// Comment out this check for testing
// if (!user.emailVerified) {
//   return res.status(400).json({ message: 'Please verify your email' });
// }
```

**Permanent Solution:**
- Verify EMAIL_USER and EMAIL_PASS in .env
- Check Gmail App Password setup
- Test with: https://nodemailer.com/smtp/testing/

### Issue 4: "JWT Token Invalid"

**Solution:**
```bash
# Clear browser localStorage
# Open browser console (F12) and run:
localStorage.clear();

# Or just logout and login again
```

### Issue 5: Frontend API calls failing

**Solution:**
1. Check backend is running (http://localhost:5000/health)
2. Verify CORS settings in backend/index.js
3. Check browser console for errors
4. Ensure API_BASE_URL in src/api.js matches backend port

---

## 📊 Database Inspection

### Using MongoDB Compass (Recommended)

1. Download: https://www.mongodb.com/products/compass
2. Install and open
3. Connect to: `mongodb://localhost:27017`
4. Navigate to `jobmatch` database
5. Browse collections: users, jobs, applications, etc.

### Using Command Line

```bash
mongosh

use jobmatch

# View all users
db.users.find().pretty()

# View all jobs
db.jobs.find().pretty()

# View all applications
db.applications.find().pretty()

# Count documents
db.users.countDocuments()
db.jobs.countDocuments()

# Clear specific collection
db.applications.deleteMany({})

# Exit
exit
```

---

## 🚀 Running Both Servers Together

Instead of running backend and frontend separately:

```bash
# From project root
npm run dev
```

This starts both servers automatically!

---

## 📝 Test Accounts

After running `npm run seed`:

| Email | Password | Role | Use For |
|-------|----------|------|---------|
| recruiter@example.com | password123 | Recruiter | Post jobs, manage applications |
| seeker@example.com | password123 | Job Seeker | Browse jobs, apply, track status |

---

## 🎯 Next Steps

1. ✅ **Customize** - Update company names, job titles
2. ✅ **Brand** - Change colors, logo, favicon
3. ✅ **Enhance** - Add more features based on needs
4. ✅ **Deploy** - Use Heroku, Vercel, AWS, etc.

---

## 📚 Additional Resources

- **Backend API Docs**: `backend/README.md`
- **API Testing File**: `backend/test-api.http`
- **Architecture Guide**: `ARCHITECTURE.md`
- **Quick Start**: `QUICK_START.md`

---

## 🆘 Getting Help

If you encounter issues:

1. Check the troubleshooting section above
2. Verify all prerequisites are met
3. Review error messages in console
4. Check MongoDB and both servers are running
5. Try restarting everything

**Quick Reset:**
```bash
# Stop all servers (Ctrl+C in all terminals)
# Clear database
mongosh jobmatch --eval "db.dropDatabase()"
# Re-seed
cd backend && npm run seed
# Restart servers
npm run dev (in one terminal)
cd .. && npm start (in another terminal)
```

---

## ✨ Success Indicators

You know everything is working when:

- ✅ Both servers start without errors
- ✅ You can login with test accounts
- ✅ Jobs appear on dashboard
- ✅ Applications can be submitted
- ✅ Notifications appear
- ✅ Messages can be sent
- ✅ Profile can be updated
- ✅ No console errors

**Congratulations! Your job portal is fully operational! 🎉**