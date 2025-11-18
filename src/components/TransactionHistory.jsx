import React, { useState, useEffect } from 'react';

const TransactionHistory = ({ account, provider }) => {
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    // Mock transaction data for demonstration
    const mockTransactions = [
        {
            hash: '0x1a2b3c4d5e6f7890abcdef1234567890abcdef1234567890abcdef1234567890',
            from: '0x1234567890123456789012345678901234567890',
            to: '0xabcdefabcdefabcdefabcdefabcdefabcdefabcd',
            value: '0.5',
            timestamp: new Date(Date.now() - 86400000).toISOString(), // 1 day ago
            status: 'success'
        },
        {
            hash: '0x2b3c4d5e6f7890abcdef1234567890abcdef1234567890abcdef12345678901',
            from: '0xabcdefabcdefabcdefabcdefabcdefabcdefabcd',
            to: '0x1234567890123456789012345678901234567890',
            value: '1.2',
            timestamp: new Date(Date.now() - 172800000).toISOString(), // 2 days ago
            status: 'success'
        },
        {
            hash: '0x3c4d5e6f7890abcdef1234567890abcdef1234567890abcdef123456789012',
            from: '0x1234567890123456789012345678901234567890',
            to: '0xabcdefabcdefabcdefabcdefabcdefabcdefabcd',
            value: '0.1',
            timestamp: new Date(Date.now() - 259200000).toISOString(), // 3 days ago
            status: 'pending'
        }
    ];

    const fetchTransactions = async () => {
        if (!account || !provider) return;

        setLoading(true);
        setError(null);

        try {
            // In a real implementation, you would fetch actual transactions
            // For now, we'll use mock data
            setTimeout(() => {
                setTransactions(mockTransactions);
                setLoading(false);
            }, 1000);
        } catch (err) {
            setError('Failed to fetch transaction history');
            setLoading(false);
        }
    };

    useEffect(() => {
        if (account) {
            fetchTransactions();
        } else {
            setTransactions([]);
        }
    }, [account]);

    const formatAddress = (address) => {
        if (!address) return '';
        return `${address.substring(0, 6)}...${address.substring(address.length - 4)}`;
    };

    const formatDate = (timestamp) => {
        const date = new Date(timestamp);
        return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    const copyToClipboard = (text) => {
        navigator.clipboard.writeText(text);
    };

    if (!account) {
        return null;
    }

    return (
        <div className="transaction-history">
            <div className="section-header">
                <h3>Transaction History</h3>
                <button
                    onClick={fetchTransactions}
                    className="btn secondary small"
                    disabled={loading}
                >
                    {loading ? 'Loading...' : 'Refresh'}
                </button>
            </div>

            {error && <p className="error">{error}</p>}

            {loading ? (
                <div className="loading-placeholder">
                    <div className="spinner"></div>
                    <p>Loading transactions...</p>
                </div>
            ) : transactions.length === 0 ? (
                <p className="no-transactions">No transactions found</p>
            ) : (
                <div className="transactions-list">
                    {transactions.map((tx) => (
                        <div key={tx.hash} className={`transaction-item ${tx.status}`}>
                            <div className="transaction-header">
                                <div className="transaction-hash">
                                    <span
                                        onClick={() => copyToClipboard(tx.hash)}
                                        title="Click to copy"
                                        className="copyable"
                                    >
                                        {formatAddress(tx.hash)}
                                    </span>
                                </div>
                                <div className={`transaction-status ${tx.status}`}>
                                    {tx.status.charAt(0).toUpperCase() + tx.status.slice(1)}
                                </div>
                            </div>
                            <div className="transaction-details">
                                <div className="detail-row">
                                    <span className="label">From:</span>
                                    <span className={tx.from === account ? 'highlight' : ''}>
                                        {formatAddress(tx.from)}
                                    </span>
                                </div>
                                <div className="detail-row">
                                    <span className="label">To:</span>
                                    <span className={tx.to === account ? 'highlight' : ''}>
                                        {formatAddress(tx.to)}
                                    </span>
                                </div>
                                <div className="detail-row">
                                    <span className="label">Amount:</span>
                                    <span>{tx.value} ETH</span>
                                </div>
                                <div className="detail-row">
                                    <span className="label">Date:</span>
                                    <span>{formatDate(tx.timestamp)}</span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <style jsx>{`
        .transaction-history {
          margin-top: 30px;
          padding-top: 20px;
          border-top: 1px solid rgba(255, 255, 255, 0.05);
        }

        .section-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
        }

        .section-header h3 {
          margin: 0;
          font-size: 1.3rem;
          color: var(--text-primary);
        }

        .btn.small {
          padding: 8px 16px;
          font-size: 0.9rem;
        }

        .loading-placeholder {
          text-align: center;
          padding: 30px;
          color: var(--text-secondary);
        }

        .spinner {
          border: 2px solid rgba(255, 255, 255, 0.1);
          border-top: 2px solid var(--accent);
          border-radius: 50%;
          width: 30px;
          height: 30px;
          animation: spin 1s linear infinite;
          margin: 0 auto 15px;
        }

        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }

        .no-transactions {
          text-align: center;
          padding: 30px;
          color: var(--text-secondary);
          font-style: italic;
        }

        .transactions-list {
          display: flex;
          flex-direction: column;
          gap: 15px;
        }

        .transaction-item {
          background: var(--glass);
          border-radius: 12px;
          padding: 16px;
          transition: all 0.3s ease;
        }

        .transaction-item:hover {
          background: rgba(255, 255, 255, 0.08);
          transform: translateY(-2px);
        }

        .transaction-item.success {
          border-left: 3px solid var(--success);
        }

        .transaction-item.pending {
          border-left: 3px solid var(--warning);
        }

        .transaction-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 12px;
        }

        .transaction-hash {
          font-family: 'SF Mono', 'Monaco', 'Inconsolata', 'Fira Mono', monospace;
          font-size: 0.85rem;
          cursor: pointer;
        }

        .copyable:hover {
          text-decoration: underline;
        }

        .transaction-status {
          font-size: 0.8rem;
          padding: 4px 8px;
          border-radius: 20px;
          font-weight: 500;
        }

        .transaction-status.success {
          background: rgba(16, 185, 129, 0.1);
          color: var(--success);
        }

        .transaction-status.pending {
          background: rgba(245, 158, 11, 0.1);
          color: var(--warning);
        }

        .transaction-details {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 10px;
        }

        .detail-row {
          display: flex;
          justify-content: space-between;
          font-size: 0.9rem;
        }

        .label {
          color: var(--text-secondary);
          margin-right: 10px;
        }

        .highlight {
          color: var(--accent);
          font-weight: 500;
        }

        @media (max-width: 768px) {
          .transaction-details {
            grid-template-columns: 1fr;
          }
          
          .section-header {
            flex-direction: column;
            align-items: flex-start;
            gap: 10px;
          }
        }
      `}</style>
        </div>
    );
};

export default TransactionHistory;