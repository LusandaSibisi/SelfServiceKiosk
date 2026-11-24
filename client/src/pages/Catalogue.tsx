import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../api/apiClient';
import ProductList, { getImageUrl } from '../components/ProductList';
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

const Catalogue = () => {
  const [firstName, setFirstName] = useState('');
  const [products, setProducts] = useState<any[]>([]);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [balance, setBalance] = useState(0);

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<any>(null);

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Cart Feedback State
  const [cartMessage, setCartMessage] = useState({ text: '', type: '' });
  const [catalogueMessage, setCatalogueMessage] = useState({
  text: '',
  type: ''
});
  const [isAddingToCart, setIsAddingToCart] = useState(false);

  const navigate = useNavigate();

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
    const availableStock = Math.max(0, Number(product.stockQuantity) - basketQuantity);

    return {
      ...product,
      stockQuantity: availableStock,
      inStock: availableStock > 0
    };
  };

  const displayedProducts = products.map(product =>
    getProductWithAvailableStock(product)
  );

  const displayedSelectedProduct = selectedProduct
    ? getProductWithAvailableStock(selectedProduct)
    : null;

  // ==========================================
  // FETCH PRODUCTS
  // ==========================================
  const fetchProducts = async (currentPage: number, searchQuery: string = '') => {
    try {
      const res = await apiClient.get(
        `/products/public?page=${currentPage}&pageSize=9&search=${encodeURIComponent(searchQuery)}`
      );

      const fetchedProducts = res.data.items || [];
      setProducts(fetchedProducts);
      setTotalPages(Math.ceil(res.data.totalCount / 9));

      setSelectedProduct((previousProduct: any) => {
        if (!previousProduct) return previousProduct;
        const updatedSelected = fetchedProducts.find(
          (product: any) => String(product.productId) === String(previousProduct.productId)
        );
        return updatedSelected || previousProduct;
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
    fetchCart();
  }, []);

  // ==========================================
  // SEARCH DEBOUNCE & PAGINATION
  // ==========================================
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

  // ==========================================
  // REAL-TIME REFRESH
  // ==========================================
  useEffect(() => {
    const interval = setInterval(() => {
      fetchProducts(page, searchTerm);
      fetchCart();
    }, 15000);

    return () => clearInterval(interval);
  }, [page, searchTerm]);

  
// ==========================================
// ADD TO CART
// ==========================================
const handleAddToCart = async (productId: number) => {
  setIsAddingToCart(true);
  setCartMessage({ text: '', type: '' });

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
        const errorMessage = {
          text: 'You have reached the available stock quantity.',
          type: 'error'
        };

        setCartMessage(errorMessage);
        setCatalogueMessage(errorMessage);
        setIsAddingToCart(false);
        return;
      }
    }

    await apiClient.post('/Cart/add', {
      productId,
      quantity: 1
    });

    await fetchCart();

    const successMessage = {
      text: 'Item added to cart successfully.',
      type: 'success'
    };

    setCartMessage(successMessage);
    setCatalogueMessage({
        text: 'Item added to cart successfully.',
        type: 'success'
    });

    setTimeout(() => {
      setCartMessage({ text: '', type: '' });
      setCatalogueMessage({ text: '', type: '' });
    }, 3000);

  } catch (err: any) {
    const errorMsg =
      err.response?.data?.detail ||
      err.response?.data?.title ||
      '';

    const isStockError = /stock|quantity|insufficient|available/i.test(errorMsg);

    const errorMessage = {
      text: isStockError
        ? 'Exceeded available stock quantity.'
        : errorMsg || 'Failed to add item to cart. Please try again.',
      type: 'error'
    };

    setCartMessage(errorMessage);
    setCatalogueMessage(errorMessage);

    setTimeout(() => {
      setCartMessage({ text: '', type: '' });
      setCatalogueMessage({ text: '', type: '' });
    }, 4000);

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

        <h1 style={{
            color: 'red',
            backgroundColor: 'yellow',
            padding: '20px',
            fontSize: '30px'
        }}>
            TESTING CATALOGUE PAGE
        </h1>


        {/* ZERO BALANCE WARNING */}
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
              style={{ width: 'auto', backgroundColor: '#F59E0B' }}
            >
              Fund Account
            </button>
          </div>
        )}

        {/* CATALOGUE HEADER */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '3rem',
          flexWrap: 'wrap',
          gap: '1rem'
        }}>
            
          <h1 style={{ margin: 0 }}>Browse Catalogue</h1>

          <input
            type="text"
            placeholder="Search products..."
            className="form-control"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              width: '300px',
              borderRadius: '50px',
              padding: '0.75rem 1.5rem'
            }}
          />
        </div>

        {/* CATALOGUE NOTIFICATION */}
        {catalogueMessage.text && (
        <div style={{
            backgroundColor: 'yellow',
            color: 'black',
            padding: '15px',
            marginBottom: '20px',
            fontWeight: 'bold'
        }}>
            Catalogue notification test
        </div>
        )}
        

        {/* PRODUCT LIST */}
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
      </div>

      {/* PRODUCT DETAILS MODAL */}
      <Modal
        isOpen={!!selectedProduct}
        onClose={() => {
          setSelectedProduct(null);
          setCartMessage({ text: '', type: '' });
        }}
        title=""
        maxWidth="1100px"
      >
        {displayedSelectedProduct && (
          <div style={{ padding: '1rem' }}>
            {/* CART SUCCESS / ERROR MESSAGE */}
            {cartMessage.text && (
              <div style={{
                padding: '1rem',
                marginBottom: '1.5rem',
                borderRadius: '10px',
                backgroundColor: cartMessage.type === 'success' ? '#D1FAE5' : '#FEE2E2',
                color: cartMessage.type === 'success' ? '#065F46' : '#991B1B',
                border: `1px solid ${cartMessage.type === 'success' ? '#6EE7B7' : '#FCA5A5'}`,
                fontWeight: 'bold',
                textAlign: 'center',
                fontSize: '1rem'
              }}>
                {cartMessage.text}
              </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '4rem' }}>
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
                  style={{ width: '100%', maxHeight: '500px', objectFit: 'contain' }}
                />
              </div>

              {/* PRODUCT INFORMATION */}
              <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                <span style={{
                  display: 'inline-block',
                  padding: '0.5rem 1rem',
                  borderRadius: '999px',
                  fontSize: '0.9rem',
                  fontWeight: 'bold',
                  marginBottom: '1.5rem',
                  alignSelf: 'flex-start',
                  backgroundColor: displayedSelectedProduct.inStock ? '#D1FAE5' : '#FEE2E2',
                  color: displayedSelectedProduct.inStock ? '#065F46' : '#991B1B'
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
                  {displayedSelectedProduct.description || 'No description available for this product.'}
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
                    opacity: (!displayedSelectedProduct.inStock || isAddingToCart) ? 0.5 : 1,
                    cursor: (!displayedSelectedProduct.inStock || isAddingToCart) ? 'not-allowed' : 'pointer',
                    boxShadow: '0 10px 25px rgba(79, 70, 229, 0.2)'
                  }}
                >
                  {isAddingToCart ? 'Adding to Cart...' : 'Add to Cart'}
                </button>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default Catalogue;