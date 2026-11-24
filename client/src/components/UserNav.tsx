import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import apiClient from '../api/apiClient';
import { formatZAR } from '../utils/formatCurrency';

const UserNav = () => {
  const [balance, setBalance] = useState(0);
  const navigate = useNavigate();
  const location = useLocation();

  // Fetch balance whenever this navbar mounts
  useEffect(() => {
    const fetchBalance = async () => {
      try {
        const walletRes = await apiClient.get('/wallet/balance');
        setBalance(walletRes.data.balance);
      } catch (error) {
        console.error("Could not fetch wallet balance", error);
      }
    };
    fetchBalance();
  }, [location.pathname]); // Refetch if the user navigates

  const handleLogout = () => {
    localStorage.removeItem('jwtToken');
    navigate('/login');
  };

  // Helper function to check active tabs (this is what you started writing!)
  const isActiveTab = (tabName: string) => {
    // If we are on the dashboard, check the URL query parameters
    if (location.pathname === '/dashboard') {
      const params = new URLSearchParams(location.search);
      const currentTab = params.get('tab') || 'catalogue';
      return currentTab === tabName;
    }
    return false;
  };

  return (
    <nav className="navbar">
      <h2 style={{ margin: 0, color: 'var(--primary)', fontWeight: '800', letterSpacing: '-0.5px', cursor: 'pointer' }} onClick={() => navigate('/dashboard')}>
        Kiosk.
      </h2>
      
      <div style={{ display: 'flex', gap: '2rem', alignItems: 'center', marginLeft: '7rem' }}>
        <button 
          onClick={() => navigate('/catalogue')} 
          style={{ background: 'none', border: 'none', fontSize: '1rem', fontWeight: isActiveTab('catalogue') ? '700' : '500', color: isActiveTab('catalogue') ? 'var(--primary)' : 'var(--text-muted)', cursor: 'pointer' }}
        >
          Catalogue
        </button>

                <button 
          onClick={() => navigate('/wallet')} 
          style={{ 
            background: 'none', 
            border: 'none', 
            fontSize: '1rem', 
            fontWeight: location.pathname === '/wallet' ? '700' : '500', 
            color: location.pathname === '/wallet' ? 'var(--primary)' : 'var(--text-muted)', 
            cursor: 'pointer' 
          }}
        >
          Wallet
        </button>

        <button 
          onClick={() => navigate('/userorders')} 
          style={{ background: 'none', border: 'none', fontSize: '1rem', fontWeight: isActiveTab('userorders') ? '700' : '500', color: isActiveTab('userorders') ? 'var(--primary)' : 'var(--text-muted)', cursor: 'pointer' }}
        >
          Orders
        </button>

      </div>

      <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
        <span style={{ fontWeight: 'bold', color: 'var(--text-main)', marginRight: '1rem' }}>
          Balance: {formatZAR(balance)}
        </span>
        <button onClick={() => navigate('/basket')} className="btn btn-outline" style={{ width: 'auto', backgroundColor: location.pathname === '/basket' ? '#F1F5F9' : 'transparent' }}>
          Cart
        </button>
        <button onClick={() => navigate('/profile')} className="btn btn-outline" style={{ width: 'auto' }}>My Profile</button>
        <button onClick={handleLogout} className="btn btn-black" style={{ width: 'auto' }}>Logout</button>
      </div>
    </nav>
  );
};

export default UserNav;