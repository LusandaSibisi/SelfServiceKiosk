import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../api/apiClient';

const getImageUrl = (path: string) => {
  if (!path) return 'https://placehold.co/150x150?text=No+Image';
  if (path.startsWith('http')) return path;
  return `https://localhost:7243${path}`;
};

const UserDashboard = () => {
  const [message, setMessage] = useState('');
  const [firstName, setFirstName] = useState(''); 
  const [products, setProducts] = useState<any[]>([]); // State for products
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

    const fetchProducts = async () => {
      try {
        // Fetching from Category 1 as an example
        const response = await apiClient.get('/products/category/1');
        setProducts(response.data.items);
      } catch (error) {
        console.error("Could not fetch products", error);
      }
    };

    fetchProfile();
    fetchProducts();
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
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button onClick={() => navigate('/profile')} className="btn btn-primary" style={{ width: 'auto' }}>My Profile</button>
          <button onClick={handleLogout} className="btn btn-black">Logout</button>
        </div>
      </nav>

      <div className="content-area">
        <h1>{firstName ? `${firstName}'s Dashboard` : 'User Dashboard'}</h1>
        
        {/* PRODUCT LISTING SECTION */}
        <div style={{ marginTop: '2rem' }}>
          <h2>Catalogue</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1.5rem', marginTop: '1rem' }}>
            {products.length === 0 ? (
              <p>No products found in this category.</p>
            ) : (
              products.map((product) => (
                <div key={product.productId} className="card" style={{ padding: '1rem', textAlign: 'center' }}>
                  {/* HERE IS WHERE WE DISPLAY THE IMAGE */}
                  <img 
                    src={getImageUrl(product.productImage)} 
                    alt={product.name} 
                    style={{ width: '100%', height: '150px', objectFit: 'cover', borderRadius: '8px', marginBottom: '1rem' }}
                  />
                  <h3 style={{ fontSize: '1.1rem', marginBottom: '0.5rem' }}>{product.name}</h3>
                  <p style={{ color: 'var(--primary-blue)', fontWeight: 'bold', fontSize: '1.2rem' }}>
                    R {product.price.toFixed(2)}
                  </p>
                  {product.inStock ? (
                    <span style={{ color: 'green', fontSize: '0.9rem', fontWeight: 'bold' }}>In Stock</span>
                  ) : (
                    <span style={{ color: 'red', fontSize: '0.9rem', fontWeight: 'bold' }}>Out of Stock</span>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        <div className="card" style={{ maxWidth: '100%', marginTop: '2rem' }}>
          <h2>API Test Zone</h2>
          <button onClick={testProtectedEndpoint} className="btn btn-primary" style={{ width: 'auto' }}>
            Test Protected API Call
          </button>
          {message && <p style={{ color: 'green', marginTop: '10px', fontWeight: 'bold' }}>{message}</p>}
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;