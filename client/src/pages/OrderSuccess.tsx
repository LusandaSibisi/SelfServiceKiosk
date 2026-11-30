
import { useLocation, useNavigate, Navigate } from 'react-router-dom';
import UserNav from '../components/UserNav';
import { formatZAR } from '../utils/formatCurrency';

interface Order {
  orderId: number;
  status: string;
  fulfilmentType: string;
  subtotal: number;
  deliveryFee: number;
  totalAmount: number;
}

const OrderSuccess = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const order = location.state?.order as Order | undefined;

  // If someone opens this page without completing checkout,
  // redirect them to their orders.
  if (!order) {
    return <Navigate to="/userorders" replace />;
  }

  return (
    <div className="dashboard-layout">
      <UserNav />

      <div className="content-area">
        <div className="card" style={{
          maxWidth: '600px',
          margin: '3rem auto',
          padding: '3rem 2rem',
          textAlign: 'center'
        }}>

          <div style={{
            width: '75px',
            height: '75px',
            borderRadius: '50%',
            backgroundColor: '#D1FAE5',
            color: '#065F46',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '2.5rem',
            margin: '0 auto 1.5rem'
          }}>
            ✓
          </div>

          <h1 style={{
            color: '#065F46',
            marginBottom: '0.75rem'
          }}>
            Order Successful!
          </h1>

          <p style={{ marginBottom: '2rem' }}>
            Your payment was successful and your order has been placed.
          </p>

          <div style={{
            backgroundColor: '#F8FAFC',
            padding: '1.5rem',
            borderRadius: '8px',
            textAlign: 'left',
            marginBottom: '2rem'
          }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              marginBottom: '1rem'
            }}>
              <strong>Order Number:</strong>
              <strong>#{order.orderId}</strong>
            </div>

            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              marginBottom: '1rem'
            }}>
              <span>Order Status:</span>
              <strong>{order.status}</strong>
            </div>

            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              marginBottom: '1rem'
            }}>
              <span>Fulfilment:</span>
              <strong>{order.fulfilmentType}</strong>
            </div>

            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              marginBottom: '1rem'
            }}>
              <span>Subtotal:</span>
              <strong>{formatZAR(order.subtotal)}</strong>
            </div>

            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              marginBottom: '1rem'
            }}>
              <span>Delivery Fee:</span>
              <strong>{formatZAR(order.deliveryFee)}</strong>
            </div>

            <hr style={{
              border: 'none',
              borderTop: '1px solid var(--border-color)',
              margin: '1rem 0'
            }} />

            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: '1.2rem'
            }}>
              <strong>Total Paid:</strong>
              <strong>{formatZAR(order.totalAmount)}</strong>
            </div>
          </div>

          <button
            onClick={() => navigate('/userorders')}
            className="btn btn-primary"
            style={{
              width: '100%',
              padding: '1rem'
            }}
          >
            View My Orders
          </button>

          <button
            onClick={() => navigate('/catalogue')}
            className="btn btn-outline"
            style={{
              width: '100%',
              padding: '1rem',
              marginTop: '0.75rem'
            }}
          >
            Continue Shopping
          </button>

        </div>
      </div>
    </div>
  );
};

export default OrderSuccess;
