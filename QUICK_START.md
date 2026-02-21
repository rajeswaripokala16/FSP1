# Job Portal - Quick Start Guide

## Prerequisites Checklist

- [ ] Node.js v18+ installed → [Download](https://nodejs.org/)
- [ ] MongoDB installed → [Download](https://www.mongodb.com/try/download/community)
- [ ] Git installed (optional)

## Setup (3 Steps)

### Step 1: Configure Backend

```bash
# Navigate to backend folder
cd backend

# Create environment file
copy .env.example .env   # Windows
# cp .env.example .env   # Mac/Linux

# Edit .env and update these values:
# - JWT_SECRET (use any random string, e.g., "my-super-secret-key-12345")
# - EMAIL_USER (your Gmail address)
# - EMAIL_PASS (Gmail app password - see instructions below)
```

**Gmail App Password Setup:**
1. Go to [Google Account](https://myaccount.google.com/) → Security
2. Enable "2-Step Verification" if not already enabled
3. Search for "App passwords" → Generate new
4. Select "Mail" and "Other (Custom name)" → Create
5. Copy the 16-character password (e.g., `abcd efgh ijkl mnop`)
6. Paste into `.env` as `EMAIL_PASS=abcdefghijklmnop` (no spaces)

### Step 2: Install Dependencies

```bash
# Install backend dependencies
cd backend
npm install

# Go back and install frontend dependencies
cd ..
npm install
```

### Step 3: Initialize Database

```bash
# Test MongoDB connection
cd backend
npm run test-connection

# If connection successful, seed the database
npm run seed
```

**Test Accounts Created:**
- 👔 Recruiter: `recruiter@example.com` / `password123`
- 🔍 Job Seeker: `seeker@example.com` / `password123`

## Run the Application

### Option 1: Run Both Servers Together (Recommended)

```bash
# From root directory
npm run dev
```

This will start:
- Backend API on http://localhost:5000
- Frontend React app on http://localhost:3000

### Option 2: Run Servers Separately

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
npm start
```

## Verify Everything Works

1. **Backend Health Check**
   - Open: http://localhost:5000/health
   - Should see: `{"status":"OK",...}`

2. **Frontend**
   - Open: http://localhost:3000
   - You should see the login page

3. **Test Login**
   - Use: `seeker@example.com` / `password123`
   - Or: `recruiter@example.com` / `password123`

## Troubleshooting

### MongoDB Not Running

**Windows:**
```
Services → MongoDB Server → Start
```

**Mac:**
```bash
brew services start mongodb-community
```

**Linux:**
```bash
sudo systemctl start mongod
```

### Port Already in Use

If port 5000 is busy:
1. Edit `backend/.env`
2. Change `PORT=5000` to `PORT=5001`
3. Update `src/api.js`: `API_BASE_URL = 'http://localhost:5001/api'`

### Email Not Sending

If email verification doesn't work:
- Double-check Gmail app password (no spaces)
- Verify `EMAIL_USER` is correct Gmail address
- Registration will still work, just skip verification for testing

## Features Overview

### Job Seeker Features
- ✅ Browse and search jobs
- ✅ Apply for jobs with cover letter
- ✅ Track application status
- ✅ Save jobs for later
- ✅ Get job recommendations
- ✅ Upload resume
- ✅ Message recruiters
- ✅ Receive notifications

### Recruiter Features
- ✅ Post job listings
- ✅ View applications
- ✅ Update application status
- ✅ Schedule interviews
- ✅ Message candidates
- ✅ View analytics
- ✅ Bulk actions on applications

## API Endpoints

Once running, access the API at `http://localhost:5000/api/`

**Public Endpoints:**
- `POST /auth/register` - Create account
- `POST /auth/login` - Login
- `GET /jobs` - List jobs
- `GET /jobs/:id` - Job details

**Protected Endpoints:** (Require JWT token)
- `GET /auth/profile` - Get profile
- `POST /jobs` - Create job (recruiter)
- `POST /applications` - Apply for job
- `GET /saved-jobs` - Saved jobs
- `GET /notifications` - Notifications
- `GET /messages/conversations` - Messages

Full API documentation: [backend/README.md](backend/README.md)

## Project Structure

```
job-portal/
├── backend/                 # Express.js API
│   ├── models/             # MongoDB schemas
│   ├── routes/             # API endpoints
│   ├── middleware/         # Auth, validation, etc.
│   ├── utils/              # Email service
│   ├── scripts/            # Seed data
│   └── index.js            # Entry point
├── src/                     # React frontend
│   ├── App.js              # Main component
│   ├── api.js              # API client
│   └── index.js            # React entry
├── public/                  # Static assets
└── package.json
```

## Development Workflow

1. **Make Changes**
   - Backend changes auto-reload (nodemon)
   - Frontend changes auto-reload (React)

2. **Reset Database**
   ```bash
   cd backend
   npm run seed
   ```

3. **View Database**
   - Install [MongoDB Compass](https://www.mongodb.com/products/compass)
   - Connect to: `mongodb://localhost:27017`
   - Database: `jobmatch`

## Production Deployment

See [BACKEND_SETUP_GUIDE.md](BACKEND_SETUP_GUIDE.md) for deployment instructions.

## Common Commands

```bash
# Start both servers
npm run dev

# Start only backend
npm run backend

# Seed database
npm run seed

# Test MongoDB connection
cd backend && npm run test-connection
```

## Need Help?

1. Check [backend/README.md](backend/README.md) for full API docs
2. Check [BACKEND_SETUP_GUIDE.md](BACKEND_SETUP_GUIDE.md) for detailed setup
3. MongoDB not connecting? Run `npm run test-connection` in backend folder

## Next Steps

1. ✅ Login with test accounts
2. 🎨 Explore features (job posting, applications, messaging)
3. 🔧 Customize for your needs
4. 🚀 Deploy to production

---

**Quick Commands Reference:**

| Command | Description |
|---------|-------------|
| `npm run dev` | Start both servers |
| `npm run backend` | Start backend only |
| `npm start` | Start frontend only |
| `npm run seed` | Reset database with test data |

Enjoy building! 🚀