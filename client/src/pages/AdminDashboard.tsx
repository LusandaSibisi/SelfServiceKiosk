import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../api/apiClient';
import ProductList from '../components/ProductList';
import AddProductForm from '../components/AddProductForm';
import Modal from '../components/Modal'; 

const AdminDashboard = () => {
  const [products, setProducts] = useState<any[]>([]);
  
  const [editingProduct, setEditingProduct] = useState<any>(null);
  const [isAddingNew, setIsAddingNew] = useState(false); 
  
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  
  // UPDATED: Added 'categories' to the allowed tab states
  const [activeTab, setActiveTab] = useState<'products' | 'users' | 'categories'>('products');
  
  const navigate = useNavigate();

  const fetchProducts = async (currentPage: number) => {
    try {
      const res = await apiClient.get(`/products?page=${currentPage}&pageSize=9`);
      setProducts(res.data.items);
      setTotalPages(Math.ceil(res.data.totalCount / 9)); 
    } catch (error) {
      console.error("Could not fetch products", error);
    }
  };

  useEffect(() => {
    if (activeTab === 'products') {
      fetchProducts(page);
    }
  }, [page, activeTab]);

  const handleDeactivate = async (id: number) => {
    if (!window.confirm("Are you sure you want to deactivate this product?")) return;
    try {
      await apiClient.delete(`/products/${id}`);
      fetchProducts(page); 
    } catch (error) {
      console.error("Failed to deactivate", error);
    }
  };

  const handleReactivate = async (id: number) => {
    try {
      await apiClient.post(`/products/${id}/reactivate`);
      fetchProducts(page); 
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
        {/* LEFT SIDE */}
        <div style={{ flex: 1, display: 'flex', justifyContent: 'flex-start' }}>
          <h2 style={{ margin: 0, color: 'var(--primary)', fontWeight: '800', letterSpacing: '-0.5px' }}>Admin Console.</h2>
        </div>
        
        {/* CENTER SECTION (The Tabs) - Now perfectly grouped */}
        <div style={{ display: 'flex', gap: '2rem', alignItems: 'center' }}>
          
          <button 
            onClick={() => setActiveTab('products')} 
            style={{ 
              background: 'none', border: 'none', fontSize: '1rem', cursor: 'pointer', transition: 'all 0.2s',
              fontWeight: activeTab === 'products' ? '700' : '500', 
              color: activeTab === 'products' ? 'var(--primary)' : 'var(--text-muted)', 
            }}
          >
            Manage Products
          </button>

          <button 
            onClick={() => setActiveTab('users')} 
            style={{ 
              background: 'none', border: 'none', fontSize: '1rem', cursor: 'pointer', transition: 'all 0.2s',
              fontWeight: activeTab === 'users' ? '700' : '500', 
              color: activeTab === 'users' ? 'var(--primary)' : 'var(--text-muted)', 
            }}
          >
            Manage Users
          </button>
          
          <button 
            onClick={() => setActiveTab('categories')} 
            style={{ 
              background: 'none', border: 'none', fontSize: '1rem', cursor: 'pointer', transition: 'all 0.2s',
              fontWeight: activeTab === 'categories' ? '700' : '500', 
              color: activeTab === 'categories' ? 'var(--primary)' : 'var(--text-muted)', 
            }}
          >
            Manage Categories
          </button>

        
          
        </div>

        {/* RIGHT SIDE */}
        <div style={{ flex: 1, display: 'flex', justifyContent: 'flex-end', gap: '1rem', alignItems: 'center' }}>
          <button onClick={() => navigate('/profile')} className="btn btn-outline" style={{ width: 'auto' }}>My Profile</button>
          <button onClick={handleLogout} className="btn btn-black" style={{ width: 'auto' }}>Logout</button>
        </div>
      </nav>

      <div className="content-area">
        
        {/* PRODUCTS TAB CONTENT */}
        {activeTab === 'products' && (
          <>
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
            
            <Modal 
              isOpen={isAddingNew || !!editingProduct} 
              onClose={() => { setIsAddingNew(false); setEditingProduct(null); }}
              title={editingProduct ? 'Edit Product' : 'Add New Product'}
              maxWidth="800px"
            >
              <AddProductForm 
                onProductSaved={handleSaveSuccess} 
                initialData={editingProduct}
                onCancel={() => { setIsAddingNew(false); setEditingProduct(null); }}
              />
            </Modal>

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
          </>
        )}

        {/* USERS TAB CONTENT (Placeholder) */}
        {activeTab === 'users' && (
          <div>
            <h1 style={{ marginBottom: '0.5rem' }}>User Management</h1>
            <p>View, deactivate, and manage user accounts.</p>
            
            <div className="card" style={{ marginTop: '2rem', textAlign: 'center', padding: '4rem 2rem' }}>
              <h2 style={{ color: 'var(--text-muted)' }}>User Management Coming Soon</h2>
              <p>We are currently building the API endpoints for user management.</p>
            </div>
          </div>
        )}

        {/* CATEGORIES TAB CONTENT (Placeholder) */}
        {activeTab === 'categories' && (
          <div>
            <h1 style={{ marginBottom: '0.5rem' }}>Categories Management</h1>
            <p>Add, deactivate, and view current categories.</p>
            
            <div className="card" style={{ marginTop: '2rem', textAlign: 'center', padding: '4rem 2rem' }}>
              <h2 style={{ color: 'var(--text-muted)' }}>Categories Management Coming Soon</h2>
              <p>We are currently building the API endpoints for categories management.</p>
            </div>
          </div>
        )}

        

      </div>
    </div>
  );
};

export default AdminDashboard;