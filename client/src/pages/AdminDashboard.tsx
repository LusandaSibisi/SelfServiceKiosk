import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../api/apiClient';

const AdminDashboard = () => {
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

  return (
    <div className="dashboard-layout">
      <nav className="navbar">
        <h2 style={{ margin: 0, color: 'var(--black)' }}>Admin Control Center</h2>
        
        {/* NEW: Wrapped buttons in a flex container */}
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button onClick={() => navigate('/profile')} className="btn btn-primary" style={{ width: 'auto' }}>My Profile</button>
          <button onClick={handleLogout} className="btn btn-black">Logout</button>
        </div>
      </nav>

      <div className="content-area">
        <h1>{firstName ? `${firstName}'s Dashboard` : 'Admin Dashboard'}</h1>
        
        <p>Welcome, Boss! You can manage user, products, stock purchases and categories here.</p>
        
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