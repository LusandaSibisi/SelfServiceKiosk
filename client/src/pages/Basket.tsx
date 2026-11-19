
import { useState, useEffect } from 'react';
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

  // Global UI State
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  // ==========================================
  // FETCH CART
  // ==========================================

  const fetchCart = async () => {
    try {
      setError('');

      const res = await apiClient.get<CartResponse>('/Cart');

      setCartItems(res.data.items || []);
      setCartTotal(res.data.total || 0);

    } catch (err: any) {
      setError(
        err.response?.data?.title ||
        'Failed to load your basket.'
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
    setError('');
    setSuccess('');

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
        setSuccess('Item quantity increased successfully.');
      } else {
        setSuccess('Item quantity decreased successfully.');
      }

    } catch (err: any) {
      const errorMsg =
        err.response?.data?.detail ||
        err.response?.data?.title ||
        '';

      const isStockError =
        /stock|quantity|insufficient|available/i.test(errorMsg);

      setError(
        isStockError
          ? 'Exceeded available stock quantity.'
          : errorMsg || `Failed to ${action} item.`
      );
    }
  };

  // ==========================================
  // CHECKOUT
  // ==========================================

  const handleCheckout = () => {
    if (cartItems.length === 0) {
      setError('Your basket is currently empty.');
      return;
    }

    alert(
      `Proceeding to checkout with total: ${formatZAR(cartTotal)}`
    );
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

      <div className="content-area">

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

        {/* SUCCESS MESSAGE */}
        {success && (
          <div style={{
            color: '#065F46',
            backgroundColor: '#D1FAE5',
            border: '1px solid #6EE7B7',
            padding: '1rem',
            borderRadius: '8px',
            marginBottom: '1rem',
            fontWeight: 'bold'
          }}>
            {success}
          </div>
        )}

        {/* ERROR MESSAGE */}
        {error && (
          <div style={{
            color: '#991B1B',
            backgroundColor: '#FEE2E2',
            border: '1px solid #FCA5A5',
            padding: '1rem',
            borderRadius: '8px',
            marginBottom: '1rem',
            fontWeight: 'bold'
          }}>
            {error}
          </div>
        )}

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
    </div>
  );
};

export default Basket;
