import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import { toast } from 'react-toastify';

const Transactions = () => {
  const { isDuressMode } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [dateRange, setDateRange] = useState('30');

  useEffect(() => {
    fetchTransactions();
  }, [filter, dateRange]);

  const fetchTransactions = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/proxy/transactions', {
        params: {
          filter,
          days: dateRange,
        },
      });
      setTransactions(response.data.transactions || []);
    } catch (error) {
      console.error('Error fetching transactions:', error);
      toast.error('Failed to load transactions');
    } finally {
      setLoading(false);
    }
  };

  const filteredTransactions = transactions.filter(transaction => {
    if (filter === 'all') return true;
    if (filter === 'credit') return transaction.amount > 0;
    if (filter === 'debit') return transaction.amount < 0;
    return true;
  });

  return (
    <div className="transactions">
      {/* Header */}
      <div className="row mb-4">
        <div className="col-12">
          <h1 className="header-title">Transaction History</h1>
          {isDuressMode && (
            <div className="alert alert-warning" role="alert">
              <span className="material-icons me-2">info</span>
              Transaction data is being filtered for security purposes.
            </div>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="row mb-4">
        <div className="col-md-6">
          <div className="card">
            <div className="card-body">
              <h6 className="card-title">Filter Transactions</h6>
              <div className="row g-3">
                <div className="col-md-6">
                  <label htmlFor="typeFilter" className="form-label">Type</label>
                  <select
                    id="typeFilter"
                    className="form-select"
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                  >
                    <option value="all">All Transactions</option>
                    <option value="credit">Credits Only</option>
                    <option value="debit">Debits Only</option>
                  </select>
                </div>
                <div className="col-md-6">
                  <label htmlFor="dateFilter" className="form-label">Date Range</label>
                  <select
                    id="dateFilter"
                    className="form-select"
                    value={dateRange}
                    onChange={(e) => setDateRange(e.target.value)}
                  >
                    <option value="7">Last 7 days</option>
                    <option value="30">Last 30 days</option>
                    <option value="90">Last 90 days</option>
                    <option value="365">Last year</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div className="col-md-6">
          <div className="card">
            <div className="card-body">
              <h6 className="card-title">Summary</h6>
              <div className="row text-center">
                <div className="col-4">
                  <div className="border-end">
                    <h5 className="text-muted mb-0">{filteredTransactions.length}</h5>
                    <small className="text-muted">Total</small>
                  </div>
                </div>
                <div className="col-4">
                  <div className="border-end">
                    <h5 className="text-success mb-0">
                      {filteredTransactions.filter(t => t.amount > 0).length}
                    </h5>
                    <small className="text-muted">Credits</small>
                  </div>
                </div>
                <div className="col-4">
                  <h5 className="text-danger mb-0">
                    {filteredTransactions.filter(t => t.amount < 0).length}
                  </h5>
                  <small className="text-muted">Debits</small>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Transactions Table */}
      <div className="row">
        <div className="col-12">
          <div className="card">
            <div className="card-header d-flex justify-content-between align-items-center">
              <h5 className="card-header-title mb-0">
                <span className="material-icons me-2">receipt_long</span>
                Transactions
              </h5>
              <button className="btn btn-outline-primary btn-sm" onClick={fetchTransactions}>
                <span className="material-icons me-1">refresh</span>
                Refresh
              </button>
            </div>
            <div className="card-body">
              {loading ? (
                <div className="text-center py-4">
                  <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading...</span>
                  </div>
                </div>
              ) : filteredTransactions.length === 0 ? (
                <div className="text-center py-4">
                  <span className="material-icons text-muted" style={{ fontSize: '48px' }}>
                    receipt_long
                  </span>
                  <p className="text-muted mt-2">No transactions found for the selected criteria</p>
                </div>
              ) : (
                <div className="table-responsive">
                  <table className="table table-hover">
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Time</th>
                        <th>Description</th>
                        <th>Reference</th>
                        <th>Amount</th>
                        <th>Balance</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredTransactions.map((transaction, index) => (
                        <tr key={index}>
                          <td>{new Date(transaction.date).toLocaleDateString()}</td>
                          <td>{new Date(transaction.date).toLocaleTimeString()}</td>
                          <td>
                            <div>
                              <strong>{transaction.description}</strong>
                              {transaction.category && (
                                <div>
                                  <small className="text-muted">{transaction.category}</small>
                                </div>
                              )}
                            </div>
                          </td>
                          <td>
                            <small className="text-muted">{transaction.reference || 'N/A'}</small>
                          </td>
                          <td>
                            <span className={transaction.amount > 0 ? 'text-success fw-bold' : 'text-danger fw-bold'}>
                              {transaction.amount > 0 ? '+' : ''}
                              ${Math.abs(transaction.amount).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                            </span>
                          </td>
                          <td>
                            ${transaction.balance?.toLocaleString('en-US', { minimumFractionDigits: 2 }) || 'N/A'}
                          </td>
                          <td>
                            <span className={`badge ${
                              transaction.status === 'completed' ? 'bg-success' : 
                              transaction.status === 'pending' ? 'bg-warning' : 
                              'bg-danger'
                            }`}>
                              {transaction.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Transactions;
