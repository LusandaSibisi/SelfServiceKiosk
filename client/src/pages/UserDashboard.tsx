import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../api/apiClient';
import ProductList from '../components/ProductList';

const UserDashboard = () => {
  const [firstName, setFirstName] = useState(''); 
  const [products, setProducts] = useState<any[]>([]);
  
  // Pagination State
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  
  const navigate = useNavigate();

  const fetchProducts = async (currentPage: number) => {
    try {
      // Using the public endpoint we built earlier. Fetching 6 per page.
      const res = await apiClient.get(`/products/public?page=${currentPage}&pageSize=6`);
      setProducts(res.data.items);
      setTotalPages(Math.ceil(res.data.totalCount / 6));
    } catch (error) {
      console.error("Could not fetch products", error);
    }
  };

  useEffect(() => {
    const init = async () => {
      try {
        const profileRes = await apiClient.get('/profile');
        setFirstName(profileRes.data.firstName);
      } catch (error) {
        console.error("Could not fetch profile", error);
      }
    };
    init();
  }, []);

  useEffect(() => {
    fetchProducts(page);
  }, [page]);

  const handleLogout = () => {
    localStorage.removeItem('jwtToken');
    navigate('/login');
  };

  return (
    <div className="dashboard-layout">
      <nav className="navbar">
        <h2 style={{ margin: 0, color: 'var(--primary-blue)' }}>Kiosk Portal</h2>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button onClick={() => navigate('/profile')} className="btn btn-primary" style={{ width: 'auto' }}>My Profile</button>
          <button onClick={handleLogout} className="btn btn-black">Logout</button>
        </div>
      </nav>

      <div className="content-area">
        <h1>{firstName ? `${firstName}'s Dashboard` : 'User Dashboard'}</h1>
        <p>Browse our latest products below!</p>
        
        <div style={{ marginTop: '2rem' }}>
          <h2>Product Catalogue</h2>
          
          {/* isAdmin is false here, so no edit/delete buttons appear */}
          <ProductList 
            products={products} 
            isAdmin={false} 
            currentPage={page}
            totalPages={totalPages}
            onPageChange={(newPage) => setPage(newPage)}
          />
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;