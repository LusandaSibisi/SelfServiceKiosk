import { useState, useEffect } from 'react';
import apiClient from '../api/apiClient';
import AdminNav from '../components/AdminNav';
import { formatZAR } from '../utils/formatCurrency';

const AdminOrders = () => {
  const [orders, setOrders] = useState<any[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [filterStatus, setFilterStatus] = useState('');
  
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const fetchAllOrders = async (currentPage: number, status: string) => {
    try {
      setError('');
      const res = await apiClient.get(`/order/all?page=${currentPage}&pageSize=10&status=${status}`);
      setOrders(res.data.items);
      setTotalPages(Math.ceil(res.data.totalCount / 10) || 1);
    } catch (err: any) {
      setError('Could not fetch all orders.');
    }
  };

  useEffect(() => {
    fetchAllOrders(page, filterStatus);
  }, [page, filterStatus]);

  const handleStatusChange = async (orderId: number, newStatus: string) => {
    if (!newStatus) return; // Ignore the default "Change Status..." option
    
    setError('');
    setSuccess('');

    try {
      await apiClient.patch(`/order/${orderId}/status`, { newStatus });
      setSuccess(`Order #${orderId} updated to ${newStatus}.`);
      fetchAllOrders(page, filterStatus);
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      // Displays backend validation (e.g., trying to cancel an order that's already out for delivery)
      setError(err.response?.data?.message || 'Failed to update order status.');
      fetchAllOrders(page, filterStatus); // Reset dropdown to correct state
    }
  };

  // THE TICKET REQUIREMENT: Valid next-status logic based on Fulfilment Type
  const getValidNextStatuses = (currentStatus: string, type: string) => {
    if (currentStatus === 'Placed') {
      return type === 'Delivery' 
        ? ['Out for delivery', 'Cancelled'] 
        : ['Ready for collection', 'Cancelled'];
    }
    if (currentStatus === 'Out for delivery' || currentStatus === 'Ready for collection') {
      return ['Completed'];
    }
    return []; // No actions allowed if Completed or Cancelled
  };

  return (
    <div className="dashboard-layout">
      <AdminNav />
      
      <div className="content-area">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <div>
            <h1 style={{ marginBottom: '0.5rem' }}>All Orders</h1>
            <p>Manage customer orders and update their statuses.</p>
          </div>
          
          {/* Status Filter */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <label style={{ fontWeight: '500' }}>Filter by Status:</label>
            <select 
              className="form-control" 
              value={filterStatus} 
              onChange={(e) => { setFilterStatus(e.target.value); setPage(1); }}
              style={{ width: '200px' }}
            >
              <option value="">All Statuses</option>
              <option value="Placed">Placed</option>
              <option value="Ready for collection">Ready for collection</option>
              <option value="Out for delivery">Out for delivery</option>
              <option value="Completed">Completed</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>
        </div>

        {success && <div style={{ color: 'var(--success)', backgroundColor: '#D1FAE5', padding: '1rem', borderRadius: '8px', marginBottom: '1rem' }}>{success}</div>}
        {error && <div style={{ color: 'var(--danger)', backgroundColor: '#FEE2E2', padding: '1rem', borderRadius: '8px', marginBottom: '1rem' }}>{error}</div>}

        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid var(--border-color)' }}>
              <tr>
                <th style={{ padding: '1rem' }}>Order #</th>
                <th style={{ padding: '1rem' }}>User ID</th>
                <th style={{ padding: '1rem' }}>Date</th>
                <th style={{ padding: '1rem' }}>Type</th>
                <th style={{ padding: '1rem' }}>Amount</th>
                <th style={{ padding: '1rem' }}>Status</th>
                <th style={{ padding: '1rem', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.length === 0 ? (
                <tr><td colSpan={7} style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>No orders found matching this filter.</td></tr>
              ) : (
                orders.map((o: any) => {
                  const validStatuses = getValidNextStatuses(o.status, o.fulfilmentType);

                  return (
                    <tr key={o.orderId} style={{ borderBottom: '1px solid var(--border-color)' }}>
                      <td style={{ padding: '1rem', fontWeight: '500' }}>#{o.orderId}</td>
                      <td style={{ padding: '1rem' }}>User {o.userId}</td>
                      <td style={{ padding: '1rem' }}>{new Date(o.orderDateUtc).toLocaleDateString()}</td>
                      <td style={{ padding: '1rem' }}>{o.fulfilmentType}</td>
                      <td style={{ padding: '1rem' }}>{formatZAR(o.totalAmount)}</td>
                      <td style={{ padding: '1rem', fontWeight: 'bold' }}>{o.status}</td>
                      <td style={{ padding: '1rem', textAlign: 'right' }}>
                        
                        {/* ONLY SHOW DROPDOWN IF THERE ARE VALID NEXT STEPS */}
                        {validStatuses.length > 0 ? (
                          <select 
                            className="form-control"
                            style={{ width: 'auto', display: 'inline-block', padding: '0.4rem', fontSize: '0.85rem' }}
                            onChange={(e) => handleStatusChange(o.orderId, e.target.value)}
                            defaultValue=""
                          >
                            <option value="" disabled>Change Status...</option>
                            {validStatuses.map((status: string) => (
                              <option key={status} value={status}>{status}</option>
                            ))}
                          </select>
                        ) : (
                          <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>No actions available</span>
                        )}

                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* PAGINATION */}
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '1rem', marginTop: '2rem' }}>
          <button disabled={page === 1} onClick={() => setPage(page - 1)} className="btn btn-outline" style={{ width: 'auto', opacity: page === 1 ? 0.5 : 1 }}>Previous</button>
          <span style={{ fontWeight: '600', color: 'var(--text-muted)' }}>Page {page} of {totalPages}</span>
          <button disabled={page >= totalPages} onClick={() => setPage(page + 1)} className="btn btn-outline" style={{ width: 'auto', opacity: page >= totalPages ? 0.5 : 1 }}>Next</button>
        </div>

      </div>
    </div>
  );
};

export default AdminOrders;