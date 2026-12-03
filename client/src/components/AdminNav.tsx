import { useNavigate, useLocation } from 'react-router-dom';
// import Profile from './pages/Profile';

const AdminNav = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // Helper to check if we are on a specific main page
  const isMainPage = location.pathname === '/admin';
  
  // Helper to check if we are on a specific tab within the main admin page
  const isActiveTab = (tabName: string) => {
    const searchParams = new URLSearchParams(location.search);
    const currentTab = searchParams.get('tab') || 'products'; // default to products
    return isMainPage && currentTab === tabName;
  };

  // Helper to check if we are on the standalone pages
  const isActivePage = (path: string) => location.pathname === path;

  const handleLogout = () => {
    localStorage.removeItem('jwtToken');
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div style={{ flex: 1, display: 'flex', justifyContent: 'flex-start' }}>
        <h2 
          onClick={() => navigate('/admin?tab=products')} 
          style={{ margin: 0, color: 'var(--primary)', fontWeight: '800', letterSpacing: '-0.5px', cursor: 'pointer' }}
        >
          Admin Console.
        </h2>
      </div>
      
      <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
        <button 
          onClick={() => navigate('/admin?tab=products')} 
          style={{ background: 'none', border: 'none', fontSize: '1rem', cursor: 'pointer', transition: 'all 0.2s', fontWeight: isActiveTab('products') ? '700' : '500', color: isActiveTab('products') ? 'var(--primary)' : 'var(--text-muted)' }}
        >
          Manage Products
        </button>
        
        <button 
          onClick={() => navigate('/admin?tab=categories')} 
          style={{ background: 'none', border: 'none', fontSize: '1rem', cursor: 'pointer', transition: 'all 0.2s', fontWeight: isActiveTab('categories') ? '700' : '500', color: isActiveTab('categories') ? 'var(--primary)' : 'var(--text-muted)' }}
        >
          Manage Categories
        </button>

        <button 
          onClick={() => navigate('/admin?tab=users')} 
          style={{ background: 'none', border: 'none', fontSize: '1rem', cursor: 'pointer', transition: 'all 0.2s', fontWeight: isActiveTab('users') ? '700' : '500', color: isActiveTab('users') ? 'var(--primary)' : 'var(--text-muted)' }}
        >
          Manage Users
        </button>

        {/* FIXED: Changed isActiveTab to isActivePage for the color property */}
        <button 
          onClick={() => navigate('/admin/stock-purchases')} 
          style={{ background: 'none', border: 'none', fontSize: '1rem', cursor: 'pointer', transition: 'all 0.2s', fontWeight: isActivePage('/admin/stock-purchases') ? '700' : '500', color: isActivePage('/admin/stock-purchases') ? 'var(--primary)' : 'var(--text-muted)' }}
        >
          Stock Purchases
        </button>
        
        {/* FIXED: Removed the hyphen from 'admin-orders' and changed isActiveTab to isActivePage for both properties */}
        <button 
          onClick={() => navigate('/admin/adminorders')} 
          style={{ background: 'none', border: 'none', fontSize: '1rem', cursor: 'pointer', transition: 'all 0.2s', fontWeight: isActivePage('/admin/adminorders') ? '700' : '500', color: isActivePage('/admin/adminorders') ? 'var(--primary)' : 'var(--text-muted)' }}
        >
          Orders
        </button>

        <button 
          onClick={() => navigate('/admin/assisted-checkout')} 
          style={{ 
            background: 'none', border: 'none', fontSize: '1rem', cursor: 'pointer', transition: 'all 0.2s',
            fontWeight: isActivePage('/admin/assisted-checkout') ? '700' : '500',
            color: isActivePage('/admin/assisted-checkout') ? 'var(--primary)' : 'var(--text-muted)' 
          }}
        >
          Assisted Checkout
        </button>

      </div>

      <div style={{ flex: 1, display: 'flex', justifyContent: 'flex-end', gap: '1rem', alignItems: 'center' }}>
        <button onClick={() => navigate('/profile')} className="btn btn-outline" style={{ width: 'auto' }}>My Profile</button>
        <button onClick={handleLogout} className="btn btn-black" style={{ width: 'auto' }}>Logout</button>
      </div>
    </nav>
  );
};

export default AdminNav;