import { useState, useEffect } from 'react';
import apiClient from '../api/apiClient';
import Modal from './Modal';
import { formatZAR } from '../utils/formatCurrency';

const Wallet = () => {
  const [balance, setBalance] = useState(0);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [topUpAmount, setTopUpAmount] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchWalletData = async () => {
    try {
      const balanceRes = await apiClient.get('/wallet/balance');
      setBalance(balanceRes.data.balance);

      const historyRes = await apiClient.get('/wallet/transactions?page=1&pageSize=10');
      setTransactions(historyRes.data.items);
    } catch (err) {
      console.error("Error fetching wallet data", err);
    }
  };

  useEffect(() => {
    fetchWalletData();
  }, []);

  const handleTopUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const amount = parseFloat(topUpAmount);

    // Frontend validation (matches backend rules)
    if (isNaN(amount) || amount < 10 || amount > 5000) {
      setError('Amount must be between R10.00 and R5,000.00');
      return;
    }

    try {
      const res = await apiClient.post('/wallet/topup', { amount });
      
      // Update balance instantly without a page refresh!
      setBalance(res.data.balance);
      setSuccess(`Successfully added ${formatZAR(amount)}!`);
      setTopUpAmount('');
      
      // Refresh history
      const historyRes = await apiClient.get('/wallet/transactions?page=1&pageSize=10');
      setTransactions(historyRes.data.items);

      // Close modal after 2 seconds
      setTimeout(() => {
        setIsModalOpen(false);
        setSuccess('');
      }, 2000);
      
    } catch (err: any) {
      setError(err.response?.data?.title || 'Failed to top up. Please try again.');
    }
  };

  return (
    <div>
      {/* Wallet Balance Card */}
      <div className="card" style={{ backgroundColor: 'var(--primary)', color: 'white', textAlign: 'center', padding: '3rem 1rem', marginBottom: '2rem' }}>
        <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: '1.1rem', marginBottom: '0.5rem' }}>Available Balance</p>
        <h1 style={{ color: 'rgba(255,255,255,0.8)', fontSize: '3.5rem', margin: 0, fontWeight: '800' }}>{formatZAR(balance)}</h1>
        <button 
          onClick={() => setIsModalOpen(true)} 
          className="btn" 
          style={{ backgroundColor: 'white', color: 'var(--primary)', marginTop: '1.5rem', width: 'auto' }}
        >
          + Add Funds
        </button>
      </div>

      {/* Transaction History */}
      <h2>Recent Transactions</h2>
      <div style={{ backgroundColor: 'white', borderRadius: '12px', overflow: 'hidden', boxShadow: 'var(--shadow)' }}>
        {transactions.length === 0 ? (
          <p style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>No transactions yet.</p>
        ) : (
          transactions.map((tx, index) => (
            <div key={tx.transactionId} style={{ 
              display: 'flex', justifyContent: 'space-between', padding: '1.5rem', 
              borderBottom: index !== transactions.length - 1 ? '1px solid var(--border-color)' : 'none' 
            }}>
              <div>
                <p style={{ margin: 0, fontWeight: '600', color: 'var(--text-main)' }}>{tx.reference}</p>
                <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  {new Date(tx.timestamp).toLocaleDateString('en-ZA', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
              <div style={{ 
                fontWeight: 'bold', fontSize: '1.1rem',
                color: tx.transactionType === 'Credit' ? 'var(--success)' : 'var(--danger)' 
              }}>
                {tx.transactionType === 'Credit' ? '+' : '-'}{formatZAR(tx.amount)}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Top-up Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Add Funds to Wallet">
        <form onSubmit={handleTopUp}>
          {error && <div style={{ color: 'var(--danger)', backgroundColor: '#FEE2E2', padding: '10px', borderRadius: '8px', marginBottom: '1rem', fontSize: '0.9rem' }}>{error}</div>}
          {success && <div style={{ color: 'var(--success)', backgroundColor: '#D1FAE5', padding: '10px', borderRadius: '8px', marginBottom: '1rem', fontSize: '0.9rem' }}>{success}</div>}
          
          <div className="form-group">
            <label>Amount (R10 - R5,000)</label>
            <input 
              type="number" 
              className="form-control" 
              placeholder="e.g. 150.00" 
              value={topUpAmount} 
              onChange={(e) => setTopUpAmount(e.target.value)}
              min="10"
              max="5000"
              step="0.01"
              style={{ fontSize: '1.5rem', textAlign: 'center', padding: '1rem' }}
            />
          </div>

          <button type="submit" className="btn btn-primary" style={{ marginTop: '1rem', padding: '1rem' }}>
            Confirm Top-Up
          </button>
        </form>
      </Modal>
    </div>
  );
};

export default Wallet;