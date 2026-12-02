import { useState, useEffect } from 'react';
import apiClient from '../api/apiClient';
import UserNav from '../components/UserNav';
import Modal from '../components/Modal';
import { formatZAR } from '../utils/formatCurrency';
import PageLayout from '../components/PageLayout';

const Wallet = () => {
  // --- DATA STATE ---
  const [balance, setBalance] = useState<number>(0);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  // --- TOP UP MODAL STATE ---
  const [isToppingUp, setIsToppingUp] = useState(false);
  const [topUpAmount, setTopUpAmount] = useState('');
  const [topUpError, setTopUpError] = useState('');

  // --- GLOBAL UI STATE ---
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  // --- API CALLS ---
  const fetchBalance = async () => {
    try {
      // Check your WalletController to ensure this route is correct
      const res = await apiClient.get('/wallet/balance');
      setBalance(res.data.balance);
    } catch (err) {
      console.error("Could not fetch balance", err);
    }
  };

  const fetchTransactions = async (currentPage: number) => {
    try {
      // Check your WalletController to ensure this route is correct
      const res = await apiClient.get(`/wallet/transactions?page=${currentPage}&pageSize=10`);
      
      // Handle both paginated (res.data.items) and standard list (res.data)
      const items = res.data.items || res.data;
      setTransactions(items);
      
      if (res.data.totalCount) {
        setTotalPages(Math.ceil(res.data.totalCount / 10) || 1);
      } else {
        setTotalPages(1);
      }
    } catch (err) {
      setError('Could not fetch transaction history.');
    }
  };

  const loadData = async (currentPage: number) => {
    setLoading(true);
    setError('');
    await Promise.all([fetchBalance(), fetchTransactions(currentPage)]);
    setLoading(false);
  };

  useEffect(() => {
    loadData(page);
  }, [page]);

  // --- HANDLERS ---
  const handleTopUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setTopUpError('');
    setSuccess('');

    const amount = parseFloat(topUpAmount);
    if (isNaN(amount) || amount <= 0) {
      setTopUpError('Please enter a valid amount greater than 0.');
      return;
    }

    try {
      // Check your WalletController to ensure this route is correct
      await apiClient.post('/wallet/topup', { amount: amount });
      
      setSuccess(`Successfully added ${formatZAR(amount)} to your wallet!`);
      setIsToppingUp(false);
      setTopUpAmount('');
      
      // Refresh balance and transaction history, go back to page 1
      loadData(1);
      setPage(1);
      
      setTimeout(() => setSuccess(''), 4000);
    } catch (err: any) {
      setTopUpError(err.response?.data?.message || err.response?.data?.title || 'Failed to process top-up.');
    }
  };

  if (loading && transactions.length === 0) {
    return (
      <div className="dashboard-layout">
        <UserNav />
        <div className="content-area" style={{ textAlign: 'center', marginTop: '4rem' }}>
          <h2>Loading Wallet...</h2>
        </div>
      </div>
    );
  }

  
  return (
    <div className="dashboard-layout">
      <UserNav />

      <div className="content-area">
        <PageLayout
          pagination={
            <div style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              gap: '1rem',
              marginTop: '2rem'
            }}>
              <button
                disabled={page === 1}
                onClick={() => setPage(page - 1)}
                className="btn btn-outline"
                style={{
                  width: 'auto',
                  opacity: page === 1 ? 0.5 : 1
                }}
              >
                Previous
              </button>

              <span style={{
                fontWeight: '600',
                color: 'var(--text-muted)'
              }}>
                Page {page} of {totalPages || 1}
              </span>

              <button
                disabled={page >= totalPages}
                onClick={() => setPage(page + 1)}
                className="btn btn-outline"
                style={{
                  width: 'auto',
                  opacity: page >= totalPages ? 0.5 : 1
                }}
              >
                Next
              </button>
            </div>
          }
        >
          {/* HEADER */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '2rem'
          }}>
            <div>
              <h1 style={{ marginBottom: '0.5rem' }}>My Wallet</h1>
              <p>Manage your funds and view your transaction history.</p>
            </div>

            <button
              onClick={() => {
                setIsToppingUp(true);
                setTopUpError('');
                setTopUpAmount('');
              }}
              className="btn btn-primary"
              style={{ width: 'auto' }}
            >
              + Top Up Funds
            </button>
          </div>

          {/* ALERTS */}
          {success && (
            <div style={{
              color: 'var(--success)',
              backgroundColor: '#D1FAE5',
              padding: '1rem',
              borderRadius: '8px',
              marginBottom: '1rem'
            }}>
              {success}
            </div>
          )}

          {error && (
            <div style={{
              color: 'var(--danger)',
              backgroundColor: '#FEE2E2',
              padding: '1rem',
              borderRadius: '8px',
              marginBottom: '1rem'
            }}>
              {error}
            </div>
          )}

          {/* BALANCE CARD */}
          <div className="card" style={{
            padding: '2rem',
            marginBottom: '2rem',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            background: 'linear-gradient(to right, #ffffff, #f8fafc)'
          }}>
            <div>
              <p style={{
                margin: 0,
                color: 'var(--text-muted)',
                fontSize: '1.1rem',
                fontWeight: '500'
              }}>
                Available Balance
              </p>

              <h2 style={{
                margin: '0.5rem 0 0 0',
                fontSize: '2.5rem',
                color: 'var(--primary)'
              }}>
                {formatZAR(balance)}
              </h2>
            </div>
          </div>

          {/* TRANSACTION HISTORY */}
          <h3 style={{ marginBottom: '1rem' }}>
            Transaction History
          </h3>

          <div className="card" style={{
            padding: 0,
            overflow: 'hidden'
          }}>
            <table style={{
              width: '100%',
              borderCollapse: 'collapse',
              textAlign: 'left'
            }}>
              <thead style={{
                backgroundColor: '#F8FAFC',
                borderBottom: '1px solid var(--border-color)'
              }}>
                <tr>
                  <th style={{ padding: '1rem' }}>Date</th>
                  <th style={{ padding: '1rem' }}>Type</th>
                  <th style={{ padding: '1rem' }}>Reference</th>
                  <th style={{ padding: '1rem' }}>Amount</th>
                  <th style={{ padding: '1rem', textAlign: 'right' }}>
                    Balance After
                  </th>
                </tr>
              </thead>

              <tbody>
                {transactions.length === 0 ? (
                  <tr>
                    <td colSpan={5} style={{
                      padding: '2rem',
                      textAlign: 'center',
                      color: 'var(--text-muted)'
                    }}>
                      No transactions found.
                    </td>
                  </tr>
                ) : (
                  transactions.map((t: any) => (
                    <tr
                      key={t.transactionId}
                      style={{
                        borderBottom: '1px solid var(--border-color)'
                      }}
                    >
                      <td style={{ padding: '1rem' }}>
                        {new Date(t.timestamp).toLocaleString()}
                      </td>

                      <td style={{ padding: '1rem' }}>
                        <span style={{
                          fontWeight: 'bold',
                          color: t.transactionType === 'Credit'
                            ? 'var(--success)'
                            : 'var(--danger)'
                        }}>
                          {t.transactionType}
                        </span>
                      </td>

                      <td style={{
                        padding: '1rem',
                        color: 'var(--text-muted)'
                      }}>
                        {t.reference || '-'}
                      </td>

                      <td style={{
                        padding: '1rem',
                        fontWeight: '500',
                        color: t.transactionType === 'Credit'
                          ? 'var(--success)'
                          : 'var(--danger)'
                      }}>
                        {t.transactionType === 'Credit' ? '+' : '-'}
                        {formatZAR(t.amount)}
                      </td>

                      <td style={{
                        padding: '1rem',
                        textAlign: 'right',
                        fontWeight: '500'
                      }}>
                        {formatZAR(t.balanceAfterTransaction)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </PageLayout>

        {/* TOP UP MODAL */}
        <Modal
          isOpen={isToppingUp}
          onClose={() => setIsToppingUp(false)}
          title="Top Up Wallet"
        >
          <form onSubmit={handleTopUp}>
            {topUpError && (
              <div style={{
                color: 'var(--danger)',
                backgroundColor: '#FEE2E2',
                padding: '1rem',
                borderRadius: '8px',
                marginBottom: '1rem'
              }}>
                {topUpError}
              </div>
            )}

            <div className="form-group">
              <label>Amount to Add (R) *</label>

              <input
                type="number"
                step="0.01"
                min="1"
                className="form-control"
                placeholder="e.g. 150.00"
                value={topUpAmount}
                onChange={(e) => setTopUpAmount(e.target.value)}
                autoFocus
              />
            </div>

            <div style={{
              display: 'flex',
              gap: '1rem',
              marginTop: '1.5rem'
            }}>
              <button
                type="submit"
                className="btn btn-primary"
                style={{ width: '100%' }}
              >
                Add Funds
              </button>

              <button
                type="button"
                onClick={() => setIsToppingUp(false)}
                className="btn btn-outline"
                style={{ width: '100%' }}
              >
                Cancel
              </button>
            </div>
          </form>
        </Modal>
      </div>
    </div>
  );
};

export default Wallet;
