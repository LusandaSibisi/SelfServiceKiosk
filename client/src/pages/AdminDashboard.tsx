import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FiSearch } from 'react-icons/fi';
import apiClient from '../api/apiClient';
import ProductList from '../components/ProductList';
import AddProductForm from '../components/AddProductForm';
import AdminNav from '../components/AdminNav';
import Modal from '../components/Modal'; 
import PageLayout from '../components/PageLayout';

const AdminDashboard = () => {
  const [searchParams] = useSearchParams();

  // --- PRODUCT STATE ---
  const [products, setProducts] = useState<any[]>([]);
  const [editingProduct, setEditingProduct] = useState<any>(null);
  const [isAddingNew, setIsAddingNew] = useState(false); 
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  
  // --- PRODUCT FILTER/SEARCH STATE ---
  const [productSearch, setProductSearch] = useState('');
  const [filterCategoryId, setFilterCategoryId] = useState('');
  const [filterMaxStock, setFilterMaxStock] = useState('');
  const [categoriesList, setCategoriesList] = useState<any[]>([]);
  
  // --- USER STATE ---
  const [users, setUsers] = useState<any[]>([]);
  const [userPage, setUserPage] = useState(1);
  const [userTotalPages, setUserTotalPages] = useState(1);
  const [userSearch, setUserSearch] = useState('');
  const [userError, setUserError] = useState('');
  const [userSuccess, setUserSuccess] = useState('');

  // --- CATEGORY STATE ---
  const [categories, setCategories] = useState<any[]>([]);
  const [categoryPage, setCategoryPage] = useState(1);
  const [categoryTotalPages, setCategoryTotalPages] = useState(1);
  const [categorySearch, setCategorySearch] = useState('');
  const [isAddingCategory, setIsAddingCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [categoryError, setCategoryError] = useState('');
  const [categorySuccess, setCategorySuccess] = useState('');

  // --- CONFIRMATION MODAL STATE ---
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);
  const [confirmData, setConfirmData] = useState<{ 
    type: 'product' | 'user' | 'category', 
    id: number, 
    action: 'deactivate' | 'reactivate', 
    name: string 
  } | null>(null);
  const [isProcessingConfirm, setIsProcessingConfirm] = useState(false);

  // --- TAB STATE ---
  const [activeTab, setActiveTab] = useState<'products' | 'users' | 'categories'>('products');

  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam === 'categories' || tabParam === 'users') {
      setActiveTab(tabParam);
    } else {
      setActiveTab('products');
    }
  }, [searchParams]);

  // ==========================================
  // API CALLS
  // ==========================================
  const fetchDropdownCategories = async () => {
    try {
      const res = await apiClient.get('/categories?pageSize=100');
      setCategoriesList(res.data.items);
    } catch (error) {
      console.error("Could not fetch categories for dropdown", error);
    }
  };

  const fetchProducts = async (currentPage: number, searchQuery: string = '', catId: string = '', maxStockVal: string = '') => {
    try {
      let url = `/products?page=${currentPage}&pageSize=9&search=${searchQuery}`;
      if (catId) url += `&categoryId=${catId}`;
      if (maxStockVal) url += `&maxStock=${maxStockVal}`; 

      const res = await apiClient.get(url);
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

  const fetchCategories = async (currentPage: number, searchQuery: string = '') => {
    try {
      const res = await apiClient.get(`/categories?page=${currentPage}&pageSize=10&includeInactive=true&search=${searchQuery}`);
      setCategories(res.data.items);
      setCategoryTotalPages(Math.ceil(res.data.totalCount / 10));
    } catch (error) {
      console.error("Could not fetch categories", error);
    }
  };

  // ==========================================
  // EFFECTS & DEBOUNCE
  // ==========================================
  useEffect(() => {
    fetchDropdownCategories();
  }, []);

  useEffect(() => {
    if (activeTab === 'products') {
      const delayDebounceFn = setTimeout(() => {
        setPage(1);
        fetchProducts(1, productSearch, filterCategoryId, filterMaxStock);
      }, 500);
      return () => clearTimeout(delayDebounceFn);
    }
  }, [productSearch, filterCategoryId, filterMaxStock, activeTab]);

  useEffect(() => {
    if (activeTab === 'products') fetchProducts(page, productSearch, filterCategoryId, filterMaxStock);
  }, [page]);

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
    if (activeTab === 'users') fetchUsers(userPage, userSearch);
  }, [userPage]);

  useEffect(() => {
    if (activeTab === 'categories') {
      const delayDebounceFn = setTimeout(() => {
        setCategoryPage(1);
        fetchCategories(1, categorySearch);
      }, 500);
      return () => clearTimeout(delayDebounceFn);
    }
  }, [categorySearch, activeTab]);

  useEffect(() => {
    if (activeTab === 'categories') fetchCategories(categoryPage, categorySearch);
  }, [categoryPage]);

  // ==========================================
  // MODAL HANDLERS
  // ==========================================
  const promptProductAction = (id: number, action: 'deactivate' | 'reactivate') => {
    const product = products.find(p => p.productId === id);
    setConfirmData({ type: 'product', id, action, name: product?.name || 'this product' });
    setConfirmModalOpen(true);
  };

  const promptUserAction = (user: any, action: 'deactivate' | 'reactivate') => {
    setConfirmData({ type: 'user', id: user.userId, action, name: `${user.firstName} ${user.secondName}` });
    setConfirmModalOpen(true);
  };

  const promptCategoryAction = (category: any, action: 'deactivate' | 'reactivate') => {
    setConfirmData({ type: 'category', id: category.categoryId, action, name: category.name });
    setConfirmModalOpen(true);
  };

  const executeConfirmAction = async () => {
    if (!confirmData) return;
    setIsProcessingConfirm(true);
    
    // Clear previous messages
    setUserError(''); setUserSuccess('');
    setCategoryError(''); setCategorySuccess('');

    try {
      if (confirmData.type === 'product') {
        if (confirmData.action === 'deactivate') {
          await apiClient.delete(`/products/${confirmData.id}`);
        } else {
          await apiClient.post(`/products/${confirmData.id}/reactivate`);
        }
        fetchProducts(page, productSearch, filterCategoryId, filterMaxStock); 
      } 
      else if (confirmData.type === 'user') {
        if (confirmData.action === 'deactivate') {
          await apiClient.post(`/admin/users/${confirmData.id}/deactivate`);
        } else {
          await apiClient.post(`/admin/users/${confirmData.id}/reactivate`);
        }
        setUserSuccess(`User ${confirmData.action}d successfully.`);
        fetchUsers(userPage, userSearch);
        setTimeout(() => setUserSuccess(''), 3000);
      } 
      else if (confirmData.type === 'category') {
        if (confirmData.action === 'deactivate') {
          await apiClient.post(`/categories/${confirmData.id}/deactivate`);
        } else {
          await apiClient.post(`/categories/${confirmData.id}/reactivate`);
        }
        setCategorySuccess(`Category ${confirmData.action}d successfully.`);
        fetchCategories(categoryPage, categorySearch);
        setTimeout(() => setCategorySuccess(''), 3000);
      }

      setConfirmModalOpen(false);
    } catch (error: any) {
      const errorMsg = error.response?.data?.title || `Failed to ${confirmData.action} ${confirmData.type}.`;
      if (confirmData.type === 'user') setUserError(errorMsg);
      if (confirmData.type === 'category') setCategoryError(errorMsg);
    } finally {
      setIsProcessingConfirm(false);
    }
  };

  // ==========================================
  // OTHER HANDLERS
  // ==========================================
  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setCategoryError(''); setCategorySuccess('');
    if (!newCategoryName.trim()) { setCategoryError('Category name is required.'); return; }
    try {
      await apiClient.post('/categories', { name: newCategoryName.trim() });
      setCategorySuccess('Category created successfully!');
      setNewCategoryName('');
      setIsAddingCategory(false);
      fetchCategories(categoryPage, categorySearch);
      fetchDropdownCategories();
      setTimeout(() => setCategorySuccess(''), 3000);
    } catch (error: any) {
      setCategoryError(error.response?.data?.title || "Failed to create category.");
    }
  };

  const handleSaveSuccess = () => {
    setIsAddingNew(false);
    setEditingProduct(null);
    fetchProducts(page, productSearch, filterCategoryId, filterMaxStock);
  };

  // DETERMINE WHICH TOAST TO SHOW
  const activeToast = userError || categoryError || userSuccess || categorySuccess;
  const isSuccess = !!userSuccess || !!categorySuccess;

  return (
    <div className="dashboard-layout">
      <AdminNav />

      <div className="content-area">
        
        {/* ================= PRODUCTS TAB ================= */}
        {activeTab === 'products' && (
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3rem', flexWrap: 'wrap', gap: '1rem' }}>
              <div>
                <h1 style={{ marginBottom: '0.5rem' }}>Product Management</h1>
                <p>Manage inventory and product details.</p>
              </div>
              
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', backgroundColor: 'var(--white)', padding: '0.5rem', borderRadius: '50px', boxShadow: 'var(--shadow)', border: '1px solid var(--border-color)' }}>
                <input type="text" placeholder="Search products..." className="form-control" value={productSearch} onChange={(e) => setProductSearch(e.target.value)} style={{ width: '200px', border: 'none', boxShadow: 'none', background: 'transparent' }} />
                <div style={{ width: '1px', height: '24px', backgroundColor: 'var(--border-color)' }}></div>
                <select className="form-control" value={filterCategoryId} onChange={(e) => setFilterCategoryId(e.target.value)} style={{ width: '160px', border: 'none', boxShadow: 'none', background: 'transparent', cursor: 'pointer' }}>
                  <option value="">All Categories</option>
                  {categoriesList.map((c: any) => (
                    <option key={c.categoryId} value={c.categoryId}>{c.name}</option>
                  ))}
                </select>
                <div style={{ width: '1px', height: '24px', backgroundColor: 'var(--border-color)' }}></div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0 0.5rem' }}>
                  <FiSearch style={{ color: 'var(--text-muted)', fontSize: '1.2rem' }} />
                  <input type="number" placeholder="Low Stock..." className="form-control" value={filterMaxStock} onChange={(e) => setFilterMaxStock(e.target.value)} style={{ width: '100px', border: 'none', boxShadow: 'none', background: 'transparent', padding: '0.5rem 0' }} min="0" />
                </div>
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

            <ProductList 
              products={products} 
              isAdmin={true} 
              onDeactivate={(id) => promptProductAction(id, 'deactivate')} 
              onReactivate={(id) => promptProductAction(id, 'reactivate')} 
              onEdit={(product) => { setEditingProduct(product); setIsAddingNew(false); }} 
              currentPage={page} 
              totalPages={totalPages} 
              onPageChange={(newPage) => setPage(newPage)} 
            />
          </>
        )}

        {/* ================= CATEGORIES TAB ================= */}
        {activeTab === 'categories' && (
          <PageLayout
            pagination={
              <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '1rem' }}>
                <button disabled={categoryPage === 1} onClick={() => setCategoryPage(categoryPage - 1)} className="btn btn-outline" style={{ width: 'auto', opacity: categoryPage === 1 ? 0.5 : 1 }}>Previous</button>
                <span style={{ fontWeight: '600', color: 'var(--text-muted)' }}>Page {categoryPage} of {categoryTotalPages || 1}</span>
                <button disabled={categoryPage >= categoryTotalPages} onClick={() => setCategoryPage(categoryPage + 1)} className="btn btn-outline" style={{ width: 'auto', opacity: categoryPage >= categoryTotalPages ? 0.5 : 1 }}>Next</button>
              </div>
            }
          >
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                  <h1 style={{ marginBottom: '0.5rem' }}>Categories Management</h1>
                  <p>Add, deactivate, and view current categories.</p>
                </div>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                  <input type="text" placeholder="Search categories..." className="form-control" value={categorySearch} onChange={(e) => setCategorySearch(e.target.value)} style={{ width: '300px', borderRadius: '50px', padding: '0.75rem 1.5rem' }} />
                  <button onClick={() => setIsAddingCategory(true)} className="btn btn-primary" style={{ width: 'auto' }}>+ Add Category</button>
                </div>
              </div>

              {/* Inline Alerts Removed */}

              <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                  <thead style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid var(--border-color)' }}>
                    <tr>
                      <th style={{ padding: '1rem' }}>Category Name</th>
                      <th style={{ padding: '1rem' }}>Status</th>
                      <th style={{ padding: '1rem', textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {categories.length === 0 ? (
                      <tr><td colSpan={3} style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>No categories found.</td></tr>
                    ) : (
                      categories.map((c: any) => (
                        <tr key={c.categoryId} style={{ borderBottom: '1px solid var(--border-color)' }}>
                          <td style={{ padding: '1rem', fontWeight: '500' }}>{c.name}</td>
                          <td style={{ padding: '1rem' }}>
                            <span style={{ color: c.isActive ? 'var(--success)' : 'var(--danger)', fontWeight: 'bold' }}>{c.isActive ? 'Active' : 'Deactivated'}</span>
                          </td>
                          <td style={{ padding: '1rem', textAlign: 'right' }}>
                            {c.isActive ? (
                              <button onClick={() => promptCategoryAction(c, 'deactivate')} className="btn btn-outline" style={{ width: 'auto', color: 'var(--danger)', borderColor: 'var(--danger)', padding: '0.5rem 1rem', fontSize: '0.85rem' }}>Deactivate</button>
                            ) : (
                              <button onClick={() => promptCategoryAction(c, 'reactivate')} className="btn btn-outline" style={{ width: 'auto', color: 'var(--success)', borderColor: 'var(--success)', padding: '0.5rem 1rem', fontSize: '0.85rem' }}>Reactivate</button>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              <Modal isOpen={isAddingCategory} onClose={() => setIsAddingCategory(false)} title="Add New Category">
                <form onSubmit={handleCreateCategory}>
                  <div className="form-group">
                    <label style={{ display: 'block', marginBottom: '0.5rem', marginLeft: '15px' }}>Category Name *</label>
                    <input type="text" className="form-control" value={newCategoryName} onChange={(e) => setNewCategoryName(e.target.value)} placeholder="e.g. Electronics" maxLength={50} required />
                  </div>
                  <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
                    <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Create Category</button>
                    <button type="button" onClick={() => setIsAddingCategory(false)} className="btn btn-outline" style={{ width: '100%' }}>Cancel</button>
                  </div>
                </form>
              </Modal>
            </div>
          </PageLayout>
        )}

        {/* ================= USERS TAB ================= */}
        {activeTab === 'users' && (
          <PageLayout
            pagination={
              <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '1rem' }}>
                <button disabled={userPage === 1} onClick={() => setUserPage(userPage - 1)} className="btn btn-outline" style={{ width: 'auto', opacity: userPage === 1 ? 0.5 : 1 }}>Previous</button>
                <span style={{ fontWeight: '600', color: 'var(--text-muted)' }}>Page {userPage} of {userTotalPages || 1}</span>
                <button disabled={userPage >= userTotalPages} onClick={() => setUserPage(userPage + 1)} className="btn btn-outline" style={{ width: 'auto', opacity: userPage >= userTotalPages ? 0.5 : 1 }}>Next</button>
              </div>
            }
          >
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                  <h1 style={{ marginBottom: '0.5rem' }}>User Management</h1>
                  <p>View, deactivate, and manage user accounts.</p>
                </div>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                  <input type="text" placeholder="Search users by name or email..." className="form-control" value={userSearch} onChange={(e) => setUserSearch(e.target.value)} style={{ width: '300px', borderRadius: '50px', padding: '0.75rem 1.5rem' }} />
                  <button className="btn btn-primary" style={{ width: 'auto' }}>+ Create Admin</button>
                </div>
              </div>

              {/* Inline Alerts Removed */}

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
                            <span style={{ color: u.isActive ? 'var(--success)' : 'var(--danger)', fontWeight: 'bold' }}>{u.isActive ? 'Active' : 'Deactivated'}</span>
                          </td>
                          <td style={{ padding: '1rem', textAlign: 'right' }}>
                            {u.isActive ? (
                              <button onClick={() => promptUserAction(u, 'deactivate')} className="btn btn-outline" style={{ width: 'auto', color: 'var(--danger)', borderColor: 'var(--danger)', padding: '0.5rem 1rem', fontSize: '0.85rem' }}>Deactivate</button>
                            ) : (
                              <button onClick={() => promptUserAction(u, 'reactivate')} className="btn btn-outline" style={{ width: 'auto', color: 'var(--success)', borderColor: 'var(--success)', padding: '0.5rem 1rem', fontSize: '0.85rem' }}>Reactivate</button>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </PageLayout>
        )}
      </div>

      {/* ========================================== */}
      {/* CUSTOM CONFIRMATION MODAL */}
      {/* ========================================== */}
      <Modal 
        isOpen={confirmModalOpen} 
        onClose={() => !isProcessingConfirm && setConfirmModalOpen(false)} 
        title={`Confirm ${confirmData?.action === 'deactivate' ? 'Deactivation' : 'Reactivation'}`}
      >
        <div style={{ padding: '1rem 0' }}>
          <p style={{ fontSize: '1.1rem', marginBottom: '1.5rem', color: 'var(--text-main)' }}>
            Are you sure you want to <strong>{confirmData?.action}</strong> {confirmData?.type}:
          </p>
          
          <div style={{ 
            backgroundColor: '#F8FAFC', 
            padding: '1rem', 
            borderRadius: '8px', 
            marginBottom: '2rem',
            border: '1px solid var(--border-color)',
            textAlign: 'center'
          }}>
            <h3 style={{ margin: 0, color: 'var(--primary)' }}>
              {confirmData?.name}
            </h3>
          </div>

          <div style={{ display: 'flex', gap: '1rem' }}>
            <button 
              onClick={() => setConfirmModalOpen(false)} 
              disabled={isProcessingConfirm}
              className="btn btn-outline" 
              style={{ flex: 1 }}
            >
              Cancel
            </button>
            <button 
              onClick={executeConfirmAction} 
              disabled={isProcessingConfirm}
              className="btn" 
              style={{ 
                flex: 1, 
                backgroundColor: confirmData?.action === 'deactivate' ? 'var(--danger)' : 'var(--success)',
                color: 'white'
              }}
            >
              {isProcessingConfirm ? 'Processing...' : `Yes, ${confirmData?.action}`}
            </button>
          </div>
        </div>
      </Modal>

      {/* ========================================== */}
      {/* FLOATING TOAST NOTIFICATION */}
      {/* ========================================== */}
      {activeToast && (
        <div style={{
          position: 'fixed',
          bottom: '90px',
          right: '20px',
          zIndex: 99999,
          padding: '0.65rem 1.5rem',
          borderRadius: '50px',
          backgroundColor: isSuccess ? '#D1FAE5' : '#FEE2E2',
          color: isSuccess ? '#065F46' : '#991B1B',
          border: `1px solid ${isSuccess ? '#6EE7B7' : '#FCA5A5'}`,
          fontWeight: '600',
          fontSize: '0.85rem',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
          animation: 'slideInRight 0.3s ease-out forwards'
        }}>
          {isSuccess ? '✓ ' : '⚠ '} {activeToast}
        </div>
      )}

    </div>
  );
};

export default AdminDashboard;