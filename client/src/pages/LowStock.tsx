// import { useState, useEffect } from 'react';
// import apiClient from '../api/apiClient';
// import AdminNav from '../components/AdminNav';

// const LowStock = () => {
//   const [products, setProducts] = useState<any[]>([]);
//   const [error, setError] = useState('');
  
//   // NEW: State to hold the current threshold used for fetching
//   const [threshold, setThreshold] = useState(5); 
//   // NEW: State to hold the input value before it's applied
//   const [inputValue, setInputValue] = useState('5'); 

//   const fetchLowStock = async (limit: number) => {
//     setError('');
//     try {
//       // Pass the dynamic limit to the API
//       const res = await apiClient.get(`/stockpurchases/low-stock?threshold=${limit}`);
//       setProducts(res.data);
//     } catch (err: any) {
//       setError(err.response?.data?.title || 'Failed to fetch low stock products.');
//     }
//   };

//   // Fetch initially on mount
//   useEffect(() => {
//     fetchLowStock(threshold);
//   }, []);

//   // NEW: Handler for when the user clicks "Refresh"
//   const handleApplyThreshold = () => {
//     const parsed = parseInt(inputValue);
//     if (!isNaN(parsed) && parsed >= 0) {
//       setThreshold(parsed);
//       fetchLowStock(parsed);
//     } else {
//       setError('Please enter a valid positive number.');
//     }
//   };

//   return (
//     <div className="dashboard-layout">
//       <AdminNav />
      
//       <div className="content-area">
        
//         {/* UPDATED HEADER SECTION */}
//         <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
//           <div>
//             <h1 style={{ marginBottom: '0.5rem' }}>Low Stock Alerts</h1>
//             <p>Products with {threshold} or fewer items remaining.</p>
//           </div>

//           {/* NEW: Threshold Input and Button */}
//           <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
//             <label style={{ fontWeight: 'bold', color: 'var(--text-main)' }}>Threshold:</label>
//             <input 
//               type="number" 
//               min="0"
//               className="form-control" 
//               value={inputValue}
//               onChange={(e) => setInputValue(e.target.value)}
//               style={{ width: '100px', borderRadius: '50px', textAlign: 'center', padding: '0.75rem' }}
//             />
//             <button onClick={handleApplyThreshold} className="btn btn-primary" style={{ width: 'auto' }}>
//               Refresh List
//             </button>
//           </div>
//         </div>

//         {error && <div style={{ color: 'var(--danger)', backgroundColor: '#FEE2E2', padding: '1rem', borderRadius: '8px', marginBottom: '1rem' }}>{error}</div>}

//         <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
//           <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
//             <thead style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid var(--border-color)' }}>
//               <tr>
//                 <th style={{ padding: '1rem' }}>Product Name</th>
//                 <th style={{ padding: '1rem' }}>Price</th>
//                 <th style={{ padding: '1rem' }}>Stock Remaining</th>
//                 <th style={{ padding: '1rem' }}>Status</th>
//               </tr>
//             </thead>
//             <tbody>
//               {products.length === 0 ? (
//                 <tr>
//                   <td colSpan={4} style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
//                     All products have more than {threshold} items in stock!
//                   </td>
//                 </tr>
//               ) : (
//                 products.map((p: any) => (
//                   <tr key={p.productId} style={{ borderBottom: '1px solid var(--border-color)' }}>
//                     <td style={{ padding: '1rem', fontWeight: '500' }}>{p.name}</td>
//                     <td style={{ padding: '1rem' }}>R {p.price.toFixed(2)}</td>
//                     <td style={{ padding: '1rem', fontWeight: 'bold', color: p.stockQuantity === 0 ? 'var(--danger)' : '#d97706' }}>
//                       {p.stockQuantity}
//                     </td>
//                     <td style={{ padding: '1rem' }}>
//                       {p.stockQuantity === 0 ? (
//                         <span style={{ backgroundColor: '#FEE2E2', color: 'var(--danger)', padding: '0.25rem 0.5rem', borderRadius: '4px', fontSize: '0.85rem', fontWeight: 'bold' }}>OUT OF STOCK</span>
//                       ) : (
//                         <span style={{ backgroundColor: '#FEF3C7', color: '#d97706', padding: '0.25rem 0.5rem', borderRadius: '4px', fontSize: '0.85rem', fontWeight: 'bold' }}>LOW</span>
//                       )}
//                     </td>
//                   </tr>
//                 ))
//               )}
//             </tbody>
//           </table>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default LowStock;