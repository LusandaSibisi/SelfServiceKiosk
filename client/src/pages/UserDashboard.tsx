import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../api/apiClient';

const UserDashboard = () => {
  const [message, setMessage] = useState('');
  const [firstName, setFirstName] = useState(''); 
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await apiClient.get('/profile');
        setFirstName(response.data.firstName); 
      } catch (error) {
        console.error("Could not fetch profile details", error);
      }
    };

    fetchProfile();
  }, []); 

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
        
        {/* NEW: Wrapped buttons in a flex container */}
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button onClick={() => navigate('/profile')} className="btn btn-primary" style={{ width: 'auto' }}>My Profile</button>
          <button onClick={handleLogout} className="btn btn-black">Logout</button>
        </div>
      </nav>

      <div className="content-area">
        <h1>{firstName ? `${firstName}'s Dashboard` : 'User Dashboard'}</h1>
        
        <p>Welcome! You can view your profile and buy from the Self Service Kiosk here.</p>
        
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