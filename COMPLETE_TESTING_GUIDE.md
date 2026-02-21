# Job Portal - Complete Setup & Testing Guide

## System Requirements

- Node.js v14+ and npm/yarn
- MongoDB v4.4+ (local or Atlas)
- Modern web browser (Chrome, Firefox, Safari, Edge)
- Text editor or IDE (VS Code recommended)

## Pre-Setup Checklist

- [ ] MongoDB is running locally or connection string is ready
- [ ] Node.js and npm are installed
- [ ] Port 5000 (backend) and 3000 (frontend) are available
- [ ] Internet connection for package downloads

## Backend Setup

### Step 1: Install Backend Dependencies
```bash
cd backend
npm install
```

### Step 2: Create Environment File
Create `backend/.env` file:
```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database Configuration
MONGODB_URI=mongodb://localhost:27017/jobmatch

# JWT Configuration
JWT_SECRET=your_very_secure_secret_key_change_this_in_production_12345

# Frontend Configuration
FRONTEND_URL=http://localhost:3000

# Email Configuration (Optional - for password reset)
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
EMAIL_SERVICE=gmail

# Upload Configuration
MAX_UPLOAD_SIZE=10485760
ALLOWED_UPLOAD_TYPES=.pdf,.doc,.docx,.jpg,.jpeg,.png
```

### Step 3: Test MongoDB Connection
```bash
node backend/scripts/testConnection.js
```

Expected output:
```
✅ MongoDB connected successfully
Connected to database: jobmatch
```

### Step 4: Start Backend Server
```bash
npm start
```

Expected output:
```
🚀 Server running on port 5000
📝 Environment: development
🌐 API available at: http://localhost:5000/api
✅ MongoDB connected successfully
```

### Step 5: Test Backend Health
Open browser: `http://localhost:5000/health`

Expected response:
```json
{
  "status": "OK",
  "timestamp": "2024-01-16T10:30:45.123Z",
  "uptime": 25.345,
  "environment": "development"
}
```

## Frontend Setup

### Step 1: Install Frontend Dependencies
```bash
cd ..
npm install
```

### Step 2: Create Environment File
Create `.env` file in root:
```env
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_ENV=development
```

### Step 3: Start Frontend Development Server
```bash
npm start
```

Expected output:
```
webpack compiled successfully
Compiled successfully!

You can now view job-portal in the browser.

  Local:            http://localhost:3000
  On Your Network:  http://192.168.x.x:3000
```

## Running the Full Application

### Terminal 1 - Backend
```bash
cd backend
npm start
# Wait for: 🚀 Server running on port 5000
```

### Terminal 2 - Frontend
```bash
npm start
# Wait for: Compiled successfully!
```

### Terminal 3 - Optional MongoDB Monitoring (Local)
```bash
mongosh  # or mongo if using older version
use jobmatch
db.users.find().pretty()
```

## Testing Workflows

### Test 1: User Registration and Login

**Steps:**
1. Open http://localhost:3000
2. Click "Sign Up" tab
3. Fill registration form:
   - Name: John Doe
   - Email: john@example.com
   - Password: SecurePass123!
4. Click "Register"
5. Should automatically login and redirect to profile setup

**Expected Results:**
- ✅ User account created
- ✅ Automatically logged in
- ✅ Profile setup page appears
- ✅ No console errors

### Test 2: Complete Profile (Job Seeker)

**Steps:**
1. From profile setup page, fill:
   - Role: Job Seeker
   - Name: John Doe (pre-filled)
   - Email: john@example.com (pre-filled)
   - Skills: React, Node.js, MongoDB
   - Experience: 3 years
   - Phone: +91-9876543210
2. Click "Complete Setup"

**Expected Results:**
- ✅ Profile saved successfully
- ✅ Redirected to job seeker dashboard
- ✅ Profile updated notification shown

### Test 3: Job Posting (Recruiter)

**Steps:**
1. Register as recruiter:
   - Email: recruiter@company.com
   - Password: SecurePass123!
   - Role: Recruiter
2. Complete profile:
   - Company: TechCorp
   - Website: techcorp.com
3. Go to "Post Job" tab
4. Fill job form:
   - Title: Senior React Developer
   - Location: Bangalore
   - Salary Min: 80000
   - Salary Max: 120000
   - Description: Build amazing web applications...
   - Requirements: 3+ years experience
   - Skills: React, TypeScript, Node.js
   - Type: Full-time
5. Click "Post Job"

**Expected Results:**
- ✅ Job posted successfully
- ✅ Job appears in "My Jobs" list
- ✅ Success notification shown

### Test 4: Job Search and Filter

**Steps:**
1. Login as job seeker
2. Go to "Browse Jobs"
3. Test searches:
   - Search: "React" → Should show React jobs
   - Search: "Bangalore" → Should show Bangalore jobs
4. Test filters:
   - Location: "Bangalore"
   - Salary: "80000" → Should show jobs ≥80000
   - Type: "Full-time" → Should show full-time jobs
5. Combine filters and verify results

**Expected Results:**
- ✅ Search works across title, company, skills
- ✅ Filters narrow down results
- ✅ Results update in real-time
- ✅ No console errors

### Test 5: Job Application

**Steps:**
1. Login as job seeker
2. Click on a job listing
3. Click "Apply Now"
4. Fill cover letter: "I'm very interested in this position..."
5. Click "Submit Application"

