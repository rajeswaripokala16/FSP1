# Job Portal Backend API

A comprehensive RESTful API for a job portal application with authentication, job posting, applications, messaging, and notifications.

## Features

- 🔐 **Authentication & Authorization**
  - JWT-based authentication
  - Email verification
  - Password reset functionality
  - Role-based access control (Job Seeker / Recruiter)

- 💼 **Job Management**
  - CRUD operations for jobs
  - Advanced search and filtering
  - Job recommendations based on skills
  - Job statistics and analytics

- 📝 **Application Management**
  - Apply for jobs with cover letter
  - Track application status
  - Interview scheduling
  - Application timeline tracking
  - Bulk status updates

- 💾 **Saved Jobs**
  - Save/bookmark jobs
  - Add personal notes to saved jobs

- 🔔 **Notifications**
  - Real-time notifications for application updates
  - Mark as read/unread
  - Bulk operations

- 💬 **Messaging**
  - In-app messaging between recruiters and candidates
  - Conversation threading
  - Unread message tracking

- 📤 **File Upload**
  - Resume upload with validation
  - File size limits
  - Secure file storage

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (jsonwebtoken)
- **Password Hashing**: bcryptjs
- **Email Service**: Nodemailer
- **File Upload**: Multer
- **Rate Limiting**: express-rate-limit

## Prerequisites

- Node.js (v18 or higher)
- MongoDB (v6 or higher)
- npm or yarn

## Installation

1. **Clone the repository** (if not already)

2. **Navigate to backend directory**
   ```bash
   cd backend
   ```

3. **Install dependencies**
   ```bash
   npm install
   ```

4. **Configure environment variables**
   - Copy `.env.example` to `.env`
   - Update the values in `.env` file

   ```bash
   cp .env.example .env
   ```

5. **Start MongoDB**
   - Make sure MongoDB is running on your system
   - Or use MongoDB Atlas (cloud database)

6. **Run the server**
   ```bash
   # Development mode with auto-reload
   npm run dev

   # Production mode
   npm start
   ```

## Environment Variables

Create a `.env` file in the backend root directory:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# MongoDB
MONGODB_URI=mongodb://localhost:27017/jobmatch

# JWT
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRE=7d

# Email (Gmail example)
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password

# Frontend URL
FRONTEND_URL=http://localhost:3000

# File Upload
MAX_FILE_SIZE=5242880

# Rate Limiting
RATE_LIMIT_WINDOW=15
RATE_LIMIT_MAX_REQUESTS=100
```

### Gmail App Password Setup

1. Go to [Google Account Settings](https://myaccount.google.com/)
2. Security → 2-Step Verification (must be enabled)
3. App passwords → Generate new app password
4. Copy the 16-character password to `EMAIL_PASS`

## API Endpoints

### Authentication (`/api/auth`)

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/register` | Register new user | No |
| POST | `/login` | Login user | No |
| GET | `/profile` | Get user profile | Yes |
| PUT | `/profile` | Update user profile | Yes |
| GET | `/verify-email?token=xxx` | Verify email | No |
| POST | `/forgot-password` | Request password reset | No |
| POST | `/reset-password` | Reset password | No |

### Jobs (`/api/jobs`)

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/` | Get all jobs with filters | No |
| GET | `/:id` | Get job by ID | No |
| POST | `/` | Create new job (recruiter) | Yes |
| PUT | `/:id` | Update job | Yes |
| DELETE | `/:id` | Delete job | Yes |
| GET | `/user/:userId` | Get jobs by user | Yes |
| GET | `/recommendations/me` | Get job recommendations | Yes |
| GET | `/stats/overview` | Get job statistics | Yes |

### Applications (`/api/applications`)

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/user/:userId` | Get user applications | Yes |
| GET | `/job/:jobId` | Get job applications | Yes |
| POST | `/` | Apply for job | Yes |
| PUT | `/:id` | Update application status | Yes |
| DELETE | `/:id` | Withdraw application | Yes |
| GET | `/stats/overview` | Get application stats | Yes |
| PUT | `/bulk/update-status` | Bulk update statuses | Yes |

