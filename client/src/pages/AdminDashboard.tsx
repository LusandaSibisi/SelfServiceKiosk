import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../api/apiClient';

const AdminDashboard = () => {
  const [firstName, setFirstName] = useState(''); // State for the admin's name
  const navigate = useNavigate();

  // Fetch the profile details when the page loads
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

  return (
    <div className="dashboard-layout">
      <nav className="navbar">
        <h2 style={{ margin: 0, color: 'var(--black)' }}>Admin Control Center</h2>
        <button onClick={handleLogout} className="btn btn-black">Logout</button>
      </nav>

      <div className="content-area">
        {/* DYNAMIC TITLE: If firstName exists, show it. Otherwise, fallback to 'Admin Dashboard' */}
        <h1>{firstName ? `${firstName}'s Dashboard` : 'Admin Dashboard'}</h1>
        
        <p>Welcome, Boss! You can manage users and events here.</p>
        
        <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
          <div className="card" style={{ flex: 1 }}>
            <h2>Manage Users</h2>
            <p>Deactivate or reactivate users.</p>
          </div>
          
          <div className="card" style={{ flex: 1 }}>
            <h2>Manage Products</h2>
            <p>Update stock and prices.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;