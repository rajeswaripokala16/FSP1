# MongoDB Atlas Setup - Step by Step

## 🎯 Quick Setup (Free Cloud Database)

### Step 1: Create MongoDB Atlas Account
1. Go to https://www.mongodb.com/cloud/atlas
2. Click "Create an Account" (or Sign In if you have one)
3. Create a free account or login

### Step 2: Create a Cluster
1. Click "Create" to create a new project
2. Click "Create a Deployment"
3. Select **M0 (Free)** option
4. Choose a cloud provider (AWS is fine) and region
5. Click "Create Deployment"
6. Wait 5-10 minutes for cluster to be created

### Step 3: Set Up Database Access
1. Go to "Database Access" in left menu
2. Click "Add New Database User"
3. Select "Password" authentication
4. **Username**: jobmatch
5. **Password**: jobmatch123 (or your choice)
6. Click "Create Database User"

### Step 4: Configure Network Access
1. Go to "Network Access" in left menu
2. Click "Add IP Address"
3. Select "Allow access from anywhere" (for development)
4. Click "Confirm"

### Step 5: Get Connection String
1. Go to "Databases" → "Connect" on your cluster
2. Click "Drivers"
3. Select "Node.js" and version "4.x"
4. Copy the connection string
5. Replace `<password>` with your database password

**Example connection string:**
```
mongodb+srv://jobmatch:jobmatch123@cluster0.xxxxx.mongodb.net/jobmatch?retryWrites=true&w=majority
```

### Step 6: Update .env File
1. Open `backend/.env`
2. Update `MONGODB_URI` with your connection string:
```env
MONGODB_URI=mongodb+srv://jobmatch:jobmatch123@cluster0.xxxxx.mongodb.net/jobmatch?retryWrites=true&w=majority
```

### Step 7: Test Connection
```bash
cd backend
npm run test-connection
```

You should see: ✅ MongoDB connection successful!

---

## 🚨 Common Issues & Solutions

| Error | Solution |
|-------|----------|
| `ENOTFOUND` | Check MongoDB Atlas is running and connection string is correct |
| `Authentication failed` | Verify username/password in connection string |
| `IP not whitelisted` | Add your IP in "Network Access" → "Add IP Address" |
| Connection timeout | Ensure "Allow access from anywhere" is enabled |

---

## 📝 Alternative: Use Local MongoDB

**Windows:**
1. Download from: https://www.mongodb.com/try/download/community
2. Run installer (MSI)
3. Choose "Install MongoDB as a Service"
4. MongoDB starts automatically
5. Update `.env`:
```env
MONGODB_URI=mongodb://localhost:27017/jobmatch
```

---

**Once MongoDB is connected, run:**
```bash
# Test connection
cd backend
npm run test-connection

# Seed database with test data
npm run seed

# Start the application
cd ..
npm run dev
```

Test accounts will be:
- **Recruiter**: recruiter@example.com / password123
- **Job Seeker**: seeker@example.com / password123