### Saved Jobs (`/api/saved-jobs`)

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/` | Get all saved jobs | Yes |
| POST | `/` | Save a job | Yes |
| PUT | `/:id` | Update saved job notes | Yes |
| DELETE | `/:jobId` | Remove saved job | Yes |
| GET | `/check/:jobId` | Check if job is saved | Yes |

### Notifications (`/api/notifications`)

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/` | Get all notifications | Yes |
| PUT | `/:id/read` | Mark as read | Yes |
| PUT | `/read-all` | Mark all as read | Yes |
| DELETE | `/:id` | Delete notification | Yes |
| DELETE | `/` | Delete all notifications | Yes |

### Messages (`/api/messages`)

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/conversations` | Get all conversations | Yes |
| GET | `/conversation/:userId` | Get messages with user | Yes |
| POST | `/` | Send message | Yes |
| PUT | `/read/:conversationId` | Mark messages as read | Yes |
| DELETE | `/:id` | Delete message | Yes |

### File Upload (`/api/upload`)

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/resume` | Upload resume | Yes |
| DELETE | `/resume` | Delete resume | Yes |

## Query Parameters

### Jobs Filtering (`GET /api/jobs`)

```
?search=developer
&location=Remote
&type=Full-time
&minSalary=50000
&maxSalary=100000
&skills=React,Node.js
&experienceLevel=Mid
&isRemote=true
&sort=-createdAt
&page=1
&limit=20
```

### Notifications (`GET /api/notifications`)

```
?limit=20
&skip=0
&unreadOnly=true
```

## Data Models

### User
```javascript
{
  name, email, password, role,
  skills, experience, education, bio,
  resume, resumeUrl, portfolio, linkedin, github,
  company, companyWebsite, companySize,
  phone, location,
  preferences: { jobAlerts, emailNotifications, desiredSalary, jobTypes, preferredLocations },
  emailVerified, isActive,
  createdAt, updatedAt
}
```

### Job
```javascript
{
  title, company, location, isRemote,
  salary: { min, max, currency, period },
  description, requirements, responsibilities,
  skills, type, experienceLevel, educationLevel,
  benefits, applicationDeadline, numberOfOpenings,
  postedBy, status, viewCount, applicationCount,
  featured, createdAt, updatedAt
}
```

### Application
```javascript
{
  jobId, seekerId, seekerName, seekerEmail,
  status, coverLetter, resumeUrl, answers,
  interview: { scheduled, date, time, location, type, notes },
  timeline: [{ status, note, updatedBy, date }],
  recruiterNotes, rating,
  appliedAt, updatedAt
}
```

## Error Handling

The API returns consistent error responses:

```json
{
  "message": "Error description",
  "errors": ["Detailed error 1", "Detailed error 2"]
}
```

HTTP Status Codes:
- `200` - Success
- `201` - Created
- `400` - Bad Request / Validation Error
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `429` - Too Many Requests
- `500` - Internal Server Error

## Security Features

- JWT token authentication
- Password hashing with bcrypt
- Rate limiting on all endpoints
- Stricter rate limiting on auth endpoints
- Input validation
- File upload validation (type and size)
- CORS configuration
- MongoDB injection prevention

## Development

```bash
# Install dependencies
npm install

# Run in development mode
npm run dev

# Run in production mode
npm start
```

## Testing

```bash
# Run tests (to be implemented)
npm test
```

## Deployment

### MongoDB Atlas Setup
1. Create account at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a cluster
3. Get connection string
4. Update `MONGODB_URI` in `.env`

### Heroku Deployment
```bash
heroku create your-app-name
heroku config:set NODE_ENV=production
heroku config:set MONGODB_URI=your_mongodb_uri
heroku config:set JWT_SECRET=your_secret
# ... set other env variables
git push heroku main
```

## Project Structure

```
backend/
├── models/           # Mongoose schemas
│   ├── User.js
│   ├── Job.js
│   ├── Application.js
│   ├── SavedJob.js
│   ├── Notification.js
│   └── Message.js
├── routes/           # API routes
│   ├── auth.js
│   ├── jobs.js
│   ├── applications.js
│   ├── users.js
│   ├── savedJobs.js
│   ├── notifications.js
│   ├── messages.js
│   └── upload.js
├── middleware/       # Custom middleware
│   ├── auth.js
│   ├── upload.js
│   ├── validate.js
│   └── rateLimit.js
├── utils/            # Utility functions
│   └── emailService.js
├── uploads/          # Uploaded files
├── index.js          # Entry point
├── package.json
├── .env.example
└── README.md
```

## License

MIT

## Support

For issues and questions, please create an issue in the repository.