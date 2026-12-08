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
      const validTypes = ['image/jpeg', 'image/png', 'image/jpg'];
      if (!validTypes.includes(file.type)) {
        setError('Invalid file type. Only JPG and PNG are allowed.');
        e.target.value = ''; 
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        setError('File size exceeds the 5MB limit.');
        e.target.value = '';
        return;
      }

      setError(''); 
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file)); 
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    // Custom Frontend Validation for errors
    if (!name.trim()) {
      setError('Product Name is required.');
      return;
    }
    if (!categoryId) {
      setError('Please select a Category.');
      return;
    }
    if (!price || isNaN(parseFloat(price)) || parseFloat(price) <= 0) {
      setError('Price is required and must be greater than 0.');
      return;
    }
    if (!stockQuantity || isNaN(parseInt(stockQuantity)) || parseInt(stockQuantity) < 0) {
      setError('Stock Quantity is required and cannot be negative.');
      return;
    }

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
      if (err.response) {
        if (err.response.data.errors) {
          const errorMessages = Object.values(err.response.data.errors).flat().join(' ');
          setError(errorMessages || 'Please check your input.');
        } else if (err.response.data.title) {
          setError(err.response.data.title);
        } else {
          setError('Something went wrong. Please try again.');
        }
      } else {
        setError('Network error. Please check your connection.');
      }
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div>
      {/* Removed inline error and success messages */}
      
      <form onSubmit={handleSubmit} noValidate style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
        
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
          <label style={{ display: 'block', marginBottom: '0.5rem', marginLeft: '16px' }}>Product Name *</label>
          <input type="text" className="form-control" value={name} onChange={(e) => setName(e.target.value)} maxLength={100} />
        </div>
        
        <div className="form-group">
          <label style={{ display: 'block', marginBottom: '0.5rem', marginLeft: '16px' }}>Category *</label>
          <select className="form-control" value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
            <option value="">Select a category</option>
            {categories.map((c: any) => <option key={c.categoryId} value={c.categoryId}>{c.name}</option>)}
          </select>
        </div>

        <div className="form-group">
          <label style={{ display: 'block', marginBottom: '0.5rem', marginLeft: '16px' }}>Price (R) *</label>
          <input type="number" step="0.01" min="0.01" className="form-control" value={price} onChange={(e) => setPrice(e.target.value)} />
        </div>

        <div className="form-group">
          <label style={{ display: 'block', marginBottom: '0.5rem', marginLeft: '16px' }}>Stock Quantity *</label>
          <input type="number" min="0" className="form-control" value={stockQuantity} onChange={(e) => setStockQuantity(e.target.value)} />
        </div>

        <div className="form-group" style={{ gridColumn: 'span 2' }}>
          <label style={{ display: 'block', marginBottom: '0.5rem', marginLeft: '16px' }}>Description</label>
          <textarea className="form-control" value={description} onChange={(e) => setDescription(e.target.value)} rows={3} />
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

      {/* ========================================== */}
      {/* FLOATING TOAST NOTIFICATION */}
      {/* ========================================== */}
      {(error || success) && (
        <div style={{
          position: 'fixed',
          bottom: '90px',
          right: '20px',
          zIndex: 99999,
          padding: '0.65rem 1.5rem',
          borderRadius: '50px',
          backgroundColor: success ? '#D1FAE5' : '#FEE2E2',
          color: success ? '#065F46' : '#991B1B',
          border: `1px solid ${success ? '#6EE7B7' : '#FCA5A5'}`,
          fontWeight: '600',
          fontSize: '0.85rem',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
          animation: 'slideInRight 0.3s ease-out forwards'
        }}>
          {success ? '✓ ' : '⚠ '} {success || error}
        </div>
      )}
    </div>
  );
};

export default AddProductForm;