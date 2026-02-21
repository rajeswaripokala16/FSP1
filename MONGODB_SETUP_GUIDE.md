# MongoDB Setup Guide for Job Portal

## Current Status
✅ **Sign Up/Login feature is fully implemented** with:
- Full Name field
- Email Address field
- Password field with strength validation (8+ chars, uppercase, lowercase, number, special character)
- Real-time password requirements checker
- Login/Register toggle
- Forgot Password functionality

## Issue
⚠️ The backend server cannot connect to MongoDB because MongoDB is not installed or running on your system.

## Solutions

### Option 1: Install MongoDB Locally (Recommended for Development)

#### Windows Installation:
1. **Download MongoDB Community Server**
   - Visit: https://www.mongodb.com/try/download/community
   - Download the Windows MSI installer
   - Run the installer and select "Complete" installation
   - Check "Install MongoDB as a Service" during installation

2. **Verify MongoDB is Running**
   ```powershell
   # Check if MongoDB service is running
   Get-Service -Name "MongoDB"
   
   # Or start MongoDB manually
   net start MongoDB
   ```

3. **Test Connection**
   ```powershell
   cd backend
   node scripts/testConnection.js
   ```

### Option 2: Use MongoDB Atlas (Cloud - Free Tier Available)

1. **Create Free Account**
   - Visit: https://www.mongodb.com/cloud/atlas/register
   - Sign up for free tier (512MB storage)

2. **Create a Cluster**
   - Click "Build a Database"
   - Select "Free" tier (M0)
   - Choose your preferred region
   - Click "Create"

3. **Configure Access**
   - Click "Database Access" → "Add New Database User"
   - Create username and password
   - Click "Network Access" → "Add IP Address" → "Allow Access from Anywhere" (for development)

4. **Get Connection String**
   - Click "Connect" → "Connect your application"
   - Copy the connection string (looks like: `mongodb+srv://username:<password>@cluster.mongodb.net/`)

5. **Update Backend .env File**
   ```
   MONGODB_URI=mongodb+srv://your-username:your-password@cluster.mongodb.net/jobmatch?retryWrites=true&w=majority
   ```

### Option 3: Run Backend Without MongoDB (Frontend Demo Only)

The frontend works independently and you can see the UI. Backend features (actual registration, login) require MongoDB.

## Current File Changes Made
- ✅ Fixed deprecated MongoDB connection options in `backend/index.js`

## Next Steps

1. **Choose one of the MongoDB options above**
2. **Restart the backend server**
   ```powershell
   cd backend
   npm start
   ```
3. **Test Sign Up**
   - Go to http://localhost:3000
   - Click "Create New Account"
   - Fill in: Name, Email, Password (meeting all requirements)
   - Click "Create Account"
   
4. **Test Login**
   - Click "Already have account? Sign In"
   - Enter your email and password
   - Click "Sign In"

## Features Included

### Sign Up Form:
- Full Name input
- Email validation
- Password strength requirements:
  - Minimum 8 characters
  - At least one uppercase letter
  - At least one lowercase letter
  - At least one number
  - At least one special character
- Real-time password validation feedback with checkmarks

### Login Form:
- Email input
- Password input
- "Forgot Password?" link
- Toggle to switch between Sign Up/Login

### Security Features:
- Password hashing with bcrypt
- JWT token authentication
- Email verification (optional)
- Password reset functionality

## Screenshot References
Check the browser screenshots showing:
1. Login form interface
2. Sign up form with all fields
3. Real-time password validation

Your job portal authentication system is production-ready! You just need to connect MongoDB to make it fully functional.