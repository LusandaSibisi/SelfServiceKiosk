import { useState, useEffect } from 'react';
import apiClient from '../api/apiClient';
import Modal from '../components/Modal';
import UserNav from '../components/UserNav';
import { formatZAR } from '../utils/formatCurrency';

const UserOrders = () => {
  const [orders, setOrders] = useState<any[]>([]);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  // --- CANCEL MODAL STATE ---
  const [isCancelling, setIsCancelling] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [cancelError, setCancelError] = useState('');

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const res = await apiClient.get('/order/my-orders');
      setOrders(res.data);
    } catch (err: any) {
      setError('Could not fetch your orders. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleCancelClick = (order: any) => {
    setSelectedOrder(order);
    setCancelError('');
    setIsCancelling(true);
  };

  const handleConfirmCancel = async () => {
    if (!selectedOrder) return;
    setCancelError('');
    setSuccess('');

    try {
      await apiClient.post(`/order/${selectedOrder.orderId}/cancel`);
      setSuccess(`Order #${selectedOrder.orderId} has been cancelled and your wallet refunded.`);
      setIsCancelling(false);
      fetchOrders(); // Refresh list
      setTimeout(() => setSuccess(''), 4000);
    } catch (err: any) {
      // This catches backend validation (e.g., if they try to cancel an order that moved to 'Out for delivery')
      setCancelError(err.response?.data?.message || 'Failed to cancel order.');
    }
  };

  if (loading) return <div className="content-area">Loading orders...</div>;

  return (
    <div className="dashboard-layout">
      {/* Assuming you have a UserNav component. Replace with your actual User Nav */}
      <UserNav />
      
      <div className="content-area">
        <div style={{ marginBottom: '2rem' }}>
          <h1 style={{ marginBottom: '0.5rem' }}>My Orders</h1>
          <p>Track your order history and manage active orders.</p>
        </div>

        {success && <div style={{ color: 'var(--success)', backgroundColor: '#D1FAE5', padding: '1rem', borderRadius: '8px', marginBottom: '1rem' }}>{success}</div>}
        {error && <div style={{ color: 'var(--danger)', backgroundColor: '#FEE2E2', padding: '1rem', borderRadius: '8px', marginBottom: '1rem' }}>{error}</div>}

        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid var(--border-color)' }}>
              <tr>
                <th style={{ padding: '1rem' }}>Order #</th>
                <th style={{ padding: '1rem' }}>Date</th>
                <th style={{ padding: '1rem' }}>Type</th>
                <th style={{ padding: '1rem' }}>Total</th>
                <th style={{ padding: '1rem' }}>Status</th>
                <th style={{ padding: '1rem', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.length === 0 ? (
                <tr><td colSpan={6} style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>You have no orders yet.</td></tr>
              ) : (
                orders.map((o: any) => (
                  <tr key={o.orderId} style={{ borderBottom: '1px solid var(--border-color)' }}>
                    <td style={{ padding: '1rem', fontWeight: '500' }}>#{o.orderId}</td>
                    <td style={{ padding: '1rem' }}>{new Date(o.orderDateUtc).toLocaleDateString()}</td>
                    <td style={{ padding: '1rem' }}>{o.fulfilmentType}</td>
                    <td style={{ padding: '1rem' }}>{formatZAR(o.totalAmount)}</td>
                    <td style={{ padding: '1rem' }}>
                      <span style={{ 
                        padding: '0.3rem 0.6rem', 
                        borderRadius: '4px', 
                        fontSize: '0.85rem',
                        backgroundColor: o.status === 'Placed' ? '#DBEAFE' : (o.status === 'Cancelled' ? '#FEE2E2' : '#D1FAE5'),
                        color: o.status === 'Placed' ? '#1E40AF' : (o.status === 'Cancelled' ? '#991B1B' : '#065F46')
                      }}>
                        {o.status}
                      </span>
                    </td>
                    <td style={{ padding: '1rem', textAlign: 'right' }}>
                      {/* ONLY SHOW CANCEL IF PLACED */}
                      {o.status === 'Placed' && (
                        <button 
                          onClick={() => handleCancelClick(o)} 
                          className="btn btn-outline" 
                          style={{ width: 'auto', padding: '0.4rem 0.8rem', fontSize: '0.85rem', color: 'var(--danger)', borderColor: 'var(--danger)' }}
                        >
                          Cancel Order
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* CANCEL CONFIRMATION MODAL */}
        <Modal isOpen={isCancelling} onClose={() => setIsCancelling(false)} title="Cancel Order">
          {selectedOrder && (
            <div style={{ marginBottom: '1rem', backgroundColor: '#F8FAFC', padding: '1rem', borderRadius: '8px' }}>
              <p style={{ margin: 0, fontWeight: 'bold' }}>Are you sure you want to cancel Order #{selectedOrder.orderId}?</p>
              <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
                This will refund <strong>{formatZAR(selectedOrder.totalAmount)}</strong> to your wallet and return the items to stock.
              </p>
            </div>
          )}

          {cancelError && (
            <div style={{ color: 'var(--danger)', backgroundColor: '#FEE2E2', padding: '1rem', borderRadius: '8px', marginBottom: '1rem' }}>
              {cancelError}
            </div>
          )}

          <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
            <button onClick={handleConfirmCancel} className="btn btn-black" style={{ width: '100%', backgroundColor: 'var(--danger)' }}>Confirm Cancellation</button>
            <button onClick={() => setIsCancelling(false)} className="btn btn-outline" style={{ width: '100%' }}>Keep Order</button>
          </div>
        </Modal>
      </div>
    </div>
  );
};

export default UserOrders;