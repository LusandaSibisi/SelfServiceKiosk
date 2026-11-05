import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../api/apiClient';
import ProductList from '../components/ProductList';
import AddProductForm from '../components/AddProductForm';

const AdminDashboard = () => {
  const [firstName, setFirstName] = useState(''); 
  const [products, setProducts] = useState<any[]>([]);
  
  const [editingProduct, setEditingProduct] = useState<any>(null);
  const [isAddingNew, setIsAddingNew] = useState(false); 
  
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  
  const navigate = useNavigate();

  const fetchProducts = async (currentPage: number) => {
    try {
      const res = await apiClient.get(`/products?page=${currentPage}&pageSize=8`);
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
      } catch (error) {
        console.error("Could not fetch profile", error);
      }
    };
    init();
  }, []);

  useEffect(() => {
    fetchProducts(page);
  }, [page]);

  const handleDeactivate = async (id: number) => {
    if (!window.confirm("Are you sure you want to deactivate this product?")) return;
    try {
      await apiClient.delete(`/products/${id}`);
      fetchProducts(page); 
    } catch (error) {
      console.error("Failed to deactivate", error);
    }
  };

  // NEW: Reactivate Handler
  const handleReactivate = async (id: number) => {
    try {
      await apiClient.post(`/products/${id}/reactivate`);
      fetchProducts(page); // Refresh list to show it's active again
    } catch (error) {
      console.error("Failed to reactivate", error);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('jwtToken');
    navigate('/login');
  };

  const handleSaveSuccess = () => {
    setIsAddingNew(false);
    setEditingProduct(null);
    fetchProducts(page);
  };

    return (
    <div className="dashboard-layout">
      <nav className="navbar">
        <h2 style={{ margin: 0, color: 'var(--text-main)', fontWeight: '800', letterSpacing: '-0.5px' }}>Admin Console.</h2>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <button onClick={() => navigate('/profile')} className="btn btn-outline" style={{ width: 'auto' }}>My Profile</button>
          <button onClick={handleLogout} className="btn btn-black" style={{ width: 'auto' }}>Logout</button>
        </div>
      </nav>

      <div className="content-area">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3rem' }}>
          <div>
            <h1 style={{ marginBottom: '0.5rem' }}>Product Management</h1>
            <p>Manage inventory and product details.</p>
          </div>
          
          {!isAddingNew && !editingProduct && (
            <button onClick={() => setIsAddingNew(true)} className="btn btn-primary" style={{ width: 'auto' }}>
              + Add New Product
            </button>
          )}
        </div>
        
        {(isAddingNew || editingProduct) && (
          <AddProductForm 
            onProductSaved={handleSaveSuccess} 
            initialData={editingProduct}
            onCancel={() => { setIsAddingNew(false); setEditingProduct(null); }}
          />
        )}

        <ProductList 
          products={products} 
          isAdmin={true} 
          onDeactivate={handleDeactivate}
          onReactivate={handleReactivate}
          onEdit={(product) => { setEditingProduct(product); setIsAddingNew(false); }}
          currentPage={page}
          totalPages={totalPages}
          onPageChange={(newPage) => setPage(newPage)}
        />
      </div>
    </div>
  );
};

export default AdminDashboard;