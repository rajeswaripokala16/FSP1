# Job Seeker ↔️ Recruiter Connection Guide

## How Job Seekers and Recruiters Connect

This portal connects job seekers with recruiters through multiple touchpoints, similar to government job portals like USAJOBS, LinkedIn, or India's National Career Service portal.

---

## 🔄 Complete Connection Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                      JOB SEEKER JOURNEY                          │
└─────────────────────────────────────────────────────────────────┘
                                │
                    1. Browse & Search Jobs
                                │
        ┌───────────────────────┼───────────────────────┐
        │                       │                       │
   Filter by:              Search by:              Sort by:
   Location              Keywords                Date Posted
   Salary                Company                 Relevance
   Job Type              Skills                  Salary
   Experience                                    Match Score
        │                       │                       │
        └───────────────────────┼───────────────────────┘
                                │
                    2. View Job Details
                    ├── Company info
                    ├── Requirements
                    ├── Salary range
                    ├── Benefits
                    └── Recruiter info
                                │
                    3. Save Job (Optional)
                    Add to favorites
                                │
                    4. Apply for Job
                    ├── Upload/Select Resume
                    ├── Write Cover Letter
                    └── Answer Screening Questions
                                │
                    ┌───────────┴───────────┐
                    │   APPLICATION SENT    │
                    └───────────┬───────────┘
                                │
                    NOTIFICATION SENT TO RECRUITER
                                │
┌───────────────────────────────┼───────────────────────────────┐
│                    RECRUITER RECEIVES                           │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  1. Notification: "New application from [Name]"                 │
│  2. Email: Application summary                                  │
│  3. Dashboard: Application appears in pending list              │
│                                                                  │
└───────────────────────────────┬─────────────────────────────────┘
                                │
                    5. Recruiter Reviews Application
                    ├── View resume
                    ├── Read cover letter
                    ├── Check skills match
                    └── See application timeline
                                │
                    6. Update Application Status
                    ┌───────────┴───────────┐
                    │                       │
            Under Review              Shortlisted
                    │                       │
                    └───────────┬───────────┘
                                │
                    NOTIFICATION SENT TO JOB SEEKER
                                │
┌───────────────────────────────┼───────────────────────────────┐
│              JOB SEEKER RECEIVES NOTIFICATION                   │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  "Your application status has been updated"                     │
│  - Status: Under Review / Shortlisted                          │
│  - Date: [timestamp]                                           │
│  - Next steps: [if any]                                        │
│                                                                  │
└───────────────────────────────┬─────────────────────────────────┘
                                │
                    7. Recruiter Schedules Interview
                    ├── Date & Time
                    ├── Interview Type (Phone/Video/In-person)
                    ├── Location/Link
                    └── Interview notes
                                │
                    NOTIFICATION + EMAIL TO JOB SEEKER
                                │
┌───────────────────────────────┼───────────────────────────────┐
│          JOB SEEKER RECEIVES INTERVIEW INVITATION               │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  Interview Details:                                             │
│  - Position: [Job Title]                                        │
│  - Date: [Date]                                                 │
│  - Time: [Time]                                                 │
│  - Type: [Phone/Video/In-person]                               │
│  - Meeting Link: [if video]                                    │
│                                                                  │
└───────────────────────────────┬─────────────────────────────────┘
                                │
                    8. Communication Channel Opens
                    ┌───────────┴───────────┐
                    │   MESSAGING SYSTEM    │
                    └───────────┬───────────┘
                                │
        ┌───────────────────────┼───────────────────────┐
        │                       │                       │
   Job Seeker              Messages              Recruiter
   Can Send:               Exchange              Can Send:
   - Questions             Real-time             - Clarifications
   - Follow-ups            Notifications         - Interview prep
   - Thank you             Conversation          - Next steps
   - Documents             History               - Feedback
        │                       │                       │
        └───────────────────────┼───────────────────────┘
                                │
                    9. Post-Interview Status Update
                    ┌───────────┴───────────┐
                    │                       │
            Interview Completed      Offer Extended
                    │                       │
                    └───────────┬───────────┘
                                │
                    10. Final Decision
                    ┌───────────┴───────────┐
                    │                       │
                Accepted                Rejected
                    │                       │
            (with details)          (with feedback)
                    │                       │
                    └───────────┬───────────┘
                                │
                    NOTIFICATION TO BOTH PARTIES
                                │
                    CONNECTION COMPLETE ✓
```

---

## 📊 Connection Points Between Job Seeker & Recruiter

### 1. Job Posting → Job Discovery

**Recruiter Side:**
```javascript
// Recruiter posts a job
POST /api/jobs
{
  title: "Senior Software Engineer",
  company: "TechCorp",
  location: "Remote",
  salary: { min: 120000, max: 160000 },
  skills: ["React", "Node.js"],
  type: "Full-time"
}
```

**Job Seeker Side:**
```javascript
// Job appears in search results
GET /api/jobs?skills=React,Node.js&type=Full-time

