
import React from 'react';
import { FiShoppingCart } from 'react-icons/fi';
import PageLayout from './PageLayout';

export const getImageUrl = (path: string) => {
  if (!path) return 'https://placehold.co/150x150/F1F5F9/64748B?text=No+Image';
  if (path.startsWith('http')) return path;
  return `https://localhost:7243${path}`;
};

interface Product {
  productId: number;
  name: string;
  description: string;
  price: number;
  productImage: string;
  categoryId: number;
  categoryName?: string;
  inStock?: boolean;
  stockQuantity?: number;
  isActive: boolean;
}

interface ProductListProps {
  products: Product[];
  isAdmin?: boolean;
  onDeactivate?: (id: number) => void;
  onReactivate?: (id: number) => void;
  onEdit?: (product: Product) => void;
  onProductClick?: (product: Product) => void;
  onAddToCart?: (productId: number) => void;
  currentPage: number;
  totalPages: number;
  onPageChange: (newPage: number) => void;
}

const ProductList: React.FC<ProductListProps> = ({
  products,
  isAdmin,
  onDeactivate,
  onReactivate,
  onEdit,
  onProductClick,
  onAddToCart,
  currentPage,
  totalPages,
  onPageChange
}) => {

  // ==========================================
  // REUSABLE PAGINATION
  // ==========================================

  const pagination = (
    <div style={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      gap: '1rem'
    }}>

      <button
        disabled={currentPage === 1}
        onClick={() => onPageChange(currentPage - 1)}
        className="btn btn-outline"
        style={{
          width: 'auto',
          opacity: currentPage === 1 ? 0.5 : 1
        }}
      >
        Previous
      </button>

      <span style={{
        fontWeight: '600',
        color: 'var(--text-muted)'
      }}>
        Page {currentPage} of {totalPages || 1}
      </span>

      <button
        disabled={currentPage >= totalPages}
        onClick={() => onPageChange(currentPage + 1)}
        className="btn btn-outline"
        style={{
          width: 'auto',
          opacity: currentPage >= totalPages ? 0.5 : 1
        }}
      >
        Next
      </button>

    </div>
  );


  // ==========================================
  // ADMIN VIEW: TABLE LAYOUT
  // ==========================================

  if (isAdmin) {
    return (
      <PageLayout pagination={pagination}>

        <div className="card" style={{
          padding: 0,
          overflow: 'hidden'
        }}>

          <div style={{ overflowX: 'auto' }}>

            <table style={{
              width: '100%',
              borderCollapse: 'collapse',
              textAlign: 'left',
              minWidth: '1000px'
            }}>

              <thead style={{
                backgroundColor: '#F8FAFC',
                borderBottom: '1px solid var(--border-color)'
              }}>
                <tr>
                  <th style={{ padding: '1rem', width: '50px' }}>ID</th>
                  <th style={{ padding: '1rem' }}>Product Name</th>
                  <th style={{ padding: '1rem', width: '200px' }}>Description</th>
                  <th style={{ padding: '1rem' }}>Category</th>
                  <th style={{ padding: '1rem', width: '80px' }}>Qty</th>
                  <th style={{ padding: '1rem', width: '100px' }}>Price</th>
                  <th style={{ padding: '1rem' }}>Image Path</th>
                  <th style={{
                    padding: '1rem',
                    textAlign: 'right',
                    width: '180px'
                  }}>
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody>

                {products.length === 0 ? (
                  <tr>
                    <td colSpan={8} style={{
                      padding: '2rem',
                      textAlign: 'center',
                      color: 'var(--text-muted)'
                    }}>
                      No products found.
                    </td>
                  </tr>
                ) : (

                  products.map((product) => {

                    const isInStock =
                      product.stockQuantity !== undefined
                        ? product.stockQuantity > 0
                        : (product.inStock ?? false);

                    return (
                      <tr
                        key={product.productId}
                        style={{
                          borderBottom: '1px solid var(--border-color)',
                          opacity: product.isActive === false ? 0.6 : 1
                        }}
                      >

                        <td style={{
                          padding: '1rem',
                          color: 'var(--text-muted)'
                        }}>
                          #{product.productId}
                        </td>

                        <td style={{
                          padding: '1rem',
                          fontWeight: '600'
                        }}>
                          {product.name}
                        </td>

                        <td style={{
                          padding: '1rem',
                          fontSize: '0.9rem',
                          color: 'var(--text-muted)'
                        }}>
                          <div
                            style={{
                              whiteSpace: 'nowrap',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              maxWidth: '200px'
                            }}
                            title={product.description}
                          >
                            {product.description || "—"}
                          </div>
                        </td>

                        <td style={{ padding: '1rem' }}>
                          <span style={{
                            padding: '0.25rem 0.75rem',
                            borderRadius: '999px',
                            fontSize: '0.75rem',
                            fontWeight: 'bold',
                            backgroundColor: '#F1F5F9',
                            color: '#475569'
                          }}>
                            {product.categoryName || product.categoryId}
                          </span>
                        </td>

                        <td style={{
                          padding: '1rem',
                          fontWeight: 'bold',
                          color: isInStock ? 'var(--success)' : 'var(--danger)'
                        }}>
                          {product.stockQuantity ?? 0}
                        </td>

                        <td style={{
                          padding: '1rem',
                          fontWeight: '600'
                        }}>
                          R {product.price.toFixed(2)}
                        </td>

                        <td style={{
                          padding: '1rem',
                          fontSize: '0.85rem',
                          color: 'var(--text-muted)'
                        }}>

                          <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem'
                          }}>

                            {product.productImage ? (
                              <img
                                src={getImageUrl(product.productImage)}
                                alt="Thumb"
                                style={{
                                  width: '30px',
                                  height: '30px',
                                  objectFit: 'cover',
                                  borderRadius: '4px'
                                }}
                              />
                            ) : '—'}

                            <div
                              style={{
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                maxWidth: '150px'
                              }}
                              title={product.productImage}
                            >
                              {product.productImage || "No image"}
                            </div>

                          </div>
                        </td>

                        <td style={{
                          padding: '1rem',
                          textAlign: 'right'
                        }}>

                          <div style={{
                            display: 'flex',
                            gap: '0.5rem',
                            justifyContent: 'flex-end'
                          }}>

                            <button
                              onClick={() => onEdit && onEdit(product)}
                              className="btn btn-primary"
                              style={{
                                padding: '0.4rem 0.8rem',
                                fontSize: '0.85rem',
                                width: 'auto'
                              }}
                            >
                              Edit
                            </button>

                            {product.isActive ? (

                              <button
                                onClick={() => onDeactivate && onDeactivate(product.productId)}
                                className="btn btn-outline"
                                style={{
                                  padding: '0.4rem 0.8rem',
                                  fontSize: '0.85rem',
                                  color: 'var(--danger)',
                                  borderColor: 'var(--danger)',
                                  width: 'auto'
                                }}
                              >
                                Deactivate
                              </button>

                            ) : (

                              <button
                                onClick={() => onReactivate && onReactivate(product.productId)}
                                className="btn btn-outline"
                                style={{
                                  padding: '0.4rem 0.8rem',
                                  fontSize: '0.85rem',
                                  color: 'var(--success)',
                                  borderColor: 'var(--success)',
                                  width: 'auto'
                                }}
                              >
                                Reactivate
                              </button>

                            )}

                          </div>
                        </td>

                      </tr>
                    );

                  })

                )}

              </tbody>
            </table>

          </div>
        </div>

      </PageLayout>
    );
  }


  // ==========================================
  // USER VIEW: CARD LAYOUT
  // ==========================================

  return (
    <PageLayout pagination={pagination}>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
        gap: '2rem',
        marginTop: '2rem',
        flex: 1,
        alignContent: 'start'
      }}>

        {products.length === 0 ? (

          <p>No products found.</p>

        ) : (

          products.map((product) => {

            const isInStock =
              product.inStock !== undefined
                ? product.inStock
                : (product.stockQuantity ?? 0) > 0;

            const quantity = product.stockQuantity ?? 0;

            return (
              <div
                key={product.productId}
                className="card"
                onClick={() => onProductClick && onProductClick(product)}
                style={{
                  padding: '1.5rem',
                  display: 'flex',
                  flexDirection: 'column',
                  opacity: product.isActive === false ? 0.6 : 1,
                  cursor: onProductClick ? 'pointer' : 'default',
                  transition: 'transform 0.2s, box-shadow 0.2s'
                }}

                onMouseEnter={(e) => {
                  if (onProductClick) {
                    e.currentTarget.style.transform = 'translateY(-4px)';
                    e.currentTarget.style.boxShadow = 'var(--shadow-hover)';
                  }
                }}

                onMouseLeave={(e) => {
                  if (onProductClick) {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = 'var(--shadow)';
                  }
                }}
              >

                <div style={{
                  backgroundColor: '#F8FAFC',
                  borderRadius: '12px',
                  padding: '1rem',
                  marginBottom: '1.5rem',
                  display: 'flex',
                  justifyContent: 'center'
                }}>
                  <img
                    src={getImageUrl(product.productImage)}
                    alt={product.name}
                    style={{
                      width: '100%',
                      height: '180px',
                      objectFit: 'contain'
                    }}
                  />
                </div>

                <div style={{ flexGrow: 1 }}>

                  <span style={{
                    display: 'inline-block',
                    padding: '0.25rem 0.75rem',
                    borderRadius: '999px',
                    fontSize: '0.75rem',
                    fontWeight: 'bold',
                    marginBottom: '0.75rem',
                    backgroundColor: isInStock ? '#D1FAE5' : '#FEE2E2',
                    color: isInStock ? '#065F46' : '#991B1B'
                  }}>
                    {isInStock ? `Available: ${quantity}` : 'Out of Stock'}
                  </span>

                  <h3 style={{
                    fontSize: '1.1rem',
                    fontWeight: '600',
                    marginBottom: '0.5rem',
                    lineHeight: '1.3'
                  }}>
                    {product.name}
                  </h3>

                  <p style={{
                    fontSize: '0.9rem',
                    color: 'var(--text-muted)',
                    marginBottom: '1rem',
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden'
                  }}>
                    {product.description || "No description available."}
                  </p>

                  <p style={{
                    color: 'var(--text-main)',
                    fontWeight: '700',
                    fontSize: '1.25rem',
                    marginBottom: '1rem'
                  }}>
                    R {product.price.toFixed(2)}
                  </p>

                </div>

                {/* ADD TO CART BUTTON */}

                <button
                  onClick={(e) => {
                    e.stopPropagation();

                    if (onAddToCart) {
                      onAddToCart(product.productId);
                    }
                  }}
                  disabled={!isInStock}
                  className="btn btn-primary"
                  style={{
                    width: '100%',
                    display: 'flex',
                    justifyContent: 'center',
                    gap: '0.5rem',
                    opacity: isInStock ? 1 : 0.5,
                    cursor: isInStock ? 'pointer' : 'not-allowed'
                  }}
                >
                  <FiShoppingCart /> Add to Cart
                </button>

              </div>
            );

          })

        )}

      </div>

    </PageLayout>
  );
};

export default ProductList;
