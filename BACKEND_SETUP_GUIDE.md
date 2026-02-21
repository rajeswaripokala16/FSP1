# Backend Setup Guide for Job Portal

## Quick Start (5 Steps)

### 1. Install MongoDB
Download and install MongoDB from [mongodb.com/download](https://www.mongodb.com/try/download/community)

**Windows**: MongoDB will install as a service and start automatically
**Mac**: `brew install mongodb-community` then `brew services start mongodb-community`
**Linux**: Follow [official guide](https://docs.mongodb.com/manual/administration/install-on-linux/)

### 2. Configure Environment Variables

Navigate to backend folder and create `.env` file:

```bash
cd backend
copy .env.example .env    # Windows
# cp .env.example .env    # Mac/Linux
```

Edit `.env` and update these critical values:
```env
JWT_SECRET=change_this_to_something_random_and_secure
EMAIL_USER=your-gmail@gmail.com
EMAIL_PASS=your-app-password
```

**Get Gmail App Password:**
1. Go to [Google Account Security](https://myaccount.google.com/security)
2. Enable 2-Step Verification
3. Search for "App passwords" → Generate new
4. Copy the 16-character password to `EMAIL_PASS`

### 3. Install Dependencies

```bash
cd backend
npm install
```

### 4. Seed Database (Optional but Recommended)

```bash
npm run seed
```

This creates:
- 2 test users (recruiter@example.com / seeker@example.com)
- 3 sample jobs
- 1 sample application

Both accounts use password: `password123`

### 5. Start the Server

```bash
npm run dev
```

Server will start at `http://localhost:5000`

## Verify Setup

### Test Health Endpoint
Open browser: `http://localhost:5000/health`

Should see:
```json
{
  "status": "OK",
  "timestamp": "2026-01-04T...",
  "uptime": 1.234,
  "environment": "development"
}
```

### Test Login
Use Postman/Thunder Client/curl:

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"seeker@example.com\",\"password\":\"password123\"}"
```

Should return JWT token and user data.

## Available Endpoints

Once server is running, test these endpoints:

### Public Endpoints (No Auth Required)
- `GET /health` - Health check
- `GET /api/jobs` - Get all jobs
- `GET /api/jobs/:id` - Get job details
- `POST /api/auth/register` - Register
- `POST /api/auth/login` - Login
- `POST /api/auth/forgot-password` - Password reset

### Protected Endpoints (Auth Required)
Add header: `Authorization: Bearer YOUR_JWT_TOKEN`

- `GET /api/auth/profile` - Get user profile
- `POST /api/jobs` - Create job (recruiters only)
- `POST /api/applications` - Apply for job
- `GET /api/saved-jobs` - Get saved jobs
- `GET /api/notifications` - Get notifications
- `GET /api/messages/conversations` - Get messages

## Troubleshooting

### MongoDB Connection Error
```
Error: connect ECONNREFUSED 127.0.0.1:27017
```
**Solution**: Make sure MongoDB is running
- Windows: Check Services → MongoDB Server should be Running
- Mac: `brew services list` → mongodb-community should show "started"
- Manual start: `mongod --dbpath /path/to/data`

### Email Sending Fails
**Solution**: 
1. Verify `EMAIL_USER` and `EMAIL_PASS` are correct
2. Check [App Passwords](https://myaccount.google.com/apppasswords)
3. Enable "Less secure app access" if using regular password (not recommended)

### Port Already in Use
```
Error: listen EADDRINUSE: address already in use :::5000
```
**Solution**: Change `PORT` in `.env` to different value (e.g., 5001)

### JWT Token Invalid
**Solution**: Make sure `JWT_SECRET` in `.env` matches between server restarts

## Development Tips

### Watch MongoDB in Real-time
```bash
# Install MongoDB Compass (GUI)
# Connect to: mongodb://localhost:27017

# Or use MongoDB Shell
mongosh
> use jobmatch
> db.users.find()
> db.jobs.find()
```

### Clear Database
```bash
mongosh jobmatch --eval "db.dropDatabase()"
npm run seed  # Re-seed
```

### Test API Endpoints
Install [VS Code REST Client](https://marketplace.visualstudio.com/items?itemName=humao.rest-client) extension

Create `test.http`:
```http
### Login
POST http://localhost:5000/api/auth/login
Content-Type: application/json

{
  "email": "seeker@example.com",
  "password": "password123"
}

### Get Jobs
GET http://localhost:5000/api/jobs
```

## Production Deployment

### Heroku
```bash
heroku create your-app-name
heroku addons:create mongolab:sandbox
heroku config:set NODE_ENV=production
heroku config:set JWT_SECRET=$(openssl rand -base64 32)
git push heroku main
```

### Environment Variables for Production
- Set strong `JWT_SECRET` (use random generator)
- Use production MongoDB URI (MongoDB Atlas)
- Update `FRONTEND_URL` to production domain
- Set `NODE_ENV=production`
- Configure proper CORS origins

## Next Steps

1. ✅ Backend is running
2. 🔄 Update frontend API base URL in `src/api.js`:
   ```javascript
   const API_BASE_URL = 'http://localhost:5000/api';
   ```
3. 🚀 Start frontend: `npm start` (from root directory)
4. 📧 Test registration → Check email for verification link
5. 🎯 Login and explore features!

## Support

Check `backend/README.md` for complete API documentation.

For issues, verify:
- MongoDB is running
- .env file is configured
- Dependencies are installed (`npm install`)
- Port 5000 is not in use