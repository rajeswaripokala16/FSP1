@echo off
REM Job Portal - Windows Setup Script
REM This script helps you complete all before-tasks for the job portal

echo.
echo ====================================================
echo   SETUP JOB PORTAL - BEFORE TASKS AUTOMATION
echo ====================================================
echo.

REM Check Node.js
echo [1/5] Checking Prerequisites...
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Node.js not found. Download from: https://nodejs.org/
    pause
    exit /b 1
)

for /f "tokens=*" %%i in ('node -v') do set NODE_VERSION=%%i
echo [OK] Node.js installed: %NODE_VERSION%

where npm >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: npm not found
    pause
    exit /b 1
)

for /f "tokens=*" %%i in ('npm -v') do set NPM_VERSION=%%i
echo [OK] npm installed: %NPM_VERSION%

echo.
echo ====================================================
echo.

REM Install Frontend Dependencies
echo [2/5] Installing Frontend Dependencies...
cd /d %~dp0
call npm install --legacy-peer-deps > nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Frontend installation failed
    pause
    exit /b 1
)
echo [OK] Frontend dependencies installed

REM Install Backend Dependencies
echo [3/5] Installing Backend Dependencies...
cd /d %~dp0backend
call npm install > nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Backend installation failed
    pause
    exit /b 1
)
echo [OK] Backend dependencies installed

echo.
echo ====================================================
echo.

REM MongoDB Setup Instructions
echo [4/5] MongoDB Setup Required
echo.
echo IMPORTANT: You need MongoDB Atlas (Cloud Database) - it's FREE!
echo.
echo Quick Setup Steps:
echo 1. Go to: https://www.mongodb.com/cloud/atlas
echo 2. Sign up ^(create free account^)
echo 3. Create a Deployment ^(select M0 - Free^)
echo 4. Create Database User: jobmatch / jobmatch123
echo 5. Allow Network Access from anywhere
echo 6. Get connection string: Connect ^-^> Drivers
echo 7. Update backend\.env with your connection string
echo.
set /p MONGODB_READY="Have you set up MongoDB and updated backend/.env? (y/n): "

if /i "%MONGODB_READY%"=="y" (
    echo.
    echo [5/5] Testing MongoDB Connection...
    cd /d %~dp0backend
    call npm run test-connection
    if %ERRORLEVEL% NEQ 0 (
        echo ERROR: MongoDB connection failed. Check your connection string!
        pause
        exit /b 1
    )
    echo.
    
    echo Seeding Database with Test Data...
    call npm run seed
    if %ERRORLEVEL% NEQ 0 (
        echo ERROR: Database seeding failed
        pause
        exit /b 1
    )
    
    echo.
    echo ====================================================
    echo.
    echo SUCCESS! Your job portal is ready to run!
    echo.
    echo To start the application:
    echo   1. Open PowerShell/CMD from the root directory
    echo   2. Run: npm run dev
    echo.
    echo Test Accounts:
    echo   Recruiter: recruiter@example.com / password123
    echo   Seeker:    seeker@example.com / password123
    echo.
    echo Backend API: http://localhost:5000
    echo Frontend UI: http://localhost:3000
    echo.
    echo ====================================================
    pause
) else (
    echo.
    echo Please set up MongoDB Atlas first, then run this script again.
    echo See: MONGODB_ATLAS_SETUP.md for detailed instructions.
    pause
    exit /b 0
)

cd /d %~dp0