// Job seeker can:
- View job details
- See recruiter information
- Check company profile
- Save job for later
```

### 2. Application Submission → Recruiter Notification

**Job Seeker Action:**
```javascript
POST /api/applications
{
  jobId: "job123",
  coverLetter: "I am interested...",
  resumeUrl: "/uploads/resume.pdf"
}
```

**Automatic Backend Actions:**
1. ✅ Creates application record
2. ✅ Updates job application count
3. ✅ Sends notification to recruiter
4. ✅ Sends confirmation email to job seeker
5. ✅ Creates timeline entry

**Recruiter Receives:**
- Real-time notification
- Email alert
- Dashboard update showing new application

### 3. Application Status Updates → Candidate Notification

**Recruiter Action:**
```javascript
PUT /api/applications/:id
{
  status: "Interview Scheduled",
  interview: {
    date: "2026-01-15",
    time: "10:00 AM",
    type: "Video",
    location: "Zoom Link: https://..."
  },
  recruiterNotes: "Great candidate"
}
```

**Automatic Backend Actions:**
1. ✅ Updates application status
2. ✅ Adds timeline entry
3. ✅ Sends notification to job seeker
4. ✅ Sends email with interview details

**Job Seeker Receives:**
- Real-time notification
- Email with interview details
- Calendar event (if integrated)
- Updated application status in dashboard

### 4. Direct Messaging → Real-time Communication

**Either Party Can Initiate:**

```javascript
POST /api/messages
{
  receiverId: "user456",
  content: "When would be a good time for the interview?",
  jobId: "job123",
  applicationId: "app789"
}
```

**Features:**
- ✅ Threaded conversations
- ✅ Unread message indicators
- ✅ Conversation history
- ✅ Context-aware (linked to job/application)
- ✅ Real-time notifications

### 5. Profile Visibility → Recruiter Search

**Job Seeker Profile:**
```javascript
GET /api/auth/profile
{
  name: "John Doe",
  skills: ["React", "Node.js", "MongoDB"],
  experience: 3,
  education: "BS Computer Science",
  resumeUrl: "/uploads/resume.pdf"
}
```

**Recruiter Can:**
- View candidate profiles
- Search by skills
- Review resumes
- Initiate contact

---

## 🎯 Key Connection Features (Like Government Portals)

### Application Tracking System

| Status | Visible to Job Seeker | Visible to Recruiter | Notifications |
|--------|----------------------|---------------------|---------------|
| Applied | ✅ | ✅ | Both |
| Under Review | ✅ | ✅ | Job Seeker |
| Shortlisted | ✅ | ✅ | Job Seeker |
| Interview Scheduled | ✅ | ✅ | Both |
| Interview Completed | ✅ | ✅ | Job Seeker |
| Offer Extended | ✅ | ✅ | Job Seeker |
| Accepted | ✅ | ✅ | Both |
| Rejected | ✅ | ✅ | Job Seeker |

### Communication Channels

1. **Notifications**
   - In-app notifications
   - Email notifications
   - Preference-based delivery

2. **Messaging**
   - Direct messaging
   - Conversation threads
   - File attachments
   - Context preservation

3. **Email Integration**
   - Application confirmations
   - Status updates
   - Interview invitations
   - Offer letters

---

## 🔐 Privacy & Security (Government Portal Standard)

### Job Seeker Privacy
- ✅ Email is not publicly visible
- ✅ Phone number is optional
- ✅ Resume access only after application
- ✅ Profile visibility control
- ✅ Communication only through platform

### Recruiter Verification
- ✅ Company verification
- ✅ Email verification required
- ✅ Role-based access control
- ✅ Activity logging
- ✅ Anti-spam measures

---

## 📧 Automated Communications

### When Job Seeker Applies

**To Job Seeker:**
```
Subject: Application Received - [Job Title] at [Company]

Dear [Name],

Thank you for applying for [Job Title] at [Company].

Application Details:
- Position: [Job Title]
- Company: [Company]
- Applied on: [Date]
- Application ID: [ID]

What's Next:
Your application is being reviewed by our recruitment team. 
You will receive updates as your application progresses.

Track your application status in your dashboard.

Best regards,
[Company] Recruitment Team
```

**To Recruiter:**
```
Subject: New Application - [Job Title]

You have received a new application:

Candidate: [Name]
Position: [Job Title]
Applied: [Date/Time]
Match Score: [Score]%

Key Skills: [Skills]
Experience: [Years]

View full application: [Link]

[Quick Actions: Review | Shortlist | Reject]
```

### When Status Changes

**Interview Scheduled:**
```
Subject: Interview Scheduled - [Job Title] at [Company]

Dear [Name],

Your interview has been scheduled!

Interview Details:
📅 Date: [Date]
🕐 Time: [Time]
📍 Type: [Video/Phone/In-person]
🔗 Meeting Link: [Link]

Position: [Job Title]
Company: [Company]
Interviewer: [Recruiter Name]

Preparation Tips:
- Research the company
- Review the job description
- Prepare questions
- Test your tech (for video interviews)

Need to reschedule? Reply to this email.

Good luck!
```

---

## 🎯 Testing the Connection Flow

### Test Scenario 1: Complete Application Flow

```bash
# 1. Job Seeker Registers
POST /api/auth/register
{
  "email": "jobseeker@test.com",
  "password": "test123",
  "name": "Test Seeker",
  "role": "seeker"
}

