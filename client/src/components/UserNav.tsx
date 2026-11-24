
import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import apiClient from '../api/apiClient';
import { formatZAR } from '../utils/formatCurrency';

const UserNav = () => {
  const [balance, setBalance] = useState(0);
  const navigate = useNavigate();
  const location = useLocation();

  // Fetch balance whenever the navbar mounts or the user navigates.
  useEffect(() => {
    const fetchBalance = async () => {
      try {
        const walletRes = await apiClient.get('/wallet/balance');
        setBalance(walletRes.data.balance);
      } catch (error) {
        console.error('Could not fetch wallet balance', error);
      }
    };

    fetchBalance();
  }, [location.pathname]);

  // LOGOUT
  const handleLogout = () => {
    localStorage.removeItem('jwtToken');
    navigate('/login');
  };

  return (
    <nav className="navbar">

      {/* LOGO */}
      <h2
        style={{
          margin: 0,
          color: 'var(--primary)',
          fontWeight: '800',
          letterSpacing: '-0.5px',
          cursor: 'pointer'
        }}
        onClick={() => navigate('/dashboard')}
      >
        Kiosk.
      </h2>

      {/* NAVIGATION LINKS */}
      <div
        style={{
          display: 'flex',
          gap: '2rem',
          alignItems: 'center',
          marginLeft: '7rem'
        }}
      >
        {/* CATALOGUE */}
        <button
          onClick={() => navigate('/dashboard')}
          style={{
            background: 'none',
            border: 'none',
            fontSize: '1rem',
            fontWeight: location.pathname === '/dashboard' ? '700' : '500',
            color: location.pathname === '/dashboard'
              ? 'var(--primary)'
              : 'var(--text-muted)',
            cursor: 'pointer'
          }}
        >
          Catalogue
        </button>

        {/* WALLET */}
        <button
          onClick={() => navigate('/wallet')}
          style={{
            background: 'none',
            border: 'none',
            fontSize: '1rem',
            fontWeight: location.pathname === '/wallet' ? '700' : '500',
            color: location.pathname === '/wallet'
              ? 'var(--primary)'
              : 'var(--text-muted)',
            cursor: 'pointer'
          }}
        >
          Wallet
        </button>

        {/* ORDER HISTORY */}
        <button
          onClick={() => navigate('/userorders')}
          style={{
            background: 'none',
            border: 'none',
            fontSize: '1rem',
            fontWeight: location.pathname === '/userorders' ? '700' : '500',
            color: location.pathname === '/userorders'
              ? 'var(--primary)'
              : 'var(--text-muted)',
            cursor: 'pointer'
          }}
        >
          Order History
        </button>
      </div>

      {/* USER ACTIONS */}
      <div
        style={{
          display: 'flex',
          gap: '1rem',
          alignItems: 'center'
        }}
      >
        {/* WALLET BALANCE */}
        <span
          style={{
            fontWeight: 'bold',
            color: 'var(--text-main)',
            marginRight: '1rem'
          }}
        >
          Balance: {formatZAR(balance)}
        </span>

        {/* CART */}
        <button
          onClick={() => navigate('/basket')}
          className="btn btn-outline"
          style={{
            width: 'auto',
            backgroundColor: location.pathname === '/basket'
              ? '#F1F5F9'
              : 'transparent'
          }}
        >
          Cart
        </button>

        {/* PROFILE */}
        <button
          onClick={() => navigate('/profile')}
          className="btn btn-outline"
          style={{ width: 'auto' }}
        >
          My Profile
        </button>

        {/* LOGOUT */}
        <button
          onClick={handleLogout}
          className="btn btn-black"
          style={{ width: 'auto' }}
        >
          Logout
        </button>
      </div>

    </nav>
  );
};

export default UserNav;
