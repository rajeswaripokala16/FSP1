#!/bin/bash
# Job Portal - Automated Setup Script
# This script helps you complete all before-tasks for the job portal

# Color codes
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}╔════════════════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║     🚀 JOB PORTAL - COMPLETE SETUP AUTOMATION SCRIPT       ║${NC}"
echo -e "${BLUE}╚════════════════════════════════════════════════════════════╝${NC}"
echo ""

# Step 1: Check Node.js
echo -e "${YELLOW}📋 Checking Prerequisites...${NC}"
if command -v node &> /dev/null; then
    NODE_VERSION=$(node -v)
    echo -e "${GREEN}✅ Node.js installed: $NODE_VERSION${NC}"
else
    echo -e "${RED}❌ Node.js not found. Download from: https://nodejs.org/${NC}"
    exit 1
fi

# Step 2: Check npm
if command -v npm &> /dev/null; then
    NPM_VERSION=$(npm -v)
    echo -e "${GREEN}✅ npm installed: $NPM_VERSION${NC}"
else
    echo -e "${RED}❌ npm not found${NC}"
    exit 1
fi

echo ""
echo -e "${BLUE}════════════════════════════════════════════════════════════${NC}"
echo ""

# Step 3: Frontend Dependencies
echo -e "${YELLOW}⚛️  Installing Frontend Dependencies...${NC}"
cd "$(dirname "$0")"
npm install --legacy-peer-deps > /dev/null 2>&1
if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ Frontend dependencies installed${NC}"
else
    echo -e "${RED}❌ Frontend installation failed${NC}"
    exit 1
fi

# Step 4: Backend Dependencies
echo -e "${YELLOW}📦 Installing Backend Dependencies...${NC}"
cd backend
npm install > /dev/null 2>&1
if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ Backend dependencies installed${NC}"
else
    echo -e "${RED}❌ Backend installation failed${NC}"
    exit 1
fi

echo ""
echo -e "${BLUE}════════════════════════════════════════════════════════════${NC}"
echo ""

# Step 5: MongoDB Setup Instructions
echo -e "${YELLOW}🗄️  MongoDB Setup Required${NC}"
echo ""
echo "You need to set up MongoDB Atlas (Cloud Database) - it's FREE!"
echo ""
echo -e "${YELLOW}Quick Steps:${NC}"
echo "1. Go to: https://www.mongodb.com/cloud/atlas"
echo "2. Sign up → Create free account"
echo "3. Create a Deployment (M0 - Free)"
echo "4. Create Database User: jobmatch / jobmatch123"
echo "5. Allow Network Access from anywhere"
echo "6. Get connection string from: Connect → Drivers"
echo "7. Edit backend/.env and update MONGODB_URI"
echo ""

# Step 6: Test Connection
echo -e "${YELLOW}🔗 Testing MongoDB Connection...${NC}"
read -p "Have you set up MongoDB Atlas and updated backend/.env? (y/n) " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    npm run test-connection
    if [ $? -eq 0 ]; then
        echo -e "${GREEN}✅ MongoDB connection successful!${NC}"
        echo ""
        
        # Step 7: Seed Database
        echo -e "${YELLOW}🌱 Seeding Database with Test Data...${NC}"
        npm run seed
        if [ $? -eq 0 ]; then
            echo -e "${GREEN}✅ Database seeded successfully!${NC}"
            echo ""
            
            # Step 8: Final Instructions
            echo -e "${BLUE}════════════════════════════════════════════════════════════${NC}"
            echo ""
            echo -e "${GREEN}🎉 SETUP COMPLETE! Your job portal is ready to run!${NC}"
            echo ""
            echo -e "${YELLOW}To start the application:${NC}"
            echo ""
            echo "  cd .."
            echo "  npm run dev"
            echo ""
            echo -e "${YELLOW}Test Accounts:${NC}"
            echo "  👔 Recruiter: recruiter@example.com / password123"
            echo "  🔍 Seeker: seeker@example.com / password123"
            echo ""
            echo -e "${BLUE}════════════════════════════════════════════════════════════${NC}"
        else
            echo -e "${RED}❌ Database seeding failed${NC}"
            exit 1
        fi
    else
        echo -e "${RED}❌ MongoDB connection failed. Check your connection string in backend/.env${NC}"
        exit 1
    fi
else
    echo -e "${YELLOW}⏳ Please set up MongoDB Atlas first, then run this script again${NC}"
    echo "   Guide: MONGODB_ATLAS_SETUP.md"
    exit 0
fi

cd ..