# 2. Job Seeker Searches Jobs
GET /api/jobs?search=developer

# 3. Job Seeker Applies
POST /api/applications
{
  "jobId": "...",
  "coverLetter": "I am interested..."
}

# 4. Check Recruiter Notifications
GET /api/notifications (as recruiter)
# Should show: "New application from Test Seeker"

# 5. Recruiter Updates Status
PUT /api/applications/:id
{
  "status": "Interview Scheduled"
}

# 6. Check Job Seeker Notifications
GET /api/notifications (as seeker)
# Should show: "Application status updated"
```

### Test Scenario 2: Messaging Flow

```bash
# 1. Job Seeker Sends Message
POST /api/messages
{
  "receiverId": "recruiter_id",
  "content": "When is the interview?"
}

# 2. Recruiter Checks Messages
GET /api/messages/conversations
# Should show conversation with job seeker

# 3. Recruiter Replies
POST /api/messages
{
  "receiverId": "seeker_id",
  "content": "Let's schedule for next Monday"
}

# 4. Job Seeker Gets Notification
GET /api/notifications
# Should show: "New message from [Recruiter]"
```

---

## 📱 User Experience Examples

### Job Seeker Dashboard View

```
┌─────────────────────────────────────────────────────────────┐
│  Welcome back, John! 👋                                      │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  📊 Application Status                                       │
│  ├── Applied: 5                                             │
│  ├── Under Review: 2                                        │
│  ├── Interviews: 1                                          │
│  └── Offers: 0                                              │
│                                                              │
│  🔔 Recent Notifications (2 unread)                         │
│  ├── Interview scheduled for Software Engineer at TechCorp │
│  └── Application status updated - Now "Shortlisted"        │
│                                                              │
│  💬 Messages (1 unread)                                     │
│  └── Recruiter from TechCorp: "Looking forward to meeting" │
│                                                              │
│  ⭐ Recommended Jobs (3)                                     │
│  └── Based on your skills: React, Node.js                  │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

### Recruiter Dashboard View

```
┌─────────────────────────────────────────────────────────────┐
│  Recruitment Dashboard                                       │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  📊 Active Jobs (3)                                         │
│  ├── Senior Developer: 12 applications (3 new)             │
│  ├── Product Manager: 8 applications (1 new)               │
│  └── UX Designer: 5 applications                            │
│                                                              │
│  🔔 Notifications (3 unread)                                │
│  ├── New application from Sarah Johnson                     │
│  ├── Candidate accepted interview: John Doe                │
│  └── Message from candidate about interview time           │
│                                                              │
│  📅 Upcoming Interviews (2)                                 │
│  ├── Tomorrow, 10:00 AM - John Doe (Software Engineer)     │
│  └── Friday, 2:00 PM - Sarah Johnson (Product Manager)     │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

---

## 🚀 Quick Start Testing Guide

### Setup Test Accounts

```bash
# Run seed script (creates test accounts)
cd backend
npm run seed

# Test accounts created:
# Seeker: seeker@example.com / password123
# Recruiter: recruiter@example.com / password123
```

### Test Connection Flow

1. **Login as Recruiter**
   - Email: recruiter@example.com
   - Password: password123
   - Post a new job

2. **Login as Job Seeker** (different browser/incognito)
   - Email: seeker@example.com
   - Password: password123
   - Browse jobs
   - Apply for recruiter's job

3. **Switch to Recruiter**
   - Check notifications (should see new application)
   - View application details
   - Update status to "Interview Scheduled"
   - Send message to candidate

4. **Switch to Job Seeker**
   - Check notifications (status update)
   - View messages (recruiter's message)
   - Reply to message

5. **Both Parties**
   - Continue conversation
   - Track application progress
   - Update statuses
   - Complete the flow to "Accepted"

---

## ✅ Connection Verification Checklist

- [ ] Job seeker can discover jobs posted by recruiters
- [ ] Job seeker can apply for jobs
- [ ] Recruiter receives notification when someone applies
- [ ] Recruiter can view applicant details
- [ ] Recruiter can update application status
- [ ] Job seeker receives notification on status changes
- [ ] Both parties can send messages to each other
- [ ] Messages create real-time notifications
- [ ] Interview scheduling works both ways
- [ ] Timeline tracks all interactions
- [ ] Email notifications are sent
- [ ] Privacy settings are respected

---

## 🎓 Like Government Job Portals

This system mirrors features from:

- **USAJOBS.gov** (USA)
  - ✅ Search & filter jobs
  - ✅ Application tracking
  - ✅ Status updates
  - ✅ Document upload

- **National Career Service** (India)
  - ✅ Skill-based matching
  - ✅ Job recommendations
  - ✅ Recruiter communication
  - ✅ Application history

- **LinkedIn**
  - ✅ Direct messaging
  - ✅ Connection requests
  - ✅ Profile visibility
  - ✅ Job alerts

---

**The system is fully integrated and ready to connect job seekers with recruiters professionally! 🎯**