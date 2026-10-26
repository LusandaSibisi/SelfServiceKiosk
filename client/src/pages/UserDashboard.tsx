import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../api/apiClient';

const UserDashboard = () => {
  const [message, setMessage] = useState('');
  const [firstName, setFirstName] = useState(''); // State to hold the user's name
  const navigate = useNavigate();

  // 1. THIS RUNS AUTOMATICALLY WHEN THE PAGE LOADS
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await apiClient.get('/profile');
        // Save the first name to our state
        setFirstName(response.data.firstName); 
      } catch (error) {
        console.error("Could not fetch profile details", error);
      }
    };

    fetchProfile();
  }, []); // The empty array [] means "only run this once when the page loads"

  const handleLogout = () => {
    localStorage.removeItem('jwtToken');
    navigate('/login');
  };

  const testProtectedEndpoint = async () => {
    try {
      const response = await apiClient.get('/profile');
      setMessage('Success! Data loaded from API.');
      console.log(response.data);
    } catch (error) {
      console.log('Error caught by interceptor', error);
    }
  };

  return (
    <div className="dashboard-layout">
      <nav className="navbar">
        <h2 style={{ margin: 0, color: 'var(--primary-blue)' }}>Kiosk Portal</h2>
        <button onClick={handleLogout} className="btn btn-black">Logout</button>
      </nav>

      <div className="content-area">
        {/* 2. DYNAMIC TITLE: If firstName exists, show it. Otherwise, show a fallback */}
        <h1>{firstName ? `${firstName}'s Dashboard` : 'User Dashboard'}</h1>
        
        <p>Welcome! You can view your profile and buy tickets here.</p>
        
        <div className="card" style={{ maxWidth: '100%', marginTop: '2rem' }}>
          <h2>API Test Zone</h2>
          <button 
            onClick={testProtectedEndpoint}
            className="btn btn-primary"
            style={{ width: 'auto' }}
          >
            Test Protected API Call
          </button>

          {message && <p style={{ color: 'green', marginTop: '10px', fontWeight: 'bold' }}>{message}</p>}
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;