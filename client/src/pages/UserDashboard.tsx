import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../api/apiClient';
import ProductList, { getImageUrl } from '../components/ProductList';
import Wallet from '../components/Wallet';
import Modal from '../components/Modal';
import { formatZAR } from '../utils/formatCurrency';

const UserDashboard = () => {
  const [firstName, setFirstName] = useState(''); 
  const [products, setProducts] = useState<any[]>([]);
  const [balance, setBalance] = useState(0);
  const [activeTab, setActiveTab] = useState<'catalogue' | 'wallet'>('catalogue');
  
  // NEW: Search state
  const [searchTerm, setSearchTerm] = useState('');

  const [selectedProduct, setSelectedProduct] = useState<any>(null); 
  
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  
  const navigate = useNavigate();

  const fetchProducts = async (currentPage: number, searchQuery: string = '') => {
    try {
      // UPDATED: Added search query to the API call
      const res = await apiClient.get(`/products/public?page=${currentPage}&pageSize=9&search=${searchQuery}`);
      setProducts(res.data.items);
      setTotalPages(Math.ceil(res.data.totalCount / 9));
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

  // NEW: Debounce logic for search
  useEffect(() => {
    if (activeTab === 'catalogue') {
      const delayDebounceFn = setTimeout(() => {
        setPage(1); // Reset to page 1 when searching
        fetchProducts(1, searchTerm);
      }, 500);
      return () => clearTimeout(delayDebounceFn);
    }
  }, [searchTerm, activeTab]);

  useEffect(() => {
    if (activeTab === 'catalogue') {
      fetchProducts(page, searchTerm);
    }
  }, [page]);

  const handleLogout = () => {
    localStorage.removeItem('jwtToken');
    navigate('/login');
  };

  return (
    <div className="dashboard-layout">
      <nav className="navbar">
        <h2 style={{ margin: 0, color: 'var(--primary)', fontWeight: '800', letterSpacing: '-0.5px' }}>Kiosk.</h2>
        
        <div style={{ display: 'flex', gap: '2rem', alignItems: 'center', marginLeft: '7rem' }}>
          <button onClick={() => setActiveTab('catalogue')} style={{ background: 'none', border: 'none', fontSize: '1rem', fontWeight: activeTab === 'catalogue' ? '700' : '500', color: activeTab === 'catalogue' ? 'var(--primary)' : 'var(--text-muted)', cursor: 'pointer' }}>Catalogue</button>
          <button onClick={() => setActiveTab('wallet')} style={{ background: 'none', border: 'none', fontSize: '1rem', fontWeight: activeTab === 'wallet' ? '700' : '500', color: activeTab === 'wallet' ? 'var(--primary)' : 'var(--text-muted)', cursor: 'pointer' }}>Wallet</button>
        </div>

        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <span style={{ fontWeight: 'bold', color: 'var(--text-main)', marginRight: '1rem' }}>Balance: {formatZAR(balance)}</span>
          <button onClick={() => navigate('/profile')} className="btn btn-outline" style={{ width: 'auto' }}>My Profile</button>
          <button onClick={handleLogout} className="btn btn-black" style={{ width: 'auto' }}>Logout</button>
        </div>
      </nav>

      <div className="content-area">
        
        {activeTab === 'catalogue' && balance === 0 && (
          <div style={{ backgroundColor: '#FEF3C7', border: '1px solid #F59E0B', color: '#92400E', padding: '1.5rem', borderRadius: '12px', marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h3 style={{ margin: 0, color: '#92400E' }}>Welcome, {firstName || 'User'}! You need funds to shop.</h3>
              <p style={{ margin: 0, color: '#B45309' }}>Please add funds to your wallet to start buying products.</p>
            </div>
            <button onClick={() => setActiveTab('wallet')} className="btn btn-primary" style={{ width: 'auto', backgroundColor: '#F59E0B' }}>Fund Account</button>
          </div>
        )}

        {activeTab === 'catalogue' && (
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3rem', flexWrap: 'wrap', gap: '1rem' }}>
              <h1 style={{ margin: 0 }}>Browse Catalogue</h1>
              
              {/* NEW: Search Bar */}
              <input 
                type="text" 
                placeholder="Search products..." 
                className="form-control"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{ width: '300px', borderRadius: '50px', padding: '0.75rem 1.5rem' }}
              />
            </div>
            
            <ProductList 
              products={products} 
              isAdmin={false} 
              onProductClick={(product) => setSelectedProduct(product)}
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

      {/* IMMERSIVE PRODUCT DETAILS MODAL (iStore Style) */}
      <Modal 
        isOpen={!!selectedProduct} 
        onClose={() => setSelectedProduct(null)}
        title=""
        maxWidth="1100px"
      >
        {selectedProduct && (
          <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '4rem', padding: '1rem' }}>
            
            <div style={{ backgroundColor: '#F8FAFC', borderRadius: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '3rem', minHeight: '500px' }}>
              <img src={getImageUrl(selectedProduct.productImage)} alt={selectedProduct.name} style={{ width: '100%', maxHeight: '500px', objectFit: 'contain' }} />
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
              <span style={{ display: 'inline-block', padding: '0.5rem 1rem', borderRadius: '999px', fontSize: '0.9rem', fontWeight: 'bold', marginBottom: '1.5rem', alignSelf: 'flex-start', backgroundColor: selectedProduct.inStock ? '#D1FAE5' : '#FEE2E2', color: selectedProduct.inStock ? '#065F46' : '#991B1B' }}>
                {selectedProduct.inStock ? 'In Stock' : 'Out of Stock'}
              </span>

              <h1 style={{ marginBottom: '1rem', fontSize: '3rem', fontWeight: '800', lineHeight: '1.1', color: 'var(--text-main)' }}>
                {selectedProduct.name}
              </h1>
              
              <h2 style={{ color: 'var(--text-main)', marginBottom: '2rem', fontSize: '2.5rem', fontWeight: '600' }}>
                {formatZAR(selectedProduct.price)}
              </h2>
              
              <p style={{ fontSize: '1.2rem', lineHeight: '1.7', marginBottom: '3rem', color: 'var(--text-muted)' }}>
                {selectedProduct.description || "No description available for this product."}
              </p>
              
              <button className="btn btn-primary" style={{ width: '100%', padding: '1.5rem 2rem', fontSize: '1.4rem', borderRadius: '50px', opacity: 0.5, cursor: 'not-allowed', boxShadow: '0 10px 25px rgba(79, 70, 229, 0.2)' }} disabled>
                Add to Cart (Coming Soon)
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default UserDashboard;