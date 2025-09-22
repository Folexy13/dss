import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const Layout = ({ children }) => {
  const { user, logout, isDuressMode } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => {
    return location.pathname === path ? 'nav-link active' : 'nav-link';
  };

  return (
    <div className="min-vh-100">
      {/* Top Navigation */}
      <nav className="navbar navbar-expand-lg navbar-top">
        <div className="container">
          <a className="navbar-brand" href="/dashboard">
            <img id="cymbal-logo" src="/api/static/cymbal_logo.png" alt="Bank of Anthos" />
          </a>
          
          <button
            className="navbar-toggler"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#navbarNav"
            aria-controls="navbarNav"
            aria-expanded="false"
            aria-label="Toggle navigation"
          >
            <span className="navbar-toggler-icon"></span>
          </button>
          
          <div className="collapse navbar-collapse" id="navbarNav">
            <ul className="navbar-nav me-auto">
              <li className="nav-item">
                <a className={isActive('/dashboard')} href="/dashboard">
                  <span className="material-icons me-1">dashboard</span>
                  Dashboard
                </a>
              </li>
              <li className="nav-item">
                <a className={isActive('/transactions')} href="/transactions">
                  <span className="material-icons me-1">account_balance</span>
                  Transactions
                </a>
              </li>
            </ul>
            
            <ul className="navbar-nav">
              {isDuressMode && (
                <li className="nav-item">
                  <span className="navbar-text text-warning me-3">
                    <span className="material-icons me-1">security</span>
                    Secure Mode
                  </span>
                </li>
              )}
              <li className="nav-item dropdown">
                <a
                  className="nav-link dropdown-toggle"
                  href="#"
                  id="navbarDropdown"
                  role="button"
                  data-bs-toggle="dropdown"
                  aria-expanded="false"
                >
                  <span className="material-icons me-1">account_circle</span>
                  {user?.username || 'User'}
                </a>
                <ul className="dropdown-menu" aria-labelledby="navbarDropdown">
                  <li>
                    <a className="dropdown-item" href="/profile">
                      <span className="material-icons me-2">person</span>
                      Profile
                    </a>
                  </li>
                  <li><hr className="dropdown-divider" /></li>
                  <li>
                    <button className="dropdown-item" onClick={handleLogout}>
                      <span className="material-icons me-2">logout</span>
                      Sign Out
                    </button>
                  </li>
                </ul>
              </li>
            </ul>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="container mt-4">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-light mt-5 py-4">
        <div className="container">
          <div className="row">
            <div className="col-md-6">
              <p className="text-muted mb-0">
                © 2024 Bank of Anthos. All rights reserved.
              </p>
            </div>
            <div className="col-md-6 text-end">
              <p className="text-muted mb-0">
                Powered by Google Cloud
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Layout;
