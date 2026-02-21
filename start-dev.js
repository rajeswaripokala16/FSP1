const { spawn } = require('child_process');
const path = require('path');

console.log('🚀 Starting Job Portal Development Servers...\n');

// Start backend
console.log('📦 Starting Backend Server...');
const backend = spawn('npm', ['run', 'dev'], {
  cwd: path.join(__dirname, 'backend'),
  shell: true,
  stdio: 'inherit'
});

// Wait a bit for backend to start
setTimeout(() => {
  console.log('\n⚛️  Starting Frontend React App...');
  const frontend = spawn('npm', ['start'], {
    cwd: __dirname,
    shell: true,
    stdio: 'inherit'
  });

  frontend.on('error', (err) => {
    console.error('❌ Frontend error:', err);
  });
}, 3000);

backend.on('error', (err) => {
  console.error('❌ Backend error:', err);
});

// Handle exit
process.on('SIGINT', () => {
  console.log('\n\n🛑 Shutting down servers...');
  backend.kill();
  process.exit();
});