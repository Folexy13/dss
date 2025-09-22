import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import { toast } from 'react-toastify';
import PaymentModal from './PaymentModal';

const Dashboard = () => {
  const { user, isDuressMode } = useAuth();
  const [balance, setBalance] = useState(0);
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showPaymentModal, setShowPaymentModal] = useState(false);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Fetch user balance
      const balanceResponse = await axios.get('/api/proxy/balance');
      setBalance(balanceResponse.data.balance);

      // Fetch recent transactions
      const transactionsResponse = await axios.get('/api/proxy/transactions/recent');
      setRecentTransactions(transactionsResponse.data.transactions || []);
      
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };
  
  const handleOpenPaymentModal = () => {
    console.log('Opening payment modal');
    setShowPaymentModal(true);
  };
  
  const handleClosePaymentModal = () => {
    console.log('Closing payment modal');
    setShowPaymentModal(false);
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '400px' }}>
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="dashboard">
        {/* Header */}
        <div className="row mb-4">
          <div className="col-12">
            <h1 className="header-title">
              Welcome back, {user?.username || 'User'}!
            </h1>
            {isDuressMode && (
              <div className="alert alert-info" role="alert">
                <span className="material-icons me-2">security</span>
                You are in secure mode. All activities are being monitored for your safety.
              </div>
            )}
          </div>
        </div>

        {/* Account Balance */}
        <div className="row mb-4">
          <div className="col-md-6">
            <div className="card">
              <div className="card-body">
                <h5 className="card-title">
                  <span className="material-icons me-2 money-icon">account_balance_wallet</span>
                  Account Balance
                </h5>
                <h2 className="text-success">
                  ${balance?.toLocaleString('en-US', { minimumFractionDigits: 2 }) || '0.00'}
                </h2>
                <p className="text-muted">Available Balance</p>
              </div>
            </div>
          </div>
          
          <div className="col-md-6">
            <div className="card">
              <div className="card-body">
                <h5 className="card-title">
                  <span className="material-icons me-2 money-icon">trending_up</span>
                  Quick Actions
                </h5>
                <div className="d-grid gap-2">
                  <button className="btn btn-primary" type="button" onClick={handleOpenPaymentModal}>
                    <span className="material-icons me-2" id="payment-icon">send</span>
                    Send Payment
                  </button>
                  <button className="btn btn-outline-primary" type="button">
                    <span className="material-icons me-2" id="deposit-icon">add</span>
                    Deposit Funds
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Transactions */}
        <div className="row">
          <div className="col-12">
            <div className="card">
              <div className="card-header">
                <h5 className="card-header-title mb-0">
                  <span className="material-icons me-2">history</span>
                  Recent Transactions
                </h5>
              </div>
              <div className="card-body">
                {recentTransactions.length === 0 ? (
                  <div className="text-center py-4">
                    <span className="material-icons text-muted" style={{ fontSize: '48px' }}>
                      receipt_long
                    </span>
                    <p className="text-muted mt-2">No recent transactions</p>
                  </div>
                ) : (
                  <div className="table-responsive">
                    <table className="table table-hover">
                      <thead>
                        <tr>
                          <th>Date</th>
                          <th>Description</th>
                          <th>Amount</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {recentTransactions.map((transaction, index) => (
                          <tr key={index}>
                            <td>{new Date(transaction.timestamp || transaction.date).toLocaleDateString()}</td>
                            <td>{transaction.description}</td>
                            <td className={transaction.amount > 0 ? 'text-success' : 'text-danger'}>
                              {transaction.amount > 0 ? '+' : ''}
                              ${Math.abs(transaction.amount).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                            </td>
                            <td>
                              <span className={`badge ${transaction.status === 'completed' ? 'bg-success' : 'bg-warning'}`}>
                                {transaction.status || 'completed'}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
                
                <div className="text-center mt-3">
                  <a href="/transactions" className="btn btn-outline-primary">
                    View All Transactions
                    <span className="material-icons ms-2">arrow_forward</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <PaymentModal
        show={showPaymentModal}
        handleClose={handleClosePaymentModal}
        onPaymentSuccess={fetchDashboardData}
      />
    </>
  );
};

export default Dashboard;