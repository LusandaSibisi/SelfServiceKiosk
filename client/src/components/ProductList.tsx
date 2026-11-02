import React from 'react';

export const getImageUrl = (path: string) => {
  if (!path) return 'https://placehold.co/150x150?text=No+Image';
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
  stockQuantity?: number; 
  isActive: boolean;
}

interface ProductListProps {
  products: Product[];
  isAdmin?: boolean;
  onDeactivate?: (id: number) => void;
  onReactivate?: (id: number) => void; // <-- NEW
  onEdit?: (product: Product) => void;
  currentPage: number;
  totalPages: number;
  onPageChange: (newPage: number) => void;
}

const ProductList: React.FC<ProductListProps> = ({ 
  products, isAdmin, onDeactivate, onReactivate, onEdit, currentPage, totalPages, onPageChange
}) => {
  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '1.5rem', marginTop: '1rem' }}>
        {products.length === 0 ? (
          <p>No products found.</p>
        ) : (
          products.map((product) => {
            const isInStock = product.inStock !== undefined ? product.inStock : (product.stockQuantity ?? 0) > 0;

            return (
              <div key={product.productId} className="card" style={{ padding: '1rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', opacity: product.isActive === false ? 0.6 : 1 }}>
                <div>
                  <img src={getImageUrl(product.productImage)} alt={product.name} style={{ width: '100%', height: '150px', objectFit: 'cover', borderRadius: '8px', marginBottom: '1rem' }} />
                  <h3 style={{ fontSize: '1.1rem', marginBottom: '0.5rem' }}>{product.name}</h3>
                  <p style={{ fontSize: '0.9rem', color: '#666', marginBottom: '0.5rem' }}>{product.description || "No description."}</p>
                  <p style={{ color: 'var(--primary-blue)', fontWeight: 'bold', fontSize: '1.2rem' }}>R {product.price.toFixed(2)}</p>
                </div>

                <div style={{ marginTop: '1rem' }}>
                  {isInStock ? (
                    <span style={{ color: 'green', fontSize: '0.9rem', fontWeight: 'bold' }}>In Stock</span> 
                  ) : (
                    <span style={{ color: 'red', fontSize: '0.9rem', fontWeight: 'bold' }}>Out of Stock</span>
                  )}

                  {isAdmin && (
                    <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
                      <button onClick={() => onEdit && onEdit(product)} className="btn btn-primary" style={{ padding: '0.5rem', fontSize: '0.8rem', flex: 1 }}>Edit</button>
                      
                      {/* BUTTON LOGIC: Show Deactivate OR Reactivate */}
                      {product.isActive ? (
                        <button 
                          onClick={() => onDeactivate && onDeactivate(product.productId)} 
                          className="btn btn-black" 
                          style={{ padding: '0.5rem', fontSize: '0.8rem', flex: 1, backgroundColor: '#dc2626' }}
                        >
                          Deactivate
                        </button>
                      ) : (
                        <button 
                          onClick={() => onReactivate && onReactivate(product.productId)} 
                          className="btn btn-primary" 
                          style={{ padding: '0.5rem', fontSize: '0.8rem', flex: 1, backgroundColor: '#16a34a' }} // Green color
                        >
                          Reactivate
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '1rem', marginTop: '2rem' }}>
        <button disabled={currentPage === 1} onClick={() => onPageChange(currentPage - 1)} className="btn btn-primary" style={{ width: 'auto', opacity: currentPage === 1 ? 0.5 : 1 }}>Previous</button>
        <span style={{ fontWeight: 'bold' }}>Page {currentPage} of {totalPages || 1}</span>
        <button disabled={currentPage >= totalPages} onClick={() => onPageChange(currentPage + 1)} className="btn btn-primary" style={{ width: 'auto', opacity: currentPage >= totalPages ? 0.5 : 1 }}>Next</button>
      </div>
    </div>
  );
};

export default ProductList;