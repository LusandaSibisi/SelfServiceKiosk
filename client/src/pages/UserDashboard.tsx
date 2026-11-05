import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../api/apiClient';
import ProductList from '../components/ProductList';
import Wallet from '../components/Wallet';
import { formatZAR } from '../utils/formatCurrency';

const UserDashboard = () => {
  const [firstName, setFirstName] = useState(''); 
  const [products, setProducts] = useState<any[]>([]);
  const [balance, setBalance] = useState(0);
  const [activeTab, setActiveTab] = useState<'catalogue' | 'wallet'>('catalogue');
  
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  
  const navigate = useNavigate();

  const fetchProducts = async (currentPage: number) => {
    try {
      const res = await apiClient.get(`/products/public?page=${currentPage}&pageSize=8`);
      setProducts(res.data.items);
      setTotalPages(Math.ceil(res.data.totalCount / 8));
    } catch (error) {
      console.error("Could not fetch products", error);
    }
  };

  useEffect(() => {
    const init = async () => {
      try {
        const profileRes = await apiClient.get('/profile');
        setFirstName(profileRes.data.firstName);
        
        const walletRes = await apiClient.get('/wallet/balance');
        setBalance(walletRes.data.balance);
      } catch (error) {
        console.error("Could not fetch initial data", error);
      }
    };
    init();
  }, []);

  useEffect(() => {
    if (activeTab === 'catalogue') {
      fetchProducts(page);
    }
  }, [page, activeTab]);

  const handleLogout = () => {
    localStorage.removeItem('jwtToken');
    navigate('/login');
  };

  return (
    <div className="dashboard-layout">
      <nav className="navbar">
        <h2 style={{ margin: 0, color: 'var(--primary)', fontWeight: '800', letterSpacing: '-0.5px' }}>Kiosk.</h2>
        
        {/* Navbar Tabs */}
        <div style={{ display: 'flex', gap: '2rem', alignItems: 'center' }}>
          <button 
            onClick={() => setActiveTab('catalogue')} 
            style={{ background: 'none', border: 'none', fontSize: '1rem', fontWeight: activeTab === 'catalogue' ? '700' : '500', color: activeTab === 'catalogue' ? 'var(--primary)' : 'var(--text-muted)', cursor: 'pointer' }}
          >
            Catalogue
          </button>
          <button 
            onClick={() => setActiveTab('wallet')} 
            style={{ background: 'none', border: 'none', fontSize: '1rem', fontWeight: activeTab === 'wallet' ? '700' : '500', color: activeTab === 'wallet' ? 'var(--primary)' : 'var(--text-muted)', cursor: 'pointer' }}
          >
            Wallet
          </button>
        </div>

        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <span style={{ fontWeight: 'bold', color: 'var(--text-main)', marginRight: '1rem' }}>
            Balance: {formatZAR(balance)}
          </span>
          <button onClick={() => navigate('/profile')} className="btn btn-outline" style={{ width: 'auto' }}>My Profile</button>
          <button onClick={handleLogout} className="btn btn-black" style={{ width: 'auto' }}>Logout</button>
        </div>
      </nav>

      <div className="content-area">
        
        {/* First-Time User Prompt */}
        {activeTab === 'catalogue' && balance === 0 && (
          <div style={{ backgroundColor: '#FEF3C7', border: '1px solid #F59E0B', color: '#92400E', padding: '1.5rem', borderRadius: '12px', marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h3 style={{ margin: 0, color: '#92400E' }}>Welcome, {firstName || 'User'}! You need funds to shop.</h3>
              <p style={{ margin: 0, color: '#B45309' }}>Please add funds to your wallet to start buying products.</p>
            </div>
            <button onClick={() => setActiveTab('wallet')} className="btn btn-primary" style={{ width: 'auto', backgroundColor: '#F59E0B' }}>
              Fund Account
            </button>
          </div>
        )}

        {activeTab === 'catalogue' && (
          <>
            <div style={{ marginBottom: '3rem' }}>
              <h1>Browse Catalogue</h1>
            </div>
            <ProductList 
              products={products} 
              isAdmin={false} 
              currentPage={page}
              totalPages={totalPages}
              onPageChange={(newPage) => setPage(newPage)}
            />
          </>
        )}

        {activeTab === 'wallet' && (
          <>
            <div style={{ marginBottom: '2rem' }}>
              <h1>My Wallet</h1>
            </div>
            <Wallet />
          </>
        )}

      </div>
    </div>
  );
};

export default UserDashboard;