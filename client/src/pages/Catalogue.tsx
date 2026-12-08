
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../api/apiClient';
import ProductList, { getImageUrl } from '../components/ProductList';
import Modal from '../components/Modal';
import { formatZAR } from '../utils/formatCurrency';
import UserNav from '../components/UserNav';

// UI COMPONENTS
import ErrorAlert from '../components/ui/ErrorAlert';
import LoadingState from '../components/ui/LoadingState';
import EmptyState from '../components/ui/EmptyState';

interface CartItem {
  productId: number;
  quantity: number;
}

interface CartResponse {
  items: CartItem[];
  total: number;
}

const Catalogue = () => {
  const [firstName, setFirstName] = useState('');
  const [products, setProducts] = useState<any[]>([]);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [balance, setBalance] = useState(0);

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<any>(null);

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const [apiError, setApiError] = useState<any>(null);

  // Notification state
  const [toast, setToast] = useState({ text: '', type: '' });
  const [isAddingToCart, setIsAddingToCart] = useState(false);

  const navigate = useNavigate();

  const fetchCart = async () => {
    try {
      const res = await apiClient.get<CartResponse>('/Cart');
      setCartItems(res.data.items || []);
    } catch (error) {
      console.error('Could not fetch user cart', error);
    }
  };

  const getBasketQuantity = (productId: number) => {
    return cartItems
      .filter(item => item.productId === productId)
      .reduce((total, item) => total + item.quantity, 0);
  };

  const getProductWithAvailableStock = (product: any) => {
    const basketQuantity = getBasketQuantity(product.productId);
    const availableStock = Math.max(0, Number(product.stockQuantity) - basketQuantity);

    return {
      ...product,
      stockQuantity: availableStock,
      inStock: availableStock > 0
    };
  };

  const displayedProducts = products.map(product => getProductWithAvailableStock(product));

  const displayedSelectedProduct = selectedProduct
    ? getProductWithAvailableStock(selectedProduct)
    : null;

  const fetchProducts = async (currentPage: number, searchQuery: string = '') => {
    try {
      setLoading(true);
      setApiError(null);

      const res = await apiClient.get(
        `/products/public?page=${currentPage}&pageSize=9&search=${encodeURIComponent(searchQuery)}`
      );

      const fetchedProducts = res.data.items || [];

      setProducts(fetchedProducts);
      setTotalPages(Math.ceil(res.data.totalCount / 9) || 1);

      setSelectedProduct((previousProduct: any) => {
        if (!previousProduct) return previousProduct;

        const updatedSelected = fetchedProducts.find(
          (product: any) =>
            String(product.productId) === String(previousProduct.productId)
        );

        return updatedSelected || previousProduct;
      });

    } catch (error: any) {
      setApiError(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const init = async () => {
      try {
        const profileRes = await apiClient.get('/profile');
        setFirstName(profileRes.data.firstName);

        const walletRes = await apiClient.get('/wallet/balance');
        setBalance(walletRes.data.balance);
      } catch (error: any) {
        console.error('Could not fetch initial data', error);
      }
    };

    init();
    fetchCart();
  }, []);

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      setPage(1);
      fetchProducts(1, searchTerm);
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [searchTerm]);

  useEffect(() => {
    fetchProducts(page, searchTerm);
  }, [page]);

  useEffect(() => {
    const interval = setInterval(() => {
      fetchProducts(page, searchTerm);
      fetchCart();
    }, 15000);

    return () => clearInterval(interval);
  }, [page, searchTerm]);

  // Show a notification and automatically remove it
  const showToast = (text: string, type: string, duration: number) => {
    setToast({ text, type });

    setTimeout(() => {
      setToast({ text: '', type: '' });
    }, duration);
  };

  const handleAddToCart = async (productId: number) => {
    setIsAddingToCart(true);

    try {
      const product = products.find(
        item => String(item.productId) === String(productId)
      );

      if (product) {
        const availableStock = Math.max(
          0,
          Number(product.stockQuantity) - getBasketQuantity(productId)
        );

        if (availableStock <= 0) {
          showToast(
            'You have reached the available stock quantity.',
            'error',
            3000
          );

          setIsAddingToCart(false);
          return;
        }
      }

      await apiClient.post('/Cart/add', { productId, quantity: 1 });

      await fetchCart();

      showToast(
        'Item added to cart successfully.',
        'success',
        3000
      );

    } catch (err: any) {
      showToast(
        err.friendlyMessage || 'Failed to add item to cart.',
        'error',
        4000
      );
    } finally {
      setIsAddingToCart(false);
    }
  };

  return (
    <div className="dashboard-layout">
      <UserNav />

      <div className="content-area">
        {apiError && (
          <ErrorAlert
            error={apiError}
            onClose={() => setApiError(null)}
          />
        )}

        {balance === 0 && (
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
              onClick={() => navigate('/wallet')}
              className="btn btn-primary"
              style={{
                width: 'auto',
                backgroundColor: '#F59E0B',
                minHeight: '48px'
              }}
            >
              Fund Account
            </button>
          </div>
        )}

        {/* PAGE HEADING AND SEARCH BAR */}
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
            {toast.text && (
              <div
                role="status"
                aria-live="polite"
                style={{
                  position: 'absolute',
                  bottom: '90px', 
                  right: '20px',  
                  left: 'auto',   
                  width: '100%',
                  minHeight: '48px',
                  boxSizing: 'border-box',
                  padding: '0.65rem 1rem',
                  borderRadius: '50px',
                  backgroundColor:
                    toast.type === 'success' ? '#D1FAE5' : '#FEE2E2',
                  color:
                    toast.type === 'success' ? '#065F46' : '#991B1B',
                  border: `1px solid ${
                    toast.type === 'success' ? '#6EE7B7' : '#FCA5A5'
                  }`,
                  fontSize: '0.85rem',
                  fontWeight: '600',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  textAlign: 'center',
                  boxShadow: '0 4px 12px rgba(0, 0, 0, 0.08)',
                  zIndex: 1000,
                  animation: 'catalogueToastIn 0.2s ease-out'
                }}
              >
                {toast.type === 'success' ? '✓ ' : '⚠ '}
                {toast.text}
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

        {loading && products.length === 0 && (
          <LoadingState message="Loading catalogue..." />
        )}

        {!loading && products.length === 0 && !apiError && (
          <EmptyState
            title="No Products Found"
            description={
              searchTerm
                ? `No results found for "${searchTerm}". Try a different search term.`
                : "There are no products available right now."
            }
            actionText={searchTerm ? "Clear Search" : undefined}
            onAction={() => setSearchTerm('')}
          />
        )}

        {products.length > 0 && (
          <ProductList
            products={displayedProducts}
            isAdmin={false}
            onProductClick={(product) => {
              const originalProduct = products.find(
                item => String(item.productId) === String(product.productId)
              );

              setSelectedProduct(originalProduct || product);
            }}
            onAddToCart={handleAddToCart}
            currentPage={page}
            totalPages={totalPages}
            onPageChange={(newPage) => setPage(newPage)}
          />
        )}
      </div>

      {/* PRODUCT DETAILS MODAL */}
      <Modal
        isOpen={!!selectedProduct}
        onClose={() => setSelectedProduct(null)}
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
                  onClick={() =>
                    handleAddToCart(displayedSelectedProduct.productId)
                  }
                  disabled={!displayedSelectedProduct.inStock || isAddingToCart}
                  className="btn btn-primary"
                  style={{
                    width: '100%',
                    padding: '1.5rem 2rem',
                    fontSize: '1.4rem',
                    borderRadius: '50px',
                    opacity:
                      (!displayedSelectedProduct.inStock || isAddingToCart)
                        ? 0.5
                        : 1,
                    cursor:
                      (!displayedSelectedProduct.inStock || isAddingToCart)
                        ? 'not-allowed'
                        : 'pointer',
                    boxShadow: '0 10px 25px rgba(79, 70, 229, 0.2)',
                    minHeight: '60px'
                  }}
                >
                  {isAddingToCart ? 'Adding to Cart...' : 'Add to Cart'}
                </button>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* NOTIFICATION ANIMATION */}
      <style>
        {`
          @keyframes catalogueToastIn {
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

export default Catalogue;