**Expected Results:**
- ✅ Application submitted successfully
- ✅ "Already Applied" message shows on next view
- ✅ Application appears in "My Applications"
- ✅ Status is "Applied"

### Test 6: Application Status Update (Recruiter)

**Steps:**
1. Login as recruiter
2. Go to "Applications" tab
3. Find application from Test 5
4. Change status from "Applied" → "Shortlisted"
5. Add recruiter notes: "Great profile, call for interview"
6. Click "Update"

**Expected Results:**
- ✅ Status updated successfully
- ✅ Timeline shows status change
- ✅ Notification sent to candidate

### Test 7: Error Handling - Invalid Login

**Steps:**
1. Go to login page
2. Enter: email@wrong.com, password: WrongPass123!
3. Click "Login"

**Expected Results:**
- ✅ Error message: "Invalid credentials"
- ✅ Login page stays open
- ✅ No sensitive data in error message
- ✅ Console shows error handling

### Test 8: Error Handling - Duplicate Application

**Steps:**
1. Login as job seeker
2. Find a job you already applied to
3. Try to apply again

**Expected Results:**
- ✅ Error message: "You have already applied for this job"
- ✅ Apply button is disabled
- ✅ No duplicate application created

### Test 9: Salary Filter Edge Cases

**Steps:**
1. As recruiter, post job with salary 50000-100000
2. As seeker, search with:
   - Min: 60000 → Should show (min salary ≥ 60000)
   - Max: 80000 → Should show (max salary ≤ 80000)
   - Min: 60000, Max: 80000 → Should show

**Expected Results:**
- ✅ Salary filters work correctly
- ✅ Partial matches included
- ✅ No errors in console

### Test 10: Messaging System

**Steps:**
1. Login as recruiter
2. Find a shortlisted candidate
3. Click "Message" button
4. Type: "Are you available for interview next week?"
5. Click "Send"
6. Wait for auto-response (demo feature)

**Expected Results:**
- ✅ Message sent successfully
- ✅ Message appears in conversation
- ✅ Timestamp shown
- ✅ Auto-response simulated

## Troubleshooting

### Issue: MongoDB Connection Error
**Solution:**
```bash
# Check MongoDB is running
mongosh --version

# Start MongoDB (if installed locally)
mongod

# Or update MONGODB_URI in .env to use Atlas
MONGODB_URI=mongodb+srv://user:password@cluster.mongodb.net/jobmatch
```

### Issue: Backend won't start on port 5000
**Solution:**
```bash
# Check if port 5000 is in use
netstat -ano | findstr :5000  # Windows
lsof -i :5000  # Mac/Linux

# Kill process on port 5000 or use different port
PORT=5001 npm start
```

### Issue: Frontend API calls fail
**Solution:**
1. Check `.env` has correct `REACT_APP_API_URL`
2. Ensure backend is running on correct port
3. Check browser console for CORS errors
4. Restart frontend: `npm start`

### Issue: CORS errors
**Solution:**
Ensure backend `.env` has:
```env
FRONTEND_URL=http://localhost:3000
```

Restart backend server.

### Issue: "Session expired" immediately
**Solution:**
1. Check JWT_SECRET is set in backend `.env`
2. Clear browser localStorage: `localStorage.clear()`
3. Restart and login again

## Performance Tips

1. **Database Indexing** - Already implemented for:
   - User email (unique)
   - Job title, location
   - Application jobId+seekerId (unique)

2. **Query Optimization**:
   - Using `.lean()` for read-only queries
   - Proper pagination (max 100 per page)

3. **Frontend Optimization**:
   - Consider adding debounce to search:
   ```javascript
   import { debounce } from './utils';
   const debouncedSearch = debounce((term) => {
     setSearchTerm(term);
   }, 300);
   ```

4. **Caching** - Consider adding Redis for:
   - Popular jobs
   - Search results
   - User profiles

## Security Checklist

- [ ] Change JWT_SECRET to strong random value
- [ ] Set secure CORS origin in production
- [ ] Enable HTTPS in production
- [ ] Implement rate limiting (already done for auth)
- [ ] Add input validation (implemented)
- [ ] Sanitize user inputs
- [ ] Use environment variables for secrets
- [ ] Add CSRF protection
- [ ] Implement file upload scanning

## Production Deployment

### Environment Changes
```env
NODE_ENV=production
JWT_SECRET=use_very_long_random_string_32_chars_min
FRONTEND_URL=https://yourdomain.com
```

### Database
- Use MongoDB Atlas or managed service
- Enable authentication
- Use encryption at rest

### Frontend Build
```bash
npm run build
# Build optimized for production in build/ folder
```

## Monitoring & Logging

### Check Backend Logs
```bash
npm start  # Shows all requests and errors
```

### Check Database
```bash
mongosh
use jobmatch
db.users.countDocuments()      # Count users
db.jobs.countDocuments()       # Count jobs
db.applications.countDocuments() # Count applications
```

## Next Steps

1. **Email Integration** - Implement actual email sending
2. **File Upload** - Complete resume upload and storage
3. **Real-time** - Add WebSocket for actual real-time messaging
4. **Analytics** - Add job view tracking and analytics
5. **Testing** - Write unit and integration tests
6. **Documentation** - API documentation (Swagger/OpenAPI)
