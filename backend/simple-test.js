const http = require('http');

const data = JSON.stringify({
  name: 'Test User',
  email: 'test@example.com',
  password: 'TestPass123!'
});

const options = {
  hostname: 'localhost',
  port: 5000,
  path: '/api/auth/register',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': data.length
  }
};

console.log('🔄 Sending registration request...');

const req = http.request(options, (res) => {
  console.log('✅ Got response with status:', res.statusCode);
  let responseData = '';
  res.on('data', (chunk) => {
    responseData += chunk;
  });
  res.on('end', () => {
    console.log('📨 Response:', responseData);
    process.exit(0);
  });
});

req.on('error', (error) => {
  console.error('❌ Request Error:', error.message);
  console.error(error);
  process.exit(1);
});

req.on('timeout', () => {
  console.error('❌ Request Timeout');
  req.destroy();
  process.exit(1);
});

req.setTimeout(5000);
req.write(data);
req.end();

