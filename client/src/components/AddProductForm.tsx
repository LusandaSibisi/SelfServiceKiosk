import React, { useState, useEffect } from 'react';
import apiClient from '../api/apiClient';
import { getImageUrl } from './ProductList'; 

interface AddProductFormProps {
  onProductSaved: () => void; 
  initialData?: any; 
  onCancel: () => void;
}

const AddProductForm: React.FC<AddProductFormProps> = ({ onProductSaved, initialData, onCancel }) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [stockQuantity, setStockQuantity] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [categories, setCategories] = useState<any[]>([]);
  
  // Image states
  const [currentImage, setCurrentImage] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (initialData) {
      setName(initialData.name);
      setDescription(initialData.description || '');
      setPrice(initialData.price.toString());
      setStockQuantity((initialData.stockQuantity || 0).toString());
      setCategoryId(initialData.categoryId.toString());
      setCurrentImage(initialData.productImage || '');
    }
  }, [initialData]);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await apiClient.get('/categories?includeInactive=true'); 
        setCategories(res.data.items || res.data);
      } catch (err) {
        console.error("Could not fetch categories", err);
      }
    };
    fetchCategories();
  }, []);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file)); 
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setIsUploading(true);

    const payload = {
      name,
      description,
      price: parseFloat(price),
      stockQuantity: parseInt(stockQuantity),
      categoryId: parseInt(categoryId),
      productImage: currentImage || null 
    };

    try {
      let productId = initialData?.productId;

      if (initialData) {
        await apiClient.put(`/products/${productId}`, payload);
      } else {
        const createRes = await apiClient.post('/products', payload);
        productId = createRes.data.productId; 
      }

      if (selectedFile && productId) {
        const formData = new FormData();
        formData.append('file', selectedFile);
        
        await apiClient.post(`/products/${productId}/upload-image`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      }

      setSuccess(initialData ? 'Product updated successfully!' : 'Product added successfully!');
      
      setTimeout(() => {
        onProductSaved(); 
      }, 500);

    } catch (err: any) {
      if (err.response?.status === 400 && err.response.data.errors) {
        const errorMessages = Object.values(err.response.data.errors).flat().join(' ');
        setError(errorMessages || 'Please check your input.');
      } else {
        setError('Something went wrong. Please try again.');
      }
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div>
      {error && <div style={{ color: 'var(--danger)', backgroundColor: '#FEE2E2', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem' }}>{error}</div>}
      {success && <div style={{ color: 'var(--success)', backgroundColor: '#D1FAE5', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem' }}>{success}</div>}
      
      <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
        
        {/* IMAGE UPLOAD SECTION */}
        <div style={{ gridColumn: 'span 2', display: 'flex', alignItems: 'center', gap: '1.5rem', padding: '1rem', backgroundColor: 'var(--bg-main)', borderRadius: '12px' }}>
          <img src={previewUrl || getImageUrl(currentImage)} alt="Product" style={{ width: '100px', height: '100px', objectFit: 'contain', borderRadius: '8px', backgroundColor: 'white', border: '1px solid var(--border-color)' }} />
          <div>
            <label style={{ display: 'block', fontWeight: '600', marginBottom: '0.5rem', color: 'var(--text-main)' }}>
              {initialData ? 'Update Product Image' : 'Upload Product Image'}
            </label>
            <input type="file" accept=".jpg, .jpeg, .png" onChange={handleFileSelect} style={{ fontSize: '0.9rem' }} />
          </div>
        </div>

        <div className="form-group">
          <label>Product Name *</label>
          <input type="text" className="form-control" value={name} onChange={(e) => setName(e.target.value)} required maxLength={100} placeholder="Product Name"/>
        </div>
        
        <div className="form-group">
          <label>Category *</label>
          <select className="form-control" value={categoryId} onChange={(e) => setCategoryId(e.target.value)} required>
            <option value="">Select a category</option>
            {categories.map((c: any) => <option key={c.categoryId} value={c.categoryId}>{c.name}</option>)}
          </select>
        </div>

        <div className="form-group">
          <label>Price (R) *</label>
          <input type="number" step="0.01" min="0.01" className="form-control" value={price} onChange={(e) => setPrice(e.target.value)} required placeholder="Price"/>
        </div>

        <div className="form-group">
          <label>Stock Quantity *</label>
          <input type="number" min="0" className="form-control" value={stockQuantity} onChange={(e) => setStockQuantity(e.target.value)} required placeholder="Stock Quantity"/>
        </div>

        <div className="form-group" style={{ gridColumn: 'span 2' }}>
          <label>Description *</label>
          <textarea className="form-control" value={description} onChange={(e) => setDescription(e.target.value)} rows={3} required placeholder="Product Description"/>
        </div>

        <div style={{ gridColumn: 'span 2', display: 'flex', gap: '1rem', marginTop: '1rem' }}>
          <button type="submit" className="btn btn-primary" style={{ width: '200px' }} disabled={isUploading}>
            {isUploading ? 'Saving...' : (initialData ? 'Save Changes' : 'Create Product')}
          </button>
          <button type="button" onClick={onCancel} className="btn btn-outline" style={{ width: '200px' }} disabled={isUploading}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddProductForm;