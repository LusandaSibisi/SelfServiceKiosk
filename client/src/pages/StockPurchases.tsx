import { useState, useEffect } from 'react';
import apiClient from '../api/apiClient';
import AdminNav from '../components/AdminNav';
import Modal from '../components/Modal';
import { formatZAR } from '../utils/formatCurrency';
import PageLayout from '../components/PageLayout';

const StockPurchases = () => {
  const [purchases, setPurchases] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  
  // --- RECORD PURCHASE STATE ---
  const [isAdding, setIsAdding] = useState(false);
  const [formData, setFormData] = useState({ productId: '', supplierName: '', quantity: '', unitCost: '' });
  const [addError, setAddError] = useState(''); 
  
  // --- CORRECTION STATE ---
  const [isCorrecting, setIsCorrecting] = useState(false);
  const [selectedPurchase, setSelectedPurchase] = useState<any>(null);
  const [correctionData, setCorrectionData] = useState({ quantityAdjustment: '', reason: '' });
  const [correctionError, setCorrectionError] = useState(''); 

  // --- GLOBAL UI STATE (For success messages only) ---
  const [success, setSuccess] = useState('');

  const fetchPurchases = async (currentPage: number) => {
    try {
      const res = await apiClient.get(`/stockpurchases?page=${currentPage}&pageSize=10`);
      setPurchases(res.data.items);
      setTotalPages(Math.ceil(res.data.totalCount / 10));
    } catch (error) {
      console.error("Could not fetch purchases", error);
    }
  };

  const fetchProducts = async () => {
    try {
      const res = await apiClient.get('/products?pageSize=100');
      setProducts(res.data.items);
    } catch (error) {
      console.error("Could not fetch products", error);
    }
  };

  useEffect(() => {
    fetchPurchases(page);
    fetchProducts();
  }, [page]);

  // ==========================================
  // HANDLERS
  // ==========================================

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddError(''); 
    setSuccess('');

    if (!formData.productId || !formData.supplierName || !formData.quantity || !formData.unitCost) {
      setAddError('All fields are required.'); 
      return;
    }

    try {
      await apiClient.post('/stockpurchases', {
        productId: parseInt(formData.productId),
        supplierName: formData.supplierName,
        quantity: parseInt(formData.quantity),
        unitCost: parseFloat(formData.unitCost),
        purchaseDateUtc: new Date().toISOString()
      });
      
      setSuccess('Purchase recorded successfully!');
      setFormData({ productId: '', supplierName: '', quantity: '', unitCost: '' });
      setIsAdding(false);
      fetchPurchases(1);
      setPage(1);
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setAddError(err.response?.data?.title || 'Failed to record purchase.');
    }
  };

  const handleCorrectionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCorrectionError(''); 
    setSuccess('');

    if (!correctionData.quantityAdjustment || !correctionData.reason) {
      setCorrectionError('Both the quantity adjustment and reason are required.'); 
      return;
    }

    try {
      await apiClient.post(`/stockpurchases/${selectedPurchase.id}/correction`, {
        quantityAdjustment: parseInt(correctionData.quantityAdjustment),
        reason: correctionData.reason,
        correctionDateUtc: new Date().toISOString()
      });

      setSuccess('Correction recorded successfully!');
      setCorrectionData({ quantityAdjustment: '', reason: '' });
      setIsCorrecting(false);
      setSelectedPurchase(null);
      fetchPurchases(1);
      setPage(1);
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setCorrectionError(err.response?.data?.title || 'Failed to record correction.');
    }
  };

  const openCorrectionModal = (purchase: any) => {
    setSelectedPurchase(purchase);
    setCorrectionData({ quantityAdjustment: '', reason: '' });
    setCorrectionError(''); 
    setIsCorrecting(true);
  };

  
  return (
    <div className="dashboard-layout">
      <AdminNav />

      <div className="content-area">
        <PageLayout
          pagination={
            <div style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              gap: '1rem',
              marginTop: '2rem'
            }}>
              <button
                disabled={page === 1}
                onClick={() => setPage(page - 1)}
                className="btn btn-outline"
                style={{ width: 'auto', opacity: page === 1 ? 0.5 : 1 }}
              >
                Previous
              </button>

              <span style={{ fontWeight: '600', color: 'var(--text-muted)' }}>
                Page {page} of {totalPages || 1}
              </span>

              <button
                disabled={page >= totalPages}
                onClick={() => setPage(page + 1)}
                className="btn btn-outline"
                style={{ width: 'auto', opacity: page >= totalPages ? 0.5 : 1 }}
              >
                Next
              </button>
            </div>
          }
        >
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '2rem'
          }}>
            <div>
              <h1 style={{ marginBottom: '0.5rem' }}>Stock Purchases</h1>
              <p>Record new stock from suppliers and view history.</p>
            </div>

            <button
              onClick={() => {
                setIsAdding(true);
                setAddError('');
              }}
              className="btn btn-primary"
              style={{ width: 'auto' }}
            >
              + Record Purchase
            </button>
          </div>

          <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
            <table style={{
              width: '100%',
              borderCollapse: 'collapse',
              textAlign: 'left'
            }}>
              <thead style={{
                backgroundColor: '#F8FAFC',
                borderBottom: '1px solid var(--border-color)'
              }}>
                <tr>
                  <th style={{ padding: '1rem' }}>Date</th>
                  <th style={{ padding: '1rem' }}>Supplier</th>
                  <th style={{ padding: '1rem' }}>Product</th>
                  <th style={{ padding: '1rem' }}>Qty</th>
                  <th style={{ padding: '1rem' }}>Unit Cost</th>
                  <th style={{ padding: '1rem' }}>Type</th>
                  <th style={{ padding: '1rem', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>

              <tbody>
                {purchases.length === 0 ? (
                  <tr>
                    <td colSpan={7} style={{
                      padding: '2rem',
                      textAlign: 'center',
                      color: 'var(--text-muted)'
                    }}>
                      No purchases found.
                    </td>
                  </tr>
                ) : (
                  purchases.map((p: any) => (
                    <tr key={p.id} style={{
                      borderBottom: '1px solid var(--border-color)'
                    }}>
                      <td style={{ padding: '1rem' }}>
                        {new Date(p.purchaseDateUtc).toLocaleDateString()}
                      </td>

                      <td style={{ padding: '1rem' }}>{p.supplierName}</td>

                      <td style={{ padding: '1rem', fontWeight: '500' }}>
                        {p.productName}
                      </td>

                      <td style={{
                        padding: '1rem',
                        color: p.quantity < 0 ? 'var(--danger)' : 'var(--success)'
                      }}>
                        {p.quantity > 0 ? `+${p.quantity}` : p.quantity}
                      </td>

                      <td style={{ padding: '1rem' }}>
                        {formatZAR(p.unitCost)}
                      </td>

                      <td style={{ padding: '1rem' }}>
                        {p.isCorrection ? (
                          <span style={{
                            color: 'var(--danger)',
                            fontWeight: 'bold'
                          }}>
                            Correction: {p.reason}
                          </span>
                        ) : (
                          <span style={{
                            color: 'var(--success)',
                            fontWeight: 'bold'
                          }}>
                            Standard
                          </span>
                        )}
                      </td>

                      <td style={{ padding: '1rem', textAlign: 'right' }}>
                        {!p.isCorrection && (
                          <button
                            onClick={() => openCorrectionModal(p)}
                            className="btn btn-outline"
                            style={{
                              width: 'auto',
                              padding: '0.4rem 0.8rem',
                              fontSize: '0.85rem'
                            }}
                          >
                            Correct
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </PageLayout>

        {/* RECORD PURCHASE MODAL */}
        <Modal
          isOpen={isAdding}
          onClose={() => setIsAdding(false)}
          title="Record New Purchase"
        >
          <form onSubmit={handleSubmit}>
            {/* Kept inline for better form UX */}
            {addError && (
              <div style={{
                color: 'var(--danger)',
                backgroundColor: '#FEE2E2',
                padding: '1rem',
                borderRadius: '8px',
                marginBottom: '1rem'
              }}>
                {addError}
              </div>
            )}

            <div className="form-group">
              <label style={{ display: 'block', marginBottom: '0.5rem', marginLeft: '18px' }}>Product *</label>
              <select
                className="form-control"
                value={formData.productId}
                onChange={(e) => setFormData({
                  ...formData,
                  productId: e.target.value
                })}
              >
                <option value="">Select a product</option>
                {products.map((p: any) => (
                  <option key={p.productId} value={p.productId}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label style={{ display: 'block', marginBottom: '0.5rem', marginLeft: '16px' }}>Supplier Name *</label>
              <input
                type="text"
                className="form-control"
                value={formData.supplierName}
                onChange={(e) => setFormData({
                  ...formData,
                  supplierName: e.target.value
                })}
              />
            </div>

            <div className="form-group">
              <label style={{ display: 'block', marginBottom: '0.5rem', marginLeft: '16px' }}>Quantity *</label>
              <input
                type="number"
                min="1"
                className="form-control"
                value={formData.quantity}
                onChange={(e) => setFormData({
                  ...formData,
                  quantity: e.target.value
                })}
              />
            </div>

            <div className="form-group">
              <label style={{ display: 'block', marginBottom: '0.5rem', marginLeft: '16px' }}>Unit Cost (R) *</label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                className="form-control"
                value={formData.unitCost}
                onChange={(e) => setFormData({
                  ...formData,
                  unitCost: e.target.value
                })}
              />
            </div>

            <div style={{
              display: 'flex',
              gap: '1rem',
              marginTop: '1.5rem'
            }}>
              <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                Save Purchase
              </button>

              <button
                type="button"
                onClick={() => setIsAdding(false)}
                className="btn btn-outline"
                style={{ width: '100%' }}
              >
                Cancel
              </button>
            </div>
          </form>
        </Modal>

        {/* CORRECTION MODAL */}
        <Modal
          isOpen={isCorrecting}
          onClose={() => setIsCorrecting(false)}
          title="Record Correction"
        >
          {selectedPurchase && (
            <div style={{
              marginBottom: '1rem',
              backgroundColor: '#F8FAFC',
              padding: '1rem',
              borderRadius: '8px'
            }}>
              <p style={{ margin: 0, fontWeight: 'bold' }}>
                Correcting: {selectedPurchase.productName}
              </p>

              <p style={{
                margin: 0,
                fontSize: '0.9rem',
                color: 'var(--text-muted)'
              }}>
                Original Qty: {selectedPurchase.quantity} | Supplier: {selectedPurchase.supplierName}
              </p>
            </div>
          )}

          <form onSubmit={handleCorrectionSubmit}>
            {/* Kept inline for better form UX */}
            {correctionError && (
              <div style={{
                color: 'var(--danger)',
                backgroundColor: '#FEE2E2',
                padding: '1rem',
                borderRadius: '8px',
                marginBottom: '1rem'
              }}>
                {correctionError}
              </div>
            )}

            <div className="form-group">
              <label>
                Quantity Adjustment * (Use negative numbers to remove stock)
              </label>

              <input
                type="number"
                className="form-control"
                placeholder="e.g. -5 or +10"
                value={correctionData.quantityAdjustment}
                onChange={(e) => setCorrectionData({
                  ...correctionData,
                  quantityAdjustment: e.target.value
                })}
              />
            </div>

            <div className="form-group">
              <label>Reason for Correction *</label>

              <input
                type="text"
                className="form-control"
                placeholder="e.g. Damaged items returned"
                value={correctionData.reason}
                onChange={(e) => setCorrectionData({
                  ...correctionData,
                  reason: e.target.value
                })}
              />
            </div>

            <div style={{
              display: 'flex',
              gap: '1rem',
              marginTop: '1.5rem'
            }}>
              <button type="submit" className="btn btn-black" style={{ width: '100%' }}>
                Submit Correction
              </button>

              <button
                type="button"
                onClick={() => setIsCorrecting(false)}
                className="btn btn-outline"
                style={{ width: '100%' }}
              >
                Cancel
              </button>
            </div>
          </form>
        </Modal>
      </div>

      {/* ========================================== */}
      {/* FLOATING TOAST NOTIFICATION */}
      {/* ========================================== */}
      {success && (
        <div style={{
          position: 'fixed',
          bottom: '90px',
          right: '20px',
          zIndex: 99999,
          padding: '0.65rem 1.5rem',
          borderRadius: '50px',
          backgroundColor: '#D1FAE5',
          color: '#065F46',
          border: '1px solid #6EE7B7',
          fontWeight: '600',
          fontSize: '0.85rem',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
          animation: 'slideInRight 0.3s ease-out forwards'
        }}>
          ✓ {success}
        </div>
      )}
    </div>
  );
};

export default StockPurchases;