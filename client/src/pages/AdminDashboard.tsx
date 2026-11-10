import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../api/apiClient';
import ProductList from '../components/ProductList';
import AddProductForm from '../components/AddProductForm';
import Modal from '../components/Modal'; 

const AdminDashboard = () => {
  // PRODUCT STATE
  const [products, setProducts] = useState<any[]>([]);
  const [editingProduct, setEditingProduct] = useState<any>(null);
  const [isAddingNew, setIsAddingNew] = useState(false); 
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  
  // USER STATE
  const [users, setUsers] = useState<any[]>([]);
  const [userPage, setUserPage] = useState(1);
  const [userTotalPages, setUserTotalPages] = useState(1);
  const [userSearch, setUserSearch] = useState('');
  const [userError, setUserError] = useState('');
  const [userSuccess, setUserSuccess] = useState('');

  // TAB STATE
  const [activeTab, setActiveTab] = useState<'products' | 'users' | 'categories'>('products');
  
  const navigate = useNavigate();

  // API CALLS
  const fetchProducts = async (currentPage: number) => {
    try {
      const res = await apiClient.get(`/products?page=${currentPage}&pageSize=9`);
      setProducts(res.data.items);
      setTotalPages(Math.ceil(res.data.totalCount / 9)); 
    } catch (error) {
      console.error("Could not fetch products", error);
    }
  };

  const fetchUsers = async (currentPage: number, searchQuery: string = '') => {
    try {
      const res = await apiClient.get(`/admin/users?page=${currentPage}&pageSize=10&search=${searchQuery}`);
      setUsers(res.data.items);
      setUserTotalPages(Math.ceil(res.data.totalCount / 10));
    } catch (error) {
      console.error("Could not fetch users", error);
    }
  };

  useEffect(() => {
    if (activeTab === 'products') {
      fetchProducts(page);
    }
  }, [page, activeTab]);

  // Debounce for user search
  useEffect(() => {
    if (activeTab === 'users') {
      const delayDebounceFn = setTimeout(() => {
        setUserPage(1);
        fetchUsers(1, userSearch);
      }, 500);
      return () => clearTimeout(delayDebounceFn);
    }
  }, [userSearch, activeTab]);

  useEffect(() => {
    if (activeTab === 'users') {
      fetchUsers(userPage, userSearch);
    }
  }, [userPage]);

  // HANDLERS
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

  const handleDeactivateUser = async (id: number) => {
    if (!window.confirm("Are you sure you want to deactivate this user?")) return;
    setUserError(''); setUserSuccess('');
    try {
      await apiClient.post(`/admin/users/${id}/deactivate`);
      setUserSuccess("User deactivated successfully.");
      fetchUsers(userPage, userSearch);
      setTimeout(() => setUserSuccess(''), 3000);
    } catch (error: any) {
      setUserError(error.response?.data?.title || "Failed to deactivate user.");
      setTimeout(() => setUserError(''), 4000);
    }
  };

  const handleReactivateUser = async (id: number) => {
    setUserError(''); setUserSuccess('');
    try {
      await apiClient.post(`/admin/users/${id}/reactivate`);
      setUserSuccess("User reactivated successfully.");
      fetchUsers(userPage, userSearch);
      setTimeout(() => setUserSuccess(''), 3000);
    } catch (error: any) {
      setUserError(error.response?.data?.title || "Failed to reactivate user.");
      setTimeout(() => setUserError(''), 4000);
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
        <div style={{ flex: 1, display: 'flex', justifyContent: 'flex-start' }}>
          <h2 style={{ margin: 0, color: 'var(--primary)', fontWeight: '800', letterSpacing: '-0.5px' }}>Admin Console.</h2>
        </div>
        
        <div style={{ display: 'flex', gap: '2rem', alignItems: 'center' }}>
          <button onClick={() => setActiveTab('products')} style={{ background: 'none', border: 'none', fontSize: '1rem', cursor: 'pointer', transition: 'all 0.2s', fontWeight: activeTab === 'products' ? '700' : '500', color: activeTab === 'products' ? 'var(--primary)' : 'var(--text-muted)' }}>Manage Products</button>
          <button onClick={() => setActiveTab('categories')} style={{ background: 'none', border: 'none', fontSize: '1rem', cursor: 'pointer', transition: 'all 0.2s', fontWeight: activeTab === 'categories' ? '700' : '500', color: activeTab === 'categories' ? 'var(--primary)' : 'var(--text-muted)' }}>Manage Categories</button>
          <button onClick={() => setActiveTab('users')} style={{ background: 'none', border: 'none', fontSize: '1rem', cursor: 'pointer', transition: 'all 0.2s', fontWeight: activeTab === 'users' ? '700' : '500', color: activeTab === 'users' ? 'var(--primary)' : 'var(--text-muted)' }}>Manage Users</button>
        </div>

        <div style={{ flex: 1, display: 'flex', justifyContent: 'flex-end', gap: '1rem', alignItems: 'center' }}>
          <button onClick={() => navigate('/profile')} className="btn btn-outline" style={{ width: 'auto' }}>My Profile</button>
          <button onClick={handleLogout} className="btn btn-black" style={{ width: 'auto' }}>Logout</button>
        </div>
      </nav>

      <div className="content-area">
        
        {/* ================= PRODUCTS TAB ================= */}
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
            
            <Modal isOpen={isAddingNew || !!editingProduct} onClose={() => { setIsAddingNew(false); setEditingProduct(null); }} title={editingProduct ? 'Edit Product' : 'Add New Product'} maxWidth="800px">
              <AddProductForm onProductSaved={handleSaveSuccess} initialData={editingProduct} onCancel={() => { setIsAddingNew(false); setEditingProduct(null); }} />
            </Modal>

            <ProductList products={products} isAdmin={true} onDeactivate={handleDeactivate} onReactivate={handleReactivate} onEdit={(product) => { setEditingProduct(product); setIsAddingNew(false); }} currentPage={page} totalPages={totalPages} onPageChange={(newPage) => setPage(newPage)} />
          </>
        )}

        {/* ================= USERS TAB ================= */}
        {activeTab === 'users' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
              <div>
                <h1 style={{ marginBottom: '0.5rem' }}>User Management</h1>
                <p>View, deactivate, and manage user accounts.</p>
              </div>
              <button className="btn btn-primary" style={{ width: 'auto' }}>+ Create Admin</button>
            </div>

            {userError && <div style={{ color: 'var(--danger)', backgroundColor: '#FEE2E2', padding: '1rem', borderRadius: '8px', marginBottom: '1rem' }}>{userError}</div>}
            {userSuccess && <div style={{ color: 'var(--success)', backgroundColor: '#D1FAE5', padding: '1rem', borderRadius: '8px', marginBottom: '1rem' }}>{userSuccess}</div>}

            <input 
              type="text" 
              placeholder="Search users by name or email..." 
              className="form-control" 
              value={userSearch} 
              onChange={(e) => setUserSearch(e.target.value)}
              style={{ marginBottom: '1.5rem', maxWidth: '400px', borderRadius: '50px' }}
            />

            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid var(--border-color)' }}>
                  <tr>
                    <th style={{ padding: '1rem' }}>Name</th>
                    <th style={{ padding: '1rem' }}>Email</th>
                    <th style={{ padding: '1rem' }}>Role</th>
                    <th style={{ padding: '1rem' }}>Status</th>
                    <th style={{ padding: '1rem', textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.length === 0 ? (
                    <tr><td colSpan={5} style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>No users found.</td></tr>
                  ) : (
                    users.map((u: any) => (
                      <tr key={u.userId} style={{ borderBottom: '1px solid var(--border-color)' }}>
                        <td style={{ padding: '1rem' }}>{u.firstName} {u.secondName}</td>
                        <td style={{ padding: '1rem', color: 'var(--text-muted)' }}>{u.email}</td>
                        <td style={{ padding: '1rem' }}>
                          <span style={{ padding: '0.25rem 0.75rem', borderRadius: '999px', fontSize: '0.75rem', fontWeight: 'bold', backgroundColor: u.role === 'SuperUser' ? '#E0E7FF' : '#F1F5F9', color: u.role === 'SuperUser' ? '#3730A3' : '#475569' }}>
                            {u.role}
                          </span>
                        </td>
                        <td style={{ padding: '1rem' }}>
                          <span style={{ color: u.isActive ? 'var(--success)' : 'var(--danger)', fontWeight: 'bold' }}>
                            {u.isActive ? 'Active' : 'Deactivated'}
                          </span>
                        </td>
                        <td style={{ padding: '1rem', textAlign: 'right' }}>
                          {u.isActive ? (
                            <button onClick={() => handleDeactivateUser(u.userId)} className="btn btn-outline" style={{ width: 'auto', color: 'var(--danger)', borderColor: 'var(--danger)', padding: '0.5rem 1rem', fontSize: '0.85rem' }}>Deactivate</button>
                          ) : (
                            <button onClick={() => handleReactivateUser(u.userId)} className="btn btn-outline" style={{ width: 'auto', color: 'var(--success)', borderColor: 'var(--success)', padding: '0.5rem 1rem', fontSize: '0.85rem' }}>Reactivate</button>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '1rem', marginTop: '2rem' }}>
              <button disabled={userPage === 1} onClick={() => setUserPage(userPage - 1)} className="btn btn-outline" style={{ width: 'auto', opacity: userPage === 1 ? 0.5 : 1 }}>Previous</button>
              <span style={{ fontWeight: '600', color: 'var(--text-muted)' }}>Page {userPage} of {userTotalPages || 1}</span>
              <button disabled={userPage >= userTotalPages} onClick={() => setUserPage(userPage + 1)} className="btn btn-outline" style={{ width: 'auto', opacity: userPage >= userTotalPages ? 0.5 : 1 }}>Next</button>
            </div>
          </div>
        )}

        {/* ================= CATEGORIES TAB ================= */}
        {activeTab === 'categories' && (
          <div>
            <h1 style={{ marginBottom: '0.5rem' }}>Categories Management</h1>
            <p>Add, deactivate, and view current categories.</p>
            <div className="card" style={{ marginTop: '2rem', textAlign: 'center', padding: '4rem 2rem' }}>
              <h2 style={{ color: 'var(--text-muted)' }}>Categories Management Coming Soon</h2>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default AdminDashboard;