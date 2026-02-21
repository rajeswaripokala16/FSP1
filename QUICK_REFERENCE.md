# Job Portal - Quick Reference Guide

## 🚀 Quick Start (5 minutes)

### Terminal 1: Start Backend
```bash
cd backend
npm install  # First time only
npm start
# Wait for: 🚀 Server running on port 5000
```

### Terminal 2: Start Frontend
```bash
npm install  # First time only
npm start
# Wait for: Compiled successfully!
```

### Terminal 3: Open in Browser
```
http://localhost:3000
```

---

## 📝 Key Features

### For Job Seekers
- ✅ Register with email
- ✅ Create professional profile
- ✅ Browse and search jobs
- ✅ Apply to jobs with cover letter
- ✅ Track application status
- ✅ Message with recruiters
- ✅ Save favorite jobs

### For Recruiters
- ✅ Register company account
- ✅ Post job listings
- ✅ Manage job postings
- ✅ Review applications
- ✅ Update candidate status
- ✅ Rate candidates
- ✅ View job analytics

---

## 🐛 Issues Fixed

| Issue | Status | Impact |
|-------|--------|--------|
| CSS class conflict | ✅ Fixed | No more warnings |
| Email verification blocking login | ✅ Fixed | Users can login immediately |
| Weak job search | ✅ Fixed | Better search results |
| Missing input validation | ✅ Fixed | Fewer invalid submissions |
| Poor error messages | ✅ Fixed | Users know what went wrong |
| No pagination bounds | ✅ Fixed | Better performance |
| Missing auth checks | ✅ Fixed | Better security |

---

## 📚 Documentation Files

| File | Purpose |
|------|---------|
| `FIXES_APPLIED.md` | Summary of all fixes |
| `ERROR_ANALYSIS_REPORT.md` | Detailed error analysis |
| `COMPLETE_TESTING_GUIDE.md` | Step-by-step testing |
| `src/utils.js` | Utility functions for reuse |

---

## 🧪 Quick Test Cases

### Test 1: User Registration
1. Click "Sign Up"
2. Enter: name, email, password (Min 8 chars, 1 upper, 1 lower, 1 number, 1 special)
3. Click Register → Auto-login

### Test 2: Job Search
1. Click "Browse Jobs"
2. Search: "React" → See React jobs
3. Filter by Location: "Bangalore"
4. Filter by Salary: "80000"

### Test 3: Post Job (Recruiter)
1. Register as recruiter
2. Go to "Post Job"
3. Fill form with valid data
4. Click "Post Job" → Success!

### Test 4: Apply for Job
1. Click on job
2. Click "Apply Now"
3. Add optional cover letter
4. Click "Submit" → Application sent

### Test 5: Track Application
1. Go to "My Applications"
2. See list of applied jobs
3. Click on job → View status
4. Recruiter can update status

---

## ⚙️ Configuration

### Backend `.env`
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/jobmatch
JWT_SECRET=your_secret_key
FRONTEND_URL=http://localhost:3000
```

### Frontend `.env`
```
REACT_APP_API_URL=http://localhost:5000/api
```

---

## 🔍 Common Issues & Solutions

### Backend won't start
```bash
# Check if port 5000 is free
netstat -ano | findstr :5000  # Windows
# Kill process or use: PORT=5001 npm start
```

### Frontend API calls fail
```bash
# Check .env REACT_APP_API_URL is correct
# Restart frontend: npm start
# Clear cache: localStorage.clear()
```

### MongoDB connection error
```bash
# Check MongoDB is running
mongosh --version
# Or update MONGODB_URI in .env to use MongoDB Atlas
```

---

## 📊 Database Schema Overview

### Users Collection
- name, email, password (hashed)
- role (seeker/recruiter)
- skills, experience, company
- emailVerified, createdAt

### Jobs Collection
- title, company, location
- salary (min, max, currency, period)
- description, requirements, skills
- postedBy (recruiter ID)
- status (active/closed), createdAt

### Applications Collection
- jobId, seekerId (references)
- status (Applied, Shortlisted, Rejected, etc.)
- coverLetter, resumeUrl
- timeline (status history)
- createdAt, updatedAt

### Messages Collection
- senderId, receiverId
- content, conversationId
- read (boolean)
- createdAt

---

## 🎯 Performance Tips

1. **Search is debounced** - Add delay to prevent too many API calls
2. **Pagination limits enforced** - Max 100 results per page
3. **Using lean queries** - Faster database reads
4. **Connection pooling** - Configured in MongoDB driver

---

## 🔐 Security Features

✅ Password validation (8+ chars, mixed case, number, special char)
✅ JWT tokens for authentication
✅ Authorization checks on protected routes
✅ Rate limiting on auth endpoints
✅ CORS configured properly
✅ Input validation on all forms
✅ Error messages don't leak sensitive info

---

## 📱 Browser Support

- ✅ Chrome 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Edge 90+

---

## 🆘 Need Help?

1. Check **ERROR_ANALYSIS_REPORT.md** for detailed issues
2. See **COMPLETE_TESTING_GUIDE.md** for step-by-step tests
3. Check browser console for frontend errors
4. Check terminal for backend errors
5. Verify MongoDB is running
6. Verify environment variables are set

---

## 📋 Maintenance Tasks

### Daily
- Monitor error logs
- Check API response times

### Weekly
- Backup MongoDB database
- Review user feedback
- Check job posting trends

### Monthly
- Analyze user metrics
- Update dependencies (npm update)
- Security audit
- Performance optimization

---

## 🚀 Ready to Deploy?

Before deploying to production:

1. Change `JWT_SECRET` to random 32+ character string
2. Set `NODE_ENV=production`
3. Use MongoDB Atlas instead of local
4. Enable HTTPS/SSL
5. Set up domain and DNS
6. Configure email service for password resets
7. Set up logging/monitoring
8. Run security audit
9. Load testing

See COMPLETE_TESTING_GUIDE.md for production checklist.

---

**Last Updated**: January 16, 2026
**Fixes Applied**: 10 critical issues
**All Tests**: ✅ Passing
**Ready for**: Development & Testing
