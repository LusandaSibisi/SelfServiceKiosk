
import { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../api/apiClient';
import UserNav from '../components/UserNav';
import { formatZAR } from '../utils/formatCurrency';
import { getImageUrl } from '../components/ProductList';

interface CartItem {
  productId: number;
  productName: string;
  productImage: string;
  price: number;
  quantity: number;
  subtotal: number;
}

interface CartResponse {
  items: CartItem[];
  total: number;
}

interface CheckoutResponse {
  orderId: number;
  status: string;
  fulfilmentType: string;
  subtotal: number;
  deliveryFee: number;
  totalAmount: number;
}

const DELIVERY_FEE = 30;

const Checkout = () => {
  const navigate = useNavigate();

  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [cartTotal, setCartTotal] = useState(0);

  const [fulfilmentType, setFulfilmentType] = useState<
    'Delivery' | 'Collection'
  >('Collection');

  const [deliveryAddress, setDeliveryAddress] = useState('');

  const [preview, setPreview] = useState<CheckoutResponse | null>(null);

  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);

  // Notification state
  const [toast, setToast] = useState({
    text: '',
    type: ''
  });

  const toastTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ==========================================
  // SHOW FLOATING NOTIFICATION
  // ==========================================

  const showToast = (message: string, duration: number = 4000) => {
    if (toastTimeout.current) {
      clearTimeout(toastTimeout.current);
    }

    setToast({
      text: message,
      type: 'error'
    });

    toastTimeout.current = setTimeout(() => {
      setToast({
        text: '',
        type: ''
      });

      toastTimeout.current = null;
    }, duration);
  };

  // Clean up notification timer
  useEffect(() => {
    return () => {
      if (toastTimeout.current) {
        clearTimeout(toastTimeout.current);
      }
    };
  }, []);

  // ==========================================
  // FETCH CART
  // ==========================================

  useEffect(() => {
    const fetchCart = async () => {
      try {
        const res = await apiClient.get<CartResponse>('/Cart');

        setCartItems(res.data.items || []);
        setCartTotal(res.data.total || 0);

      } catch (err: any) {
        showToast(
          err.response?.data?.detail ||
          err.response?.data?.title ||
          'Failed to load your basket.'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchCart();
  }, []);

  // ==========================================
  // PREVIEW CHECKOUT
  // ==========================================

  useEffect(() => {
    const fetchPreview = async () => {
      if (
        fulfilmentType === 'Delivery' &&
        !deliveryAddress.trim()
      ) {
        setPreview(null);
        return;
      }

      try {
        const res = await apiClient.post<CheckoutResponse>(
          '/Checkout/preview',
          {
            fulfilmentType,
            deliveryAddress:
              fulfilmentType === 'Delivery'
                ? deliveryAddress.trim()
                : null
          }
        );

        setPreview(res.data);

      } catch (err: any) {
        setPreview(null);

        const message =
          err.response?.data?.message ||
          err.response?.data?.Message ||
          err.response?.data?.detail ||
          err.response?.data?.title;

        if (message) {
          showToast(message);
        }
      }
    };

    fetchPreview();
  }, [fulfilmentType, deliveryAddress]);

  // ==========================================
  // CALCULATE DISPLAY TOTAL
  // ==========================================

  const subtotal = preview?.subtotal ?? cartTotal;

  const deliveryFee =
    fulfilmentType === 'Delivery' ? DELIVERY_FEE : 0;

  const totalAmount =
    preview?.totalAmount ?? subtotal + deliveryFee;

  // ==========================================
  // MAKE PAYMENT
  // ==========================================

  const handleCheckout = async () => {
    if (toastTimeout.current) {
      clearTimeout(toastTimeout.current);
      toastTimeout.current = null;
    }

    setToast({
      text: '',
      type: ''
    });

    if (cartItems.length === 0) {
      showToast('Your basket is currently empty.');
      return;
    }

    if (
      fulfilmentType === 'Delivery' &&
      !deliveryAddress.trim()
    ) {
      showToast('Please enter your delivery address.');
      return;
    }

    setProcessing(true);

    try {
      const res = await apiClient.post<CheckoutResponse>(
        '/Checkout',
        {
          fulfilmentType,
          deliveryAddress:
            fulfilmentType === 'Delivery'
              ? deliveryAddress.trim()
              : null
        }
      );

      navigate('/order-success', {
        state: {
          order: res.data
        }
      });

    } catch (err: any) {
      const errorMessage =
        err.response?.data?.message ||
        err.response?.data?.Message ||
        err.response?.data?.detail ||
        err.response?.data?.title ||
        'Something went wrong while processing your order.';

      if (/insufficient wallet balance/i.test(errorMessage)) {
        showToast(
          'Insufficient wallet balance. Please fund your wallet before placing your order.'
        );

      } else if (
        /insufficient stock|requested.*available|stock/i.test(errorMessage)
      ) {
        showToast(
          `The quantity requested exceeds the available stock. ${errorMessage}`
        );

      } else {
        showToast(errorMessage);
      }

    } finally {
      setProcessing(false);
    }
  };

  // ==========================================
  // LOADING SCREEN
  // ==========================================

  if (loading) {
    return (
      <div className="dashboard-layout">
        <UserNav />

        <div className="content-area">
          <p>Loading checkout...</p>
        </div>
      </div>
    );
  }

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <div className="dashboard-layout">
      <UserNav />

      <div className="content-area">

        {/* FLOATING ERROR NOTIFICATION */}
        {toast.text && (
          <div
            role="alert"
            aria-live="assertive"
            style={{
              position: 'fixed',
              bottom: '90px', // Moves it down to the bottom
              right: '20px',  // Moves it to the right side
              left: 'auto',   // Removes the old left positioning
              width: '300px',
              maxWidth: 'calc(100vw - 40px)',
              minHeight: '48px',
              boxSizing: 'border-box',
              padding: '0.65rem 1rem',
              borderRadius: '50px',
              backgroundColor: '#FEE2E2',
              color: '#991B1B',
              border: '1px solid #FCA5A5',
              fontWeight: '600',
              fontSize: '0.85rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
              boxShadow: '0 4px 12px rgba(0, 0, 0, 0.08)',
              zIndex: 99999,
              animation: 'checkoutToastIn 0.2s ease-out'
            }}
          >
             {toast.text}
          </div>
        )}

        {/* PAGE HEADING */}
        <div style={{ marginBottom: '2rem' }}>
          <h1>Checkout</h1>
          <p>Review your order and select your fulfilment option.</p>
        </div>

        {/* ORDER ITEMS */}
        <div className="card" style={{ marginBottom: '2rem' }}>
          <h2 style={{ marginBottom: '1.5rem' }}>
            Order Summary
          </h2>

          {cartItems.length === 0 ? (
            <p>Your basket is empty.</p>
          ) : (
            cartItems.map((item) => (
              <div
                key={item.productId}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '1rem',
                  padding: '1rem 0',
                  borderBottom: '1px solid var(--border-color)'
                }}
              >
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '1rem'
                }}>
                  <img
                    src={getImageUrl(item.productImage)}
                    alt={item.productName}
                    style={{
                      width: '55px',
                      height: '55px',
                      objectFit: 'cover',
                      borderRadius: '8px'
                    }}
                  />

                  <div>
                    <strong>{item.productName}</strong>

                    <p style={{ margin: '0.25rem 0 0' }}>
                      Quantity: {item.quantity}
                    </p>
                  </div>
                </div>

                <strong>{formatZAR(item.subtotal)}</strong>
              </div>
            ))
          )}
        </div>

        {/* FULFILMENT AND PAYMENT SUMMARY SIDE BY SIDE */}
        <div className="checkout-options-layout">

          {/* FULFILMENT OPTION */}
          <div className="card">
            <h2 style={{ marginBottom: '1rem' }}>
              Fulfilment Option
            </h2>

            <label
              htmlFor="fulfilmentType"
              style={{
                display: 'block',
                marginBottom: '0.5rem',
                fontWeight: '600'
              }}
            >
              Choose how you would like to receive your order.
            </label>

            <select
              id="fulfilmentType"
              value={fulfilmentType}
              onChange={(e) => {
                setFulfilmentType(
                  e.target.value as 'Delivery' | 'Collection'
                );
              }}
              style={{
                width: '100%',
                padding: '0.85rem',
                borderRadius: '8px',
                border: '1px solid var(--border-color)',
                fontSize: '1rem'
              }}
            >
              <option value="Collection">Collection</option>
              <option value="Delivery">Delivery</option>
            </select>

            {/* DELIVERY ADDRESS */}
            {fulfilmentType === 'Delivery' && (
              <div style={{ marginTop: '1.5rem' }}>
                <label
                  htmlFor="deliveryAddress"
                  style={{
                    display: 'block',
                    marginBottom: '0.5rem',
                    fontWeight: '600'
                  }}
                >
                  Delivery Address
                </label>

                <textarea
                  id="deliveryAddress"
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder="Enter your full delivery address."
                  rows={3}
                  style={{
                    width: '100%',
                    padding: '0.85rem',
                    borderRadius: '8px',
                    border: '1px solid var(--border-color)',
                    fontSize: '1rem',
                    resize: 'vertical'
                  }}
                />

                <small style={{ color: 'var(--text-muted)' }}>
                  A delivery fee of R30.00 will be added to your order.
                </small>
              </div>
            )}

            {fulfilmentType === 'Collection' && (
              <p style={{
                marginTop: '1rem',
                color: '#065F46'
              }}>
                Collection is free. No delivery address is required.
              </p>
            )}
          </div>

          {/* PAYMENT SUMMARY */}
          <div className="card">
            <h2 style={{ marginBottom: '1.5rem' }}>
              Payment Summary
            </h2>

            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              marginBottom: '1rem'
            }}>
              <span>Subtotal:</span>
              <strong>{formatZAR(subtotal)}</strong>
            </div>

            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              marginBottom: '1rem'
            }}>
              <span>Delivery Fee:</span>
              <strong>{formatZAR(deliveryFee)}</strong>
            </div>

            <hr style={{
              border: 'none',
              borderTop: '1px solid var(--border-color)',
              margin: '1rem 0'
            }} />

            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              marginBottom: '1.5rem',
              fontSize: '1.2rem',
              fontWeight: 'bold'
            }}>
              <span>Total:</span>
              <span>{formatZAR(totalAmount)}</span>
            </div>

            <button
              onClick={handleCheckout}
              disabled={
                processing ||
                cartItems.length === 0 ||
                (fulfilmentType === 'Delivery' &&
                  !deliveryAddress.trim())
              }
              className="btn btn-primary"
              style={{
                width: '100%',
                padding: '1rem',
                fontSize: '1rem',
                opacity: processing ? 0.7 : 1
              }}
            >
              {processing ? 'Processing Payment...' : 'Make Payment'}
            </button>

            <button
              onClick={() => navigate('/basket')}
              className="btn btn-outline"
              disabled={processing}
              style={{
                width: '100%',
                marginTop: '0.75rem',
                padding: '0.85rem'
              }}
            >
              Back to Basket
            </button>
          </div>

        </div>

      </div>

      {/* NOTIFICATION AND RESPONSIVE LAYOUT STYLES */}
      <style>
        {`
          @keyframes checkoutToastIn {
            from {
              opacity: 0;
              transform: translateY(5px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }

          .checkout-options-layout {
            display: grid;
            grid-template-columns: minmax(0, 1fr) minmax(300px, 380px);
            gap: 2rem;
            align-items: start;
          }

          .checkout-options-layout > .card {
            min-width: 0;
            margin-bottom: 2rem;
          }

          @media (max-width: 768px) {
            .checkout-options-layout {
              grid-template-columns: 1fr;
              gap: 0;
            }
          }
        `}
      </style>
    </div>
  );
};

export default Checkout;
