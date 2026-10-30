import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../api/apiClient';

const getImageUrl = (path: string) => {
  if (!path) return 'https://placehold.co/150x150?text=No+Image';
  if (path.startsWith('http')) return path;
  return `https://localhost:7243${path}`;
};

const AdminDashboard = () => {
  const [firstName, setFirstName] = useState(''); 
  const [products, setProducts] = useState<any[]>([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();

  // Fetch admin profile and all products
  useEffect(() => {
    const fetchData = async () => {
      try {
        const profileRes = await apiClient.get('/profile');
        setFirstName(profileRes.data.firstName);

        // Fetch all products (including inactive ones for the admin)
        const productsRes = await apiClient.get('/products');
        setProducts(productsRes.data.items);
      } catch (error) {
        console.error("Could not fetch data", error);
      }
    };

    fetchData();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('jwtToken');
    navigate('/login');
  };

  const handleImageUpload = async (productId: number, file: File) => {
    setError('');
    setSuccess('');

    // Create a FormData object to send the file
    const formData = new FormData();
    formData.append('file', file); // 'file' must match the property name in your C# DTO

    try {
      const response = await apiClient.post(`/products/${productId}/upload-image`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data', // Tell the backend we are sending a file
        },
      });

      setSuccess(`Image uploaded successfully for product ${productId}!`);
      
      // Update the product list in memory so the new image shows immediately
      setProducts(products.map(p => 
        p.productId === productId ? { ...p, productImage: response.data.imageUrl } : p
      ));

    } catch (err: any) {
      if (err.response?.status === 400) {
        setError(err.response.data.title || 'Invalid file. Must be JPG/PNG and under 5MB.');
      } else {
        setError('Something went wrong during upload.');
      }
    }
  };

  return (
    <div className="dashboard-layout">
      <nav className="navbar">
        <h2 style={{ margin: 0, color: 'var(--black)' }}>Admin Control Center</h2>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button onClick={() => navigate('/profile')} className="btn btn-primary" style={{ width: 'auto' }}>My Profile</button>
          <button onClick={handleLogout} className="btn btn-black">Logout</button>
        </div>
      </nav>

      <div className="content-area">
        <h1>{firstName ? `${firstName}'s Dashboard` : 'Admin Dashboard'}</h1>
        <p>Welcome, Boss! You can manage products and upload images here.</p>

        {/* Show errors or success messages */}
        {error && <div style={{ backgroundColor: '#ffdddd', color: '#d8000c', padding: '10px', borderRadius: '5px', marginBottom: '1rem' }}>{error}</div>}
        {success && <div style={{ backgroundColor: '#dcfce7', color: '#166534', padding: '10px', borderRadius: '5px', marginBottom: '1rem' }}>{success}</div>}

        <div style={{ marginTop: '2rem' }}>
          <h2>Manage Product Images</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '1.5rem', marginTop: '1rem' }}>
            {products.map((product) => (
              <div key={product.productId} className="card" style={{ padding: '1rem', textAlign: 'center' }}>
                
                {/* Display current image */}
                <img 
                  src={getImageUrl(product.productImage)} 
                  alt={product.name} 
                  style={{ width: '100%', height: '150px', objectFit: 'cover', borderRadius: '8px', marginBottom: '1rem' }}
                />
                
                <h3 style={{ fontSize: '1.1rem', marginBottom: '0.5rem' }}>{product.name}</h3>
                
                {/* File Upload Input */}
                <div style={{ marginTop: '1rem', borderTop: '1px solid #eee', paddingTop: '1rem' }}>
                  <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: '0.5rem', fontWeight: 'bold' }}>
                    Upload New Image:
                  </label>
                  <input 
                    type="file" 
                    accept=".jpg, .jpeg, .png" 
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        handleImageUpload(product.productId, file);
                      }
                    }}
                    style={{ fontSize: '0.8rem', width: '100%' }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;