import { useState, useEffect } from 'react';
import apiClient from '../api/apiClient';
import AdminNav from '../components/AdminNav';
import { formatZAR } from '../utils/formatCurrency';

const AdminCheckout = () => {
  const [users, setUsers] = useState<any[]>([]);
  const [selectedUser, setSelectedUser] = useState('');
  
  // --- CART STATE ---
  const [userCart, setUserCart] = useState<any>(null);
  const [isLoadingCart, setIsLoadingCart] = useState(false);
  
  // --- FULFILMENT STATE ---
  const [fulfilmentType, setFulfilmentType] = useState('Collection');
  const [deliveryAddress, setDeliveryAddress] = useState('');

  // --- UI STATE ---
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  // 1. Fetch Users on mount
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const userRes = await apiClient.get('/admin/users?pageSize=1000');
        const userList = userRes.data.items || [];
        setUsers(userList.filter((u: any) => u.isActive !== false));
      } catch (err) {
        console.error("Failed to load users", err);
        setError("Could not load users. Please check the backend connection.");
      }
    };
    fetchUsers();
  }, []);

  // 2. Fetch the user's cart when a user is selected
  useEffect(() => {
    if (!selectedUser) {
      setUserCart(null);
      return;
    }

    const fetchUserCart = async () => {
      setIsLoadingCart(true);
      setError('');
      try {
        const res = await apiClient.get(`/cart/admin/${selectedUser}`);
        setUserCart(res.data);
      } catch (err: any) {
        setError("Could not load the user's cart.");
        setUserCart(null);
      } finally {
        setIsLoadingCart(false);
      }
    };
    fetchUserCart();
  }, [selectedUser]);

  // Totals
  const cartTotal = userCart?.total || 0;
  const deliveryFee = fulfilmentType === 'Delivery' ? 30.00 : 0;
  const grandTotal = cartTotal + deliveryFee;

  // 3. Submit Checkout
  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!selectedUser) return setError('Please select a user.');
    if (!userCart || userCart.items.length === 0) return setError("This user's cart is empty.");
    if (fulfilmentType === 'Delivery' && !deliveryAddress.trim()) {
      return setError('A delivery address is required for delivery.');
    }

    setIsProcessing(true);

    try {
      const payload = {
        targetUserId: parseInt(selectedUser),
        fulfilmentType: fulfilmentType,
        deliveryAddress: fulfilmentType === 'Delivery' ? deliveryAddress : null
      };

      const res = await apiClient.post('/checkout/admin-checkout', payload);
      
      setSuccess(`Order #${res.data.orderId} placed successfully for the user! Total: ${formatZAR(res.data.totalAmount)}`);
      
      // Reset form
      setUserCart(null);
      setSelectedUser('');
      setDeliveryAddress('');
      setTimeout(() => setSuccess(''), 5000);
      
    } catch (err: any) {
      console.log("Full Backend Error:", err.response?.data); // View this in F12

      const data = err.response?.data;
      let errorMessage = 'Failed to process assisted checkout.';

      if (data) {
        // 1. Check if ASP.NET Core put it in the 'errors' object (Validation)
        if (data.errors && typeof data.errors === 'object') {
          const firstErrorKey = Object.keys(data.errors)[0];
          errorMessage = data.errors[firstErrorKey][0];
        } 
        // 2. Check for standard message/detail/title properties
        else {
          errorMessage = data.message || data.Message || data.detail || data.title || errorMessage;
        }
      }

      setError(errorMessage);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="dashboard-layout">
      <AdminNav />
      
      <div className="content-area">
        <div style={{ marginBottom: '2rem' }}>
          <h1 style={{ marginBottom: '0.5rem' }}>Assisted Checkout</h1>
          <p>Select a customer to view their cart and process their payment.</p>
        </div>

        {success && <div style={{ color: 'var(--success)', backgroundColor: '#D1FAE5', padding: '1rem', borderRadius: '8px', marginBottom: '1rem' }}>{success}</div>}
        {error && <div style={{ color: 'var(--danger)', backgroundColor: '#FEE2E2', padding: '1rem', borderRadius: '8px', marginBottom: '1rem' }}>{error}</div>}

        <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '2rem' }}>
          
          {/* LEFT COLUMN: CART PREVIEW */}
          <div className="card" style={{ padding: '2rem' }}>
            <h3 style={{ marginTop: 0 }}>Customer Cart</h3>
            
            <div className="form-group" style={{ marginBottom: '2rem' }}>
              <label>Select Customer *</label>
              <select className="form-control" value={selectedUser} onChange={(e) => setSelectedUser(e.target.value)}>
                <option value="">-- Choose a User --</option>
                {users.map((u: any) => (
                  <option key={u.userId} value={u.userId}>
                    {u.firstName} {u.secondName} (ID: {u.userId})
                  </option>
                ))}
              </select>
            </div>

            {isLoadingCart ? (
              <p>Loading cart...</p>
            ) : !selectedUser ? (
              <p style={{ color: 'var(--text-muted)' }}>Select a user to view their cart.</p>
            ) : !userCart || !userCart.items || userCart.items.length === 0 ? (
              <div style={{ padding: '2rem', textAlign: 'center', backgroundColor: '#F8FAFC', borderRadius: '8px' }}>
                <p style={{ margin: 0, color: 'var(--text-muted)' }}>This user's cart is empty.</p>
              </div>
            ) : (
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
                    <th style={{ padding: '0.5rem 0' }}>Item</th>
                    <th style={{ padding: '0.5rem 0', textAlign: 'center' }}>Qty</th>
                    <th style={{ padding: '0.5rem 0', textAlign: 'right' }}>Price</th>
                    <th style={{ padding: '0.5rem 0', textAlign: 'right' }}>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {userCart.items.map((item: any, index: number) => (
                    <tr key={index} style={{ borderBottom: '1px solid var(--border-color)' }}>
                      <td style={{ padding: '1rem 0' }}>{item.productName}</td>
                      <td style={{ padding: '1rem 0', textAlign: 'center' }}>{item.quantity}</td>
                      <td style={{ padding: '1rem 0', textAlign: 'right' }}>{formatZAR(item.price)}</td>
                      <td style={{ padding: '1rem 0', textAlign: 'right' }}>{formatZAR(item.subtotal)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* RIGHT COLUMN: SUMMARY & PAYMENT */}
          <div>
            <div className="card" style={{ padding: '2rem', position: 'sticky', top: '2rem' }}>
              <h3 style={{ marginTop: 0 }}>Order Summary</h3>
              
              <div className="form-group">
                <label>Fulfilment Type *</label>
                <select className="form-control" value={fulfilmentType} onChange={(e) => setFulfilmentType(e.target.value)}>
                  <option value="Collection">Collection</option>
                  <option value="Delivery">Delivery (+ R30.00)</option>
                </select>
              </div>

              {fulfilmentType === 'Delivery' && (
                <div className="form-group">
                  <label>Delivery Address *</label>
                  <input 
                    type="text" 
                    className="form-control" 
                    value={deliveryAddress} 
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    placeholder="e.g. 123 Main Street, Cape Town"
                  />
                </div>
              )}

              <hr style={{ borderTop: '1px solid var(--border-color)', margin: '1.5rem 0' }} />
              
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <span>Subtotal:</span>
                <span style={{ fontWeight: '500' }}>{formatZAR(cartTotal)}</span>
              </div>
              
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', color: 'var(--text-muted)' }}>
                <span>Delivery Fee:</span>
                <span>{formatZAR(deliveryFee)}</span>
              </div>
              
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2rem', fontSize: '1.2rem', fontWeight: 'bold', borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
                <span>Total:</span>
                <span style={{ color: 'var(--primary)' }}>{formatZAR(grandTotal)}</span>
              </div>

              <button 
                onClick={handleCheckout} 
                disabled={isProcessing || !userCart || userCart.items.length === 0 || !selectedUser}
                className="btn btn-primary" 
                style={{ width: '100%', padding: '1rem', opacity: (isProcessing || !userCart || userCart.items.length === 0 || !selectedUser) ? 0.5 : 1 }}
              >
                {isProcessing ? 'Processing...' : 'Process Checkout'}
              </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default AdminCheckout;