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

  // Just select the file and create a local preview. We upload on submit!
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file)); // Create a temporary local URL for preview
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

      // STEP 1: Create or Update the Product
      if (initialData) {
        await apiClient.put(`/products/${productId}`, payload);
      } else {
        const createRes = await apiClient.post('/products', payload);
        productId = createRes.data.productId; // Get the new ID!
      }

      // STEP 2: If a new image was selected, upload it now
      if (selectedFile && productId) {
        const formData = new FormData();
        formData.append('file', selectedFile);
        
        await apiClient.post(`/products/${productId}/upload-image`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      }

      setSuccess(initialData ? 'Product updated successfully!' : 'Product added successfully!');
      
      // Only trigger the parent refresh AFTER both steps are done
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
    <div className="card" style={{ marginBottom: '2rem', backgroundColor: 'var(--white)', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', maxWidth: '800px', margin: '0 auto 2rem auto' }}>
      <h2 style={{ textAlign: 'center', color: initialData ? '#d97706' : 'var(--primary-blue)' }}>
        {initialData ? '✏️ Edit Product' : '➕ Add New Product'}
      </h2>
      
      {error && <div style={{ color: '#dc2626', backgroundColor: '#fee2e2', padding: '10px', borderRadius: '5px', marginBottom: '1rem', textAlign: 'center' }}>{error}</div>}
      {success && <div style={{ color: '#166534', backgroundColor: '#dcfce7', padding: '10px', borderRadius: '5px', marginBottom: '1rem', textAlign: 'center' }}>{success}</div>}
      
      <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
        
        {/* IMAGE UPLOAD SECTION - Now always visible! */}
        <div style={{ gridColumn: 'span 2', display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem', backgroundColor: '#f8fafc', borderRadius: '8px' }}>
          <img 
            src={previewUrl || getImageUrl(currentImage)} 
            alt="Product" 
            style={{ width: '80px', height: '80px', objectFit: 'cover', borderRadius: '5px', border: '1px solid #ccc' }} 
          />
          <div>
            <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '5px' }}>
              {initialData ? 'Change Product Image' : 'Upload Product Image'}
            </label>
            <input type="file" accept=".jpg, .jpeg, .png" onChange={handleFileSelect} />
          </div>
        </div>

        <div className="form-group">
          <label>Product Name *</label>
          <input type="text" className="form-control" value={name} onChange={(e) => setName(e.target.value)} required maxLength={100} />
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
          <input type="number" step="0.01" min="0.01" className="form-control" value={price} onChange={(e) => setPrice(e.target.value)} required />
        </div>

        <div className="form-group">
          <label>Stock Quantity *</label>
          <input type="number" min="0" className="form-control" value={stockQuantity} onChange={(e) => setStockQuantity(e.target.value)} required />
        </div>

        <div className="form-group" style={{ gridColumn: 'span 2' }}>
          <label>Description</label>
          <textarea className="form-control" value={description} onChange={(e) => setDescription(e.target.value)} rows={3} />
        </div>

        <div style={{ gridColumn: 'span 2', display: 'flex', gap: '1rem', justifyContent: 'center', marginTop: '1rem' }}>
          <button type="submit" className="btn btn-primary" style={{ width: '200px' }} disabled={isUploading}>
            {isUploading ? 'Saving...' : (initialData ? 'Save Changes' : 'Create Product')}
          </button>
          <button type="button" onClick={onCancel} className="btn btn-black" style={{ width: '200px' }} disabled={isUploading}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddProductForm;