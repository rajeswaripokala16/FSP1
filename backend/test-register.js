const axios = require('axios');

const testRegistration = async () => {
  try {
    console.log('📝 Attempting registration...');
    const response = await axios.post('http://localhost:5000/api/auth/register', {
      name: 'Test User',
      email: 'testuser@example.com',
      password: 'TestPass123!'
    });
    console.log('✅ Registration Success:', JSON.stringify(response.data, null, 2));
  } catch (error) {
    if (error.response) {
      console.error('❌ Registration Failed - Status:', error.response.status);
      console.error('Response Data:', JSON.stringify(error.response.data, null, 2));
    } else {
      console.error('❌ Error:', error.message);
    }
  }
};

testRegistration();
