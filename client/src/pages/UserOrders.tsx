import { useState, useEffect } from 'react';
import apiClient from '../api/apiClient';
import UserNav from '../components/UserNav';
import Modal from '../components/Modal';
import { formatZAR } from '../utils/formatCurrency';
import ErrorAlert from '../components/ui/ErrorAlert';
import LoadingState from '../components/ui/LoadingState';
import EmptyState from '../components/ui/EmptyState';
import PageLayout from '../components/PageLayout';

const UserOrders = () => {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState<any>(null);

  // --- CANCEL STATE ---
  const [isCancelling, setIsCancelling] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [cancelError, setCancelError] = useState('');

  // --- RECEIPT STATE ---
  const [isViewingReceipt, setIsViewingReceipt] = useState(false);
  const [receiptData, setReceiptData] = useState<any>(null);
  const [receiptLoading, setReceiptLoading] = useState(false);
  const [receiptError, setReceiptError] = useState('');

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setApiError(null);
      const res = await apiClient.get('/order/my-orders');
      setOrders(res.data);
    } catch (err: any) {
      setApiError(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // --- CANCEL HANDLERS ---
  const handleCancelClick = (order: any) => {
    setSelectedOrder(order);
    setCancelError('');
    setIsCancelling(true);
  };

  const handleConfirmCancel = async () => {
    if (!selectedOrder) return;
    setCancelError('');

    try {
      await apiClient.post(`/order/${selectedOrder.orderId}/cancel`);
      setIsCancelling(false);
      fetchOrders();
    } catch (err: any) {
      setCancelError(err.friendlyMessage || 'Failed to cancel order.');
    }
  };

  // --- RECEIPT HANDLERS ---
  const handleViewReceipt = async (orderId: number) => {
    setIsViewingReceipt(true);
    setReceiptLoading(true);
    setReceiptError('');
    setReceiptData(null);

    try {
      const res = await apiClient.get(`/order/${orderId}`);
      setReceiptData(res.data);
    } catch (err: any) {
      setReceiptError(err.friendlyMessage || 'Failed to load receipt details.');
    } finally {
      setReceiptLoading(false);
    }
  };

  if (loading) return <div className="dashboard-layout"><UserNav /><LoadingState message="Loading orders..." /></div>;

  
  return (
    <div className="dashboard-layout">
      <UserNav />

      <div className="content-area">
        <PageLayout>
          <div style={{ marginBottom: '2rem' }}>
            <h1 style={{ marginBottom: '0.5rem' }}>My Orders</h1>
            <p>Track your order history and manage active orders.</p>
          </div>

          {apiError && (
            <ErrorAlert
              error={apiError}
              onClose={() => setApiError(null)}
            />
          )}

          {orders.length === 0 && !apiError && (
            <EmptyState
              title="No Orders Yet"
              description="You haven't placed any orders. Head over to the catalogue to start shopping!"
            />
          )}

          {orders.length > 0 && (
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
                    <th style={{ padding: '1rem' }}>Order #</th>
                    <th style={{ padding: '1rem' }}>Date</th>
                    <th style={{ padding: '1rem' }}>Type</th>
                    <th style={{ padding: '1rem' }}>Total</th>
                    <th style={{ padding: '1rem' }}>Status</th>
                    <th style={{ padding: '1rem', textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {orders.map((o: any) => (
                    <tr
                      key={o.orderId}
                      style={{ borderBottom: '1px solid var(--border-color)' }}
                    >
                      <td style={{ padding: '1rem', fontWeight: '500' }}>
                        #{o.orderId}
                      </td>

                      <td style={{ padding: '1rem' }}>
                        {new Date(o.orderDateUtc).toLocaleDateString()}
                      </td>

                      <td style={{ padding: '1rem' }}>
                        {o.fulfilmentType}
                      </td>

                      <td style={{ padding: '1rem' }}>
                        {formatZAR(o.totalAmount)}
                      </td>

                      <td style={{ padding: '1rem' }}>
                        <span style={{
                          padding: '0.3rem 0.6rem',
                          borderRadius: '4px',
                          fontSize: '0.85rem',
                          backgroundColor:
                            o.status === 'Placed'
                              ? '#DBEAFE'
                              : o.status === 'Cancelled'
                                ? '#FEE2E2'
                                : '#D1FAE5',
                          color:
                            o.status === 'Placed'
                              ? '#1E40AF'
                              : o.status === 'Cancelled'
                                ? '#991B1B'
                                : '#065F46'
                        }}>
                          {o.status}
                        </span>
                      </td>

                      <td style={{
                        padding: '1rem',
                        textAlign: 'right',
                        display: 'flex',
                        justifyContent: 'flex-end',
                        gap: '0.5rem'
                      }}>
                        <button
                          onClick={() => handleViewReceipt(o.orderId)}
                          className="btn btn-outline"
                          style={{
                            width: 'auto',
                            padding: '0.4rem 0.8rem',
                            fontSize: '0.85rem',
                            minHeight: '36px'
                          }}
                        >
                          View Receipt
                        </button>

                        {o.status === 'Placed' && (
                          <button
                            onClick={() => handleCancelClick(o)}
                            className="btn btn-outline"
                            style={{
                              width: 'auto',
                              padding: '0.4rem 0.8rem',
                              fontSize: '0.85rem',
                              color: 'var(--danger)',
                              borderColor: 'var(--danger)',
                              minHeight: '36px'
                            }}
                          >
                            Cancel
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </PageLayout>

        {/* CANCEL CONFIRMATION MODAL */}
        <Modal
          isOpen={isCancelling}
          onClose={() => setIsCancelling(false)}
          title="Cancel Order"
        >
          {selectedOrder && (
            <div style={{
              marginBottom: '1rem',
              backgroundColor: '#F8FAFC',
              padding: '1rem',
              borderRadius: '8px'
            }}>
              <p style={{ margin: 0, fontWeight: 'bold' }}>
                Are you sure you want to cancel Order #{selectedOrder.orderId}?
              </p>

              <p style={{
                margin: 0,
                fontSize: '0.9rem',
                color: 'var(--text-muted)',
                marginTop: '0.5rem'
              }}>
                This will refund <strong>{formatZAR(selectedOrder.totalAmount)}</strong> to your wallet.
              </p>
            </div>
          )}

          {cancelError && (
            <ErrorAlert error={{ friendlyMessage: cancelError }} />
          )}

          <div style={{
            display: 'flex',
            gap: '1rem',
            marginTop: '1.5rem'
          }}>
            <button
              onClick={handleConfirmCancel}
              className="btn btn-primary"
              style={{
                width: '100%',
                backgroundColor: 'var(--danger)',
                minHeight: '48px'
              }}
            >
              Confirm
            </button>

            <button
              onClick={() => setIsCancelling(false)}
              className="btn btn-outline"
              style={{ width: '100%', minHeight: '48px' }}
            >
              Keep Order
            </button>
          </div>
        </Modal>

        {/* RECEIPT MODAL */}
        <Modal
          isOpen={isViewingReceipt}
          onClose={() => setIsViewingReceipt(false)}
          title={`Receipt - Order #${receiptData?.orderId || ''}`}
          maxWidth="700px"
        >
          {receiptLoading && (
            <LoadingState message="Loading receipt..." />
          )}

          {receiptError && (
            <ErrorAlert error={{ friendlyMessage: receiptError }} />
          )}

          {receiptData && (
            <div>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginBottom: '1.5rem',
                fontSize: '0.9rem',
                color: 'var(--text-muted)'
              }}>
                <span>
                  Date: {new Date(receiptData.orderDateUtc).toLocaleString()}
                </span>
                <span>Type: {receiptData.fulfilmentType}</span>
              </div>

              <table style={{
                width: '100%',
                borderCollapse: 'collapse',
                textAlign: 'left',
                marginBottom: '1.5rem'
              }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid var(--border-color)' }}>
                    <th style={{ padding: '0.75rem 0' }}>Item</th>
                    <th style={{ padding: '0.75rem 0', textAlign: 'center' }}>Qty</th>
                    <th style={{ padding: '0.75rem 0', textAlign: 'right' }}>Price</th>
                    <th style={{ padding: '0.75rem 0', textAlign: 'right' }}>Total</th>
                  </tr>
                </thead>

                <tbody>
                  {receiptData.items.map((item: any, idx: number) => (
                    <tr
                      key={idx}
                      style={{ borderBottom: '1px solid var(--border-color)' }}
                    >
                      <td style={{ padding: '0.75rem 0' }}>
                        {item.productName}
                      </td>
                      <td style={{ padding: '0.75rem 0', textAlign: 'center' }}>
                        {item.quantity}
                      </td>
                      <td style={{ padding: '0.75rem 0', textAlign: 'right' }}>
                        {formatZAR(item.unitPrice)}
                      </td>
                      <td style={{ padding: '0.75rem 0', textAlign: 'right' }}>
                        {formatZAR(item.lineTotal)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div style={{
                backgroundColor: '#F8FAFC',
                padding: '1.5rem',
                borderRadius: '8px'
              }}>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  marginBottom: '0.5rem'
                }}>
                  <span>Subtotal:</span>
                  <span>{formatZAR(receiptData.subtotal)}</span>
                </div>

                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  marginBottom: '1rem',
                  color: 'var(--text-muted)'
                }}>
                  <span>Delivery Fee:</span>
                  <span>{formatZAR(receiptData.deliveryFee)}</span>
                </div>

                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontWeight: 'bold',
                  fontSize: '1.2rem',
                  borderTop: '1px solid #CBD5E1',
                  paddingTop: '1rem'
                }}>
                  <span>Total:</span>
                  <span>{formatZAR(receiptData.totalAmount)}</span>
                </div>
              </div>

              {receiptData.deliveryAddress && (
                <div style={{ marginTop: '1.5rem', fontSize: '0.9rem' }}>
                  <strong>Delivery Address:</strong> {receiptData.deliveryAddress}
                </div>
              )}

              <div style={{ marginTop: '2rem', textAlign: 'right' }}>
                <button
                  onClick={() => setIsViewingReceipt(false)}
                  className="btn btn-primary"
                  style={{ width: 'auto', minHeight: '48px' }}
                >
                  Close Receipt
                </button>
              </div>
            </div>
          )}
        </Modal>
      </div>
    </div>
  );
};

export default UserOrders;
