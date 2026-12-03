
import { useState, useEffect, useRef } from 'react';
import apiClient from '../api/apiClient';
import ProductList, { getImageUrl } from '../components/ProductList';
import Wallet from '../components/Wallet';
import Modal from '../components/Modal';
import { formatZAR } from '../utils/formatCurrency';
import UserNav from '../components/UserNav';

// ==========================================
// TYPES
// ==========================================

interface CartItem {
  productId: number;
  quantity: number;
}

interface CartResponse {
  items: CartItem[];
  total: number;
}

// ==========================================
// USER DASHBOARD
// ==========================================

const UserDashboard = () => {
  const [firstName, setFirstName] = useState('');
  const [products, setProducts] = useState<any[]>([]);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [balance, setBalance] = useState(0);
  const [activeTab, setActiveTab] = useState<'catalogue' | 'wallet'>('catalogue');

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<any>(null);

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Cart notification state
  const [cartMessage, setCartMessage] = useState({ text: '', type: '' });
  const [isAddingToCart, setIsAddingToCart] = useState(false);

  // Keeps track of the notification timer
  const toastTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ==========================================
  // SHOW FLOATING NOTIFICATION
  // ==========================================

  const showCartToast = (text: string, type: string, duration: number) => {
    // Clear the previous notification timer
    if (toastTimeout.current) {
      clearTimeout(toastTimeout.current);
    }

    setCartMessage({ text, type });

    // Automatically remove the notification
    toastTimeout.current = setTimeout(() => {
      setCartMessage({ text: '', type: '' });
      toastTimeout.current = null;
    }, duration);
  };

  // Clean up the timer when the component is removed
  useEffect(() => {
    return () => {
      if (toastTimeout.current) {
        clearTimeout(toastTimeout.current);
      }
    };
  }, []);

  // ==========================================
  // FETCH USER'S CART
  // ==========================================

  const fetchCart = async () => {
    try {
      const res = await apiClient.get<CartResponse>('/Cart');

      setCartItems(res.data.items || []);

    } catch (error) {
      console.error('Could not fetch user cart', error);
    }
  };

  // ==========================================
  // GET QUANTITY IN USER'S CART
  // ==========================================

  const getBasketQuantity = (productId: number) => {
    return cartItems
      .filter(item => item.productId === productId)
      .reduce((total, item) => total + item.quantity, 0);
  };

  // ==========================================
  // CALCULATE DISPLAYED STOCK
  // ==========================================

  const getProductWithAvailableStock = (product: any) => {
    const basketQuantity = getBasketQuantity(product.productId);

    const availableStock = Math.max(
      0,
      Number(product.stockQuantity) - basketQuantity
    );

    return {
      ...product,
      stockQuantity: availableStock,
      inStock: availableStock > 0
    };
  };

  // Products with stock adjusted for this user's basket.
  const displayedProducts = products.map(product =>
    getProductWithAvailableStock(product)
  );

  // Calculate the selected product's displayed stock.
  const displayedSelectedProduct = selectedProduct
    ? getProductWithAvailableStock(selectedProduct)
    : null;

  // ==========================================
  // FETCH PRODUCTS
  // ==========================================

  const fetchProducts = async (
    currentPage: number,
    searchQuery: string = ''
  ) => {
    try {
      const res = await apiClient.get(
        `/products/public?page=${currentPage}&pageSize=9&search=${encodeURIComponent(searchQuery)}`
      );

      // Store the original stock returned by the backend.
      // Do not modify the actual database stock here.
      const fetchedProducts = res.data.items || [];

      setProducts(fetchedProducts);
      setTotalPages(Math.ceil(res.data.totalCount / 9));

      // Update the selected product if its details are open.
      setSelectedProduct((previousProduct: any) => {
        if (!previousProduct) return null;

        const updatedSelected = fetchedProducts.find(
          (product: any) =>
            String(product.productId) === String(previousProduct.productId)
        );

        // Close the modal if the product is no longer available.
        return updatedSelected || null;
      });

    } catch (error) {
      console.error('Could not fetch products', error);
    }
  };

  // ==========================================
  // INITIAL DATA
  // ==========================================

  useEffect(() => {
    const init = async () => {
      try {
        const profileRes = await apiClient.get('/profile');
        setFirstName(profileRes.data.firstName);

        const walletRes = await apiClient.get('/wallet/balance');
        setBalance(walletRes.data.balance);

      } catch (error) {
        console.error('Could not fetch initial data', error);
      }
    };

    init();

    // Fetch the current user's basket.
    fetchCart();
  }, []);

  // ==========================================
  // SEARCH DEBOUNCE
  // ==========================================

  useEffect(() => {
    if (activeTab === 'catalogue') {
      const delayDebounceFn = setTimeout(() => {
        setPage(1);
        fetchProducts(1, searchTerm);
      }, 500);

      return () => clearTimeout(delayDebounceFn);
    }
  }, [searchTerm, activeTab]);

  // ==========================================
  // PAGINATION
  // ==========================================

  useEffect(() => {
    if (activeTab === 'catalogue') {
      fetchProducts(page, searchTerm);
    }
  }, [page]);

  // ==========================================
  // REAL-TIME PRODUCT AND CART REFRESH
  // ==========================================

  useEffect(() => {
    if (activeTab === 'catalogue') {
      const interval = setInterval(() => {
        fetchProducts(page, searchTerm);
        fetchCart();
      }, 15000);

      return () => clearInterval(interval);
    }
  }, [activeTab, page, searchTerm]);

  // ==========================================
  // ADD TO CART
  // ==========================================

  const handleAddToCart = async (productId: number) => {
    setIsAddingToCart(true);

    try {
      // Find the original product stock.
      const product = products.find(
        item => String(item.productId) === String(productId)
      );

      // Check the stock available to this user,
      // including the quantity already in their basket.
      if (product) {
        const availableStock = Math.max(
          0,
          Number(product.stockQuantity) - getBasketQuantity(productId)
        );

        if (availableStock <= 0) {
          showCartToast(
            'You have reached the available stock quantity.',
            'error',
            3000
          );

          return;
        }
      }

      // Add the product to the user's basket.
      await apiClient.post('/Cart/add', {
        productId,
        quantity: 1
      });

      // Refresh the basket after a successful addition.
      await fetchCart();

      showCartToast(
        'Item added to cart successfully.',
        'success',
        3000
      );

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
          : errorMsg || 'Failed to add item to cart. Please try again.',
        'error',
        4000
      );

    } finally {
      setIsAddingToCart(false);
    }
  };

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <div className="dashboard-layout">
      <UserNav />

      <div className="content-area">

        {/* ZERO BALANCE WARNING */}
        {activeTab === 'catalogue' && balance === 0 && (
          <div style={{
            backgroundColor: '#FEF3C7',
            border: '1px solid #F59E0B',
            color: '#92400E',
            padding: '1.5rem',
            borderRadius: '12px',
            marginBottom: '2rem',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <div>
              <h3 style={{ margin: 0, color: '#92400E' }}>
                Welcome, {firstName || 'User'}! You need funds to shop.
              </h3>

              <p style={{ margin: 0, color: '#B45309' }}>
                Please add funds to your wallet to start buying products.
              </p>
            </div>

            <button
              onClick={() => setActiveTab('wallet')}
              className="btn btn-primary"
              style={{
                width: 'auto',
                backgroundColor: '#F59E0B'
              }}
            >
              Fund Account
            </button>
          </div>
        )}

        {/* CATALOGUE */}
        {activeTab === 'catalogue' && (
          <>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '3rem',
              flexWrap: 'wrap',
              gap: '1rem'
            }}>
              <h1 style={{ margin: 0 }}>
                Browse Catalogue
              </h1>

              {/* SEARCH BAR AND FLOATING NOTIFICATION */}
              <div style={{
                position: 'relative',
                width: '300px',
                maxWidth: '100%'
              }}>

                {/* SMALL FLOATING NOTIFICATION */}
                {cartMessage.text && (
                  <div
                    role="status"
                    aria-live="polite"
                    style={{
                      position: 'absolute',
                      bottom: 'calc(100% + 8px)',
                      right: 0,
                      width: '100%',
                      minHeight: '48px',
                      boxSizing: 'border-box',
                      padding: '0.65rem 1rem',
                      borderRadius: '50px',
                      backgroundColor: cartMessage.type === 'success'
                        ? '#D1FAE5'
                        : '#FEE2E2',
                      color: cartMessage.type === 'success'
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
                      zIndex: 1000,
                      animation: 'userDashboardToastIn 0.2s ease-out'
                    }}
                  >
                    {cartMessage.type === 'success' ? '✓ ' : '⚠ '}
                    {cartMessage.text}
                  </div>
                )}

                {/* SEARCH INPUT */}
                <input
                  type="text"
                  placeholder="Search products..."
                  className="form-control"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  style={{
                    width: '100%',
                    borderRadius: '50px',
                    padding: '0.75rem 1.5rem',
                    minHeight: '48px',
                    boxSizing: 'border-box'
                  }}
                />
              </div>
            </div>

            <ProductList
              products={displayedProducts}
              isAdmin={false}
              onProductClick={(product) => {
                // Store the original product rather than the
                // already-adjusted product from ProductList.
                const originalProduct = products.find(
                  item =>
                    String(item.productId) === String(product.productId)
                );

                setSelectedProduct(originalProduct || product);
              }}
              onAddToCart={handleAddToCart}
              currentPage={page}
              totalPages={totalPages}
              onPageChange={(newPage) => setPage(newPage)}
            />
          </>
        )}

        {/* WALLET */}
        {activeTab === 'wallet' && (
          <>
            <div style={{ marginBottom: '2rem' }}>
              <h1>My Wallet</h1>
            </div>

            <Wallet />
          </>
        )}

      </div>

      {/* PRODUCT DETAILS MODAL */}
      <Modal
        isOpen={!!selectedProduct}
        onClose={() => {
          setSelectedProduct(null);
        }}
        title=""
        maxWidth="1100px"
      >
        {displayedSelectedProduct && (
          <div style={{ padding: '1rem' }}>

            <div style={{
              display: 'grid',
              gridTemplateColumns: '1.2fr 1fr',
              gap: '4rem'
            }}>

              {/* PRODUCT IMAGE */}
              <div style={{
                backgroundColor: '#F8FAFC',
                borderRadius: '24px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '3rem',
                minHeight: '500px'
              }}>
                <img
                  src={getImageUrl(displayedSelectedProduct.productImage)}
                  alt={displayedSelectedProduct.name}
                  style={{
                    width: '100%',
                    maxHeight: '500px',
                    objectFit: 'contain'
                  }}
                />
              </div>

              {/* PRODUCT INFORMATION */}
              <div style={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center'
              }}>

                <span style={{
                  display: 'inline-block',
                  padding: '0.5rem 1rem',
                  borderRadius: '999px',
                  fontSize: '0.9rem',
                  fontWeight: 'bold',
                  marginBottom: '1.5rem',
                  alignSelf: 'flex-start',
                  backgroundColor: displayedSelectedProduct.inStock
                    ? '#D1FAE5'
                    : '#FEE2E2',
                  color: displayedSelectedProduct.inStock
                    ? '#065F46'
                    : '#991B1B'
                }}>
                  {displayedSelectedProduct.inStock
                    ? `Available: ${displayedSelectedProduct.stockQuantity}`
                    : 'Out of Stock'}
                </span>

                <h1 style={{
                  marginBottom: '1rem',
                  fontSize: '3rem',
                  fontWeight: '800',
                  lineHeight: '1.1',
                  color: 'var(--text-main)'
                }}>
                  {displayedSelectedProduct.name}
                </h1>

                <h2 style={{
                  color: 'var(--text-main)',
                  marginBottom: '2rem',
                  fontSize: '2.5rem',
                  fontWeight: '600'
                }}>
                  {formatZAR(displayedSelectedProduct.price)}
                </h2>

                <p style={{
                  fontSize: '1.2rem',
                  lineHeight: '1.7',
                  marginBottom: '2rem',
                  color: 'var(--text-muted)'
                }}>
                  {displayedSelectedProduct.description ||
                    'No description available for this product.'}
                </p>

                <button
                  onClick={() => handleAddToCart(displayedSelectedProduct.productId)}
                  disabled={!displayedSelectedProduct.inStock || isAddingToCart}
                  className="btn btn-primary"
                  style={{
                    width: '100%',
                    padding: '1.5rem 2rem',
                    fontSize: '1.4rem',
                    borderRadius: '50px',
                    opacity: (!displayedSelectedProduct.inStock || isAddingToCart)
                      ? 0.5
                      : 1,
                    cursor: (!displayedSelectedProduct.inStock || isAddingToCart)
                      ? 'not-allowed'
                      : 'pointer',
                    boxShadow: '0 10px 25px rgba(79, 70, 229, 0.2)'
                  }}
                >
                  {isAddingToCart
                    ? 'Adding to Cart...'
                    : 'Add to Cart'}
                </button>

              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* NOTIFICATION ANIMATION */}
      <style>
        {`
          @keyframes userDashboardToastIn {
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

export default UserDashboard;
