#!/usr/bin/env node

/**
 * Complete Job Portal - Automated Setup Script
 * This script will:
 * 1. Check prerequisites
 * 2. Install backend dependencies
 * 3. Install frontend dependencies
 * 4. Configure environment
 * 5. Test database connection
 * 6. Seed database
 * 7. Start servers
 */

const fs = require('fs');
const path = require('path');
const { spawn, execSync } = require('child_process');
const readline = require('readline');

const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m'
};

const log = {
  success: (msg) => console.log(`${colors.green}✅ ${msg}${colors.reset}`),
  error: (msg) => console.log(`${colors.red}❌ ${msg}${colors.reset}`),
  info: (msg) => console.log(`${colors.blue}ℹ️  ${msg}${colors.reset}`),
  warn: (msg) => console.log(`${colors.yellow}⚠️  ${msg}${colors.reset}`),
  section: (msg) => console.log(`\n${colors.cyan}${colors.bright}=== ${msg} ===${colors.reset}\n`)
};

const rootDir = process.cwd();
const backendDir = path.join(rootDir, 'backend');

async function runCommand(command, cwd = rootDir) {
  return new Promise((resolve, reject) => {
    const [cmd, ...args] = command.split(' ');
    const child = spawn(cmd, args, {
      cwd,
      stdio: 'inherit',
      shell: true
    });

    child.on('close', (code) => {
      if (code === 0) {
        resolve();
      } else {
        reject(new Error(`Command failed with code ${code}`));
      }
    });
  });
}

async function checkPrerequisites() {
  log.section('Checking Prerequisites');

  // Check Node.js
  try {
    const nodeVersion = execSync('node --version', { encoding: 'utf8' }).trim();
    log.success(`Node.js installed: ${nodeVersion}`);
  } catch (err) {
    log.error('Node.js not found. Please install Node.js v18+');
    process.exit(1);
  }

  // Check npm
  try {
    const npmVersion = execSync('npm --version', { encoding: 'utf8' }).trim();
    log.success(`npm installed: ${npmVersion}`);
  } catch (err) {
    log.error('npm not found');
    process.exit(1);
  }

  // Check directories
  if (!fs.existsSync(backendDir)) {
    log.error('Backend directory not found');
    process.exit(1);
  }
  log.success('Project structure verified');
}

async function installDependencies() {
  log.section('Installing Dependencies');

  // Backend dependencies
  log.info('Installing backend dependencies...');
  try {
    await runCommand('npm install', backendDir);
    log.success('Backend dependencies installed');
  } catch (err) {
    log.error(`Failed to install backend dependencies: ${err.message}`);
    process.exit(1);
  }

  // Frontend dependencies
  log.info('Installing frontend dependencies...');
  try {
    await runCommand('npm install', rootDir);
    log.success('Frontend dependencies installed');
  } catch (err) {
    log.error(`Failed to install frontend dependencies: ${err.message}`);
    process.exit(1);
  }
}

function setupEnvironment() {
  log.section('Setting Up Environment');

  const envPath = path.join(backendDir, '.env');
  const envExamplePath = path.join(backendDir, '.env.example');

  if (!fs.existsSync(envPath)) {
    if (fs.existsSync(envExamplePath)) {
      fs.copyFileSync(envExamplePath, envPath);
      log.success('.env file created from .env.example');
    } else {
      // Create default .env
      const defaultEnv = `MONGODB_URI=mongodb://localhost:27017/jobmatch
JWT_SECRET=your-super-secret-key-12345-change-in-production
PORT=5000
NODE_ENV=development
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password`;

      fs.writeFileSync(envPath, defaultEnv);
      log.success('.env file created with defaults');
    }

    log.warn('Please update .env with your configuration:');
    log.info(`  - MONGODB_URI: Your MongoDB connection string`);
    log.info(`  - JWT_SECRET: A secure random string`);
    log.info(`  - EMAIL credentials for notifications (optional)`);
  } else {
    log.success('.env file already exists');
  }
}

async function testDatabase() {
  log.section('Testing Database Connection');

  try {
    log.info('Running database connection test...');
    await runCommand('npm run test-connection', backendDir);
    log.success('Database connection successful');
  } catch (err) {
    log.warn('Database test failed, but server will use in-memory fallback');
  }
}

async function seedDatabase() {
  log.section('Seeding Database');

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });

  return new Promise((resolve) => {
    rl.question('Would you like to seed sample data? (y/n) ', async (answer) => {
      rl.close();

      if (answer.toLowerCase() === 'y') {
        try {
          log.info('Seeding database with sample data...');
          await runCommand('npm run seed', backendDir);
          log.success('Database seeded successfully');
          log.info('Test accounts:');
          log.info('  Recruiter: recruiter@example.com / password123');
          log.info('  Job Seeker: seeker@example.com / password123');
        } catch (err) {
          log.warn('Seeding failed, but application will still work');
        }
      }

      resolve();
    });
  });
}

async function startServers() {
  log.section('Starting Servers');

  log.success('Backend starting on http://localhost:5000');
  log.success('Frontend starting on http://localhost:3000');
  log.info('Press Ctrl+C to stop both servers');

  try {
    await runCommand('npm run dev', rootDir);
  } catch (err) {
    log.error(`Server error: ${err.message}`);
    process.exit(1);
  }
}

async function main() {
  console.log(`
${colors.cyan}${colors.bright}
╔═══════════════════════════════════════════════════════════╗
║                                                           ║
║     🚀 JOB PORTAL FULL STACK - SETUP WIZARD 🚀           ║
║                                                           ║
║     Automated setup for complete project execution       ║
║                                                           ║
╚═══════════════════════════════════════════════════════════╝
${colors.reset}
  `);

  try {
    await checkPrerequisites();
    await installDependencies();
    setupEnvironment();
    await testDatabase();
    await seedDatabase();
    await startServers();
  } catch (err) {
    log.error(`Setup failed: ${err.message}`);
    process.exit(1);
  }
}

// Handle graceful shutdown
process.on('SIGINT', () => {
  log.info('\nShutting down...');
  process.exit(0);
});

main().catch(err => {
  log.error(`Fatal error: ${err.message}`);
  process.exit(1);
});
