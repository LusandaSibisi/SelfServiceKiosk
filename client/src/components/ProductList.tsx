import React from 'react';

export const getImageUrl = (path: string) => {
  if (!path) return 'https://placehold.co/300x300/F1F5F9/64748B?text=No+Image';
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
  inStock?: boolean;      
  stockQuantity?: number; // Admin gets this
  isActive: boolean;
}

interface ProductListProps {
  products: Product[];
  isAdmin?: boolean;
  onDeactivate?: (id: number) => void;
  onReactivate?: (id: number) => void;
  onEdit?: (product: Product) => void;
  onProductClick?: (product: Product) => void; 
  currentPage: number;
  totalPages: number;
  onPageChange: (newPage: number) => void;
}

const ProductList: React.FC<ProductListProps> = ({ 
  products, isAdmin, onDeactivate, onReactivate, onEdit, onProductClick, currentPage, totalPages, onPageChange
}) => {
  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '2rem', marginTop: '2rem' }}>
        {products.length === 0 ? (
          <p>No products found.</p>
        ) : (
          products.map((product) => {
            const isInStock = product.inStock !== undefined ? product.inStock : (product.stockQuantity ?? 0) > 0;
            // Get the quantity, fallback to 0 if undefined
            const quantity = product.stockQuantity ?? 0;

            return (
              <div 
                key={product.productId} 
                className="card" 
                onClick={() => !isAdmin && onProductClick && onProductClick(product)} 
                style={{ 
                  padding: '1.5rem', 
                  display: 'flex', 
                  flexDirection: 'column', 
                  opacity: product.isActive === false ? 0.6 : 1,
                  cursor: !isAdmin ? 'pointer' : 'default',
                  transition: 'transform 0.2s, box-shadow 0.2s',
                }}
                onMouseEnter={(e) => { if(!isAdmin) { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = 'var(--shadow-hover)'; } }}
                onMouseLeave={(e) => { if(!isAdmin) { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'var(--shadow)'; } }}
              >
                
                <div style={{ backgroundColor: '#F8FAFC', borderRadius: '12px', padding: '1rem', marginBottom: '1.5rem', display: 'flex', justifyContent: 'center' }}>
                  <img src={getImageUrl(product.productImage)} alt={product.name} style={{ width: '100%', height: '180px', objectFit: 'contain' }} />
                </div>

                <div style={{ flexGrow: 1 }}>
                  {/* UPDATED: Stock Badge shows exact quantity */}
                  <span style={{ 
                    display: 'inline-block', padding: '0.25rem 0.75rem', borderRadius: '999px', fontSize: '0.75rem', fontWeight: 'bold', marginBottom: '0.75rem',
                    backgroundColor: isInStock ? '#D1FAE5' : '#FEE2E2', 
                    color: isInStock ? '#065F46' : '#991B1B'
                  }}>
                    {isInStock ? `In Stock: ${quantity}` : 'Out of Stock'}
                  </span>

                  <h3 style={{ fontSize: '1.1rem', fontWeight: '600', marginBottom: '0.5rem', lineHeight: '1.3' }}>{product.name}</h3>
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '1rem', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                    {product.description || "No description available."}
                  </p>
                  <p style={{ color: 'var(--text-main)', fontWeight: '700', fontSize: '1.25rem', marginBottom: '1rem' }}>
                    R {product.price.toFixed(2)}
                  </p>
                </div>

                {/* Admin Actions */}
                {isAdmin && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: 'auto' }}>
                    <button onClick={() => onEdit && onEdit(product)} className="btn btn-primary" style={{ width: '100%' }}>Edit Product</button>
                    {product.isActive ? (
                      <button onClick={() => onDeactivate && onDeactivate(product.productId)} className="btn btn-outline" style={{ width: '100%', color: 'var(--danger)', borderColor: 'var(--danger)' }}>Deactivate</button>
                    ) : (
                      <button onClick={() => onReactivate && onReactivate(product.productId)} className="btn btn-outline" style={{ width: '100%', color: 'var(--success)', borderColor: 'var(--success)' }}>Reactivate</button>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '1rem', marginTop: '3rem' }}>
        <button disabled={currentPage === 1} onClick={() => onPageChange(currentPage - 1)} className="btn btn-outline" style={{ width: 'auto', opacity: currentPage === 1 ? 0.5 : 1 }}>Previous</button>
        <span style={{ fontWeight: '600', color: 'var(--text-muted)' }}>Page {currentPage} of {totalPages || 1}</span>
        <button disabled={currentPage >= totalPages} onClick={() => onPageChange(currentPage + 1)} className="btn btn-outline" style={{ width: 'auto', opacity: currentPage >= totalPages ? 0.5 : 1 }}>Next</button>
      </div>
    </div>
  );
};

export default ProductList;