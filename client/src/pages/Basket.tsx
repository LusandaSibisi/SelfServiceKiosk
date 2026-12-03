
import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../api/apiClient';
import UserNav from '../components/UserNav';
import { formatZAR } from '../utils/formatCurrency';
import { getImageUrl } from '../components/ProductList';

// ==========================================
// TYPES
// ==========================================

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

// ==========================================
// BASKET COMPONENT
// ==========================================

const Basket = () => {
  const navigate = useNavigate();

  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [cartTotal, setCartTotal] = useState<number>(0);
  const [loading, setLoading] = useState(true);

  // Notification state
  const [cartMessage, setCartMessage] = useState({
    text: '',
    type: ''
  });

  const toastTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ==========================================
  // SHOW FLOATING NOTIFICATION
  // ==========================================

  const showCartToast = (
    text: string,
    type: string,
    duration: number = 3000
  ) => {
    if (toastTimeout.current) {
      clearTimeout(toastTimeout.current);
    }

    setCartMessage({ text, type });

    toastTimeout.current = setTimeout(() => {
      setCartMessage({ text: '', type: '' });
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

  const fetchCart = async () => {
    try {
      const res = await apiClient.get<CartResponse>('/Cart');

      setCartItems(res.data.items || []);
      setCartTotal(res.data.total || 0);

    } catch (err: any) {
      showCartToast(
        err.response?.data?.title || 'Failed to load your basket.',
        'error'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCart();
  }, []);

  // ==========================================
  // UPDATE CART QUANTITY
  // ==========================================

  const handleUpdateQuantity = async (
    productId: number,
    action: 'add' | 'remove'
  ) => {
    try {
      const endpoint =
        action === 'add'
          ? '/Cart/add'
          : '/Cart/remove';

      const res = await apiClient.post<CartResponse>(endpoint, {
        productId: productId,
        quantity: 1
      });

      // Update basket using the latest backend response.
      setCartItems(res.data.items || []);
      setCartTotal(res.data.total || 0);

      if (action === 'add') {
        showCartToast(
          'Item quantity increased successfully.',
          'success'
        );
      } else {
        showCartToast(
          'Item quantity decreased successfully.',
          'decrease'
        );
      }

    } catch (err: any) {
      const errorMsg =
        err.response?.data?.detail ||
        err.response?.data?.title ||
        '';

      const isStockError =
        /stock|quantity|insufficient|available/i.test(errorMsg);

      showCartToast(
        isStockError
          ? 'Exceeded available stock quantity.'
          : errorMsg || `Failed to ${action} item.`,
        'error',
        4000
      );
    }
  };

  // ==========================================
  // CHECKOUT
  // ==========================================

  const handleCheckout = () => {
    if (cartItems.length === 0) {
      showCartToast('Your basket is currently empty.', 'error');
      return;
    }

    navigate('/checkout');
  };

  // ==========================================
  // LOADING SCREEN
  // ==========================================

  if (loading) {
    return (
      <div className="dashboard-layout">
        <UserNav />

        <div className="content-area">
          <p>Loading your basket...</p>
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

      <div className="content-area" style={{ position: 'relative' }}>

        {/* FLOATING BASKET NOTIFICATION */}
        {cartMessage.text && (
          <div
            role="status"
            aria-live="polite"
            style={{
              position: 'fixed',
              top: '165px',
              left: 'max(20px, calc((100vw - 1136px) / 2))',
              width: '300px',
              maxWidth: 'calc(100vw - 40px)',
              minHeight: '48px',
              boxSizing: 'border-box',
              padding: '0.65rem 1rem',
              borderRadius: '50px',

              // Green for increase, red for decrease and errors
              backgroundColor:
                cartMessage.type === 'success'
                  ? '#D1FAE5'
                  : '#FEE2E2',

              color:
                cartMessage.type === 'success'
                  ? '#065F46'
                  : '#991B1B',

              border: `1px solid ${
                cartMessage.type === 'success'
                  ? '#6EE7B7'
                  : '#FCA5A5'
              }`,

              fontWeight: '600',
              fontSize: '0.85rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
              boxShadow: '0 4px 12px rgba(0, 0, 0, 0.08)',
              zIndex: 99999,
              animation: 'basketToastIn 0.2s ease-out'
            }}
          >
            {cartMessage.type === 'success' ? '✓ ' : '⚠ '}
            {cartMessage.text}
          </div>
        )}

        {/* HEADER */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '2rem'
        }}>
          <div>
            <h1 style={{ marginBottom: '0.5rem' }}>
              My Basket
            </h1>

            <p>
              Review your items before checking out.
            </p>
          </div>

          {/* BACK BUTTON */}
          <button
            onClick={() => navigate(-1)}
            className="btn btn-outline"
            style={{
              width: 'auto',
              padding: '0.75rem 1.5rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}
          >
            <span>←</span>
            Back
          </button>
        </div>

        {/* CART TABLE */}
        <div className="card" style={{
          padding: 0,
          overflow: 'hidden'
        }}>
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
                <th style={{ padding: '1rem' }}>
                  Product
                </th>

                <th style={{ padding: '1rem' }}>
                  Price
                </th>

                <th style={{
                  padding: '1rem',
                  textAlign: 'center'
                }}>
                  Quantity
                </th>

                <th style={{
                  padding: '1rem',
                  textAlign: 'right'
                }}>
                  Subtotal
                </th>
              </tr>
            </thead>

            <tbody>
              {cartItems.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    style={{
                      padding: '3rem',
                      textAlign: 'center',
                      color: 'var(--text-muted)'
                    }}
                  >
                    Your basket is currently empty.
                  </td>
                </tr>
              ) : (
                cartItems.map((item) => (
                  <tr
                    key={item.productId}
                    style={{
                      borderBottom: '1px solid var(--border-color)'
                    }}
                  >

                    {/* PRODUCT INFO */}
                    <td style={{
                      padding: '1rem',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '1rem'
                    }}>
                      <img
                        src={getImageUrl(item.productImage)}
                        alt={item.productName}
                        style={{
                          width: '60px',
                          height: '60px',
                          objectFit: 'cover',
                          borderRadius: '8px',
                          border: '1px solid var(--border-color)'
                        }}
                      />

                      <span style={{ fontWeight: '500' }}>
                        {item.productName}
                      </span>
                    </td>

                    {/* PRICE */}
                    <td style={{ padding: '1rem' }}>
                      {formatZAR(item.price)}
                    </td>

                    {/* QUANTITY CONTROLS */}
                    <td style={{ padding: '1rem' }}>
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '0.5rem'
                      }}>

                        {/* REMOVE ONE ITEM */}
                        <button
                          onClick={() =>
                            handleUpdateQuantity(
                              item.productId,
                              'remove'
                            )
                          }
                          className="btn btn-outline"
                          style={{
                            width: '30px',
                            height: '30px',
                            padding: 0,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                          }}
                        >
                          -
                        </button>

                        {/* CURRENT QUANTITY */}
                        <span style={{
                          fontWeight: '600',
                          width: '30px',
                          textAlign: 'center'
                        }}>
                          {item.quantity}
                        </span>

                        {/* ADD ONE ITEM */}
                        <button
                          onClick={() =>
                            handleUpdateQuantity(
                              item.productId,
                              'add'
                            )
                          }
                          className="btn btn-outline"
                          style={{
                            width: '30px',
                            height: '30px',
                            padding: 0,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                          }}
                        >
                          +
                        </button>

                      </div>
                    </td>

                    {/* SUBTOTAL */}
                    <td style={{
                      padding: '1rem',
                      textAlign: 'right',
                      fontWeight: 'bold'
                    }}>
                      {formatZAR(item.subtotal)}
                    </td>

                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* ORDER SUMMARY & CHECKOUT */}
        {cartItems.length > 0 && (
          <div style={{
            display: 'flex',
            justifyContent: 'flex-end',
            marginTop: '2rem'
          }}>
            <div style={{
              width: '300px',
              backgroundColor: '#F8FAFC',
              padding: '1.5rem',
              borderRadius: '8px',
              border: '1px solid var(--border-color)'
            }}>

              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginBottom: '1rem',
                fontSize: '1.2rem',
                fontWeight: 'bold'
              }}>
                <span>Total:</span>

                <span>
                  {formatZAR(cartTotal)}
                </span>
              </div>

              <button
                onClick={handleCheckout}
                className="btn btn-primary"
                style={{
                  width: '100%',
                  padding: '1rem',
                  fontSize: '1rem'
                }}
              >
                Proceed to Checkout
              </button>

            </div>
          </div>
        )}

      </div>

      {/* NOTIFICATION ANIMATION */}
      <style>
        {`
          @keyframes basketToastIn {
            from {
              opacity: 0;
              transform: translateY(5px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }
        `}
      </style>
    </div>
  );
};

export default Basket;
