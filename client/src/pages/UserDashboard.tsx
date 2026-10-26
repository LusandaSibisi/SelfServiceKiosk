import React, { useState } from 'react';
import apiClient from '../api/apiClient';

const UserDashboard = () => {
  const [message, setMessage] = useState('');

  const testProtectedEndpoint = async () => {
    try {
      // This calls a protected endpoint in your backend
      const response = await apiClient.get('/profile');
      setMessage('Success! Data loaded from API.');
      console.log(response.data);
    } catch (error) {
      console.log('Error caught by interceptor', error);
    }
  };

  return (
    <div style={{ padding: '20px' }}>
      <h1>User Dashboard</h1>
      <p>Welcome! You can view your profile and buy tickets here.</p>
      
      <button 
        onClick={testProtectedEndpoint}
        style={{ padding: '10px 20px', marginTop: '20px', cursor: 'pointer' }}
      >
        Test Protected API Call
      </button>

      {message && <p style={{ color: 'green', marginTop: '10px' }}>{message}</p>}
    </div>
  );
};

export default UserDashboard;