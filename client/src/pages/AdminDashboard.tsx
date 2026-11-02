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
      const res = await apiClient.get(`/products?page=${currentPage}&pageSize=6`);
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
        <h2 style={{ margin: 0, color: 'var(--black)' }}>Admin Control Center</h2>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button onClick={() => navigate('/profile')} className="btn btn-primary" style={{ width: 'auto' }}>My Profile</button>
          <button onClick={handleLogout} className="btn btn-black">Logout</button>
        </div>
      </nav>

      <div className="content-area">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h1>{firstName ? `${firstName}'s Dashboard` : 'Admin Dashboard'}</h1>
          
          {!isAddingNew && !editingProduct && (
            <button onClick={() => setIsAddingNew(true)} className="btn btn-primary" style={{ width: 'auto' }}>
              ➕ Add New Product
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

        <div style={{ marginTop: '2rem' }}>
          <h2>Product Catalogue (Manage)</h2>
          <ProductList 
            products={products} 
            isAdmin={true} 
            onDeactivate={handleDeactivate}
            onReactivate={handleReactivate} // <-- Passed down here
            onEdit={(product) => { setEditingProduct(product); setIsAddingNew(false); }}
            currentPage={page}
            totalPages={totalPages}
            onPageChange={(newPage) => setPage(newPage)}
          />
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;