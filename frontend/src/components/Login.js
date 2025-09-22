import React, { useState, useEffect } from 'react';
import { Navigate, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'react-toastify';

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showAlert, setShowAlert] = useState(false);
  const [alertMessage, setAlertMessage] = useState('');
  
  const { login, isAuthenticated, loading, error, clearError } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (error) {
      setAlertMessage(error);
      setShowAlert(true);
      clearError();
    }
  }, [error, clearError]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setShowAlert(false);
    
    if (!username || !password) {
      setAlertMessage('Please enter both username and password');
      setShowAlert(true);
      return;
    }

    const result = await login(username, password);
    
    if (result.success) {
      if (result.isDuressMode) {
        toast.info('Welcome to secure mode', { 
          autoClose: 2000,
          hideProgressBar: true 
        });
      }
      navigate('/dashboard');
    }
  };

  if (isAuthenticated && !loading) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="min-vh-100">
      {/* Navigation */}
      <nav className="navbar navbar-expand-lg navbar-top">
        <div className="container">
          <a className="navbar-brand" href="/">
            <img id="cymbal-logo" src="/api/static/cymbal_logo.png" alt="Bank of Anthos" />
          </a>
        </div>
      </nav>

      {/* Main Content */}
      <main className="container">
        <div className="row mt-5 mb-5">
          {/* Alert Banner */}
          {showAlert && (
            <div className="col-md-8 offset-md-2">
              <div className="alert alert-danger alert-dismissible fade show" role="alert">
                <span className="error-icon me-2 material-icons">error</span>
                {alertMessage}
                <button 
                  type="button" 
                  className="btn-close" 
                  onClick={() => setShowAlert(false)}
                  aria-label="Close"
                ></button>
              </div>
            </div>
          )}

          {/* Sign-in Card */}
          <div className="col-lg-6 offset-lg-3">
            <div className="card">
              <div className="card-title header-body">
                <div className="text-center col-10 offset-1">
                  <p className="text-uppercase text-muted secondary-text">Welcome</p>
                  <h2 className="mb-4 header-title">SIGN IN</h2>
                </div>
              </div>
              
              <div className="card-body sign-in">
                <div className="row align-items-center mt-2">
                  <div className="col-10 offset-1 mb-4">
                    <form onSubmit={handleSubmit}>
                      {/* Username Field */}
                      <div className="mb-3">
                        <label htmlFor="username" className="form-label">
                          Username
                        </label>
                        <input
                          type="text"
                          className="form-control"
                          id="username"
                          name="username"
                          value={username}
                          onChange={(e) => setUsername(e.target.value)}
                          placeholder="Enter your username"
                          required
                        />
                      </div>

                      {/* Password Field */}
                      <div className="mb-4">
                        <label htmlFor="password" className="form-label">
                          Password
                        </label>
                        <input
                          type="password"
                          className="form-control"
                          id="password"
                          name="password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Enter your password"
                          required
                        />
                      </div>

                      {/* Submit Button */}
                      <div className="d-grid">
                        <button
                          type="submit"
                          className="btn btn-primary btn-lg"
                          disabled={loading}
                        >
                          {loading ? (
                            <>
                              <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                              Signing In...
                            </>
                          ) : (
                            'SIGN IN'
                          )}
                        </button>
                      </div>
                    </form>

                    {/* Register Link */}
                    <div className="text-center mt-3">
                      <p className="text-muted mb-0">
                        Don't have a duress account?{' '}
                        <Link to="/register" className="text-primary text-decoration-none">
                          Create one here
                        </Link>
                      </p>
                    </div>

                    {/* Demo Credentials */}
                    <div className="text-center mt-4">
                      <small className="text-muted">
                        Demo credentials:<br />
                        Username: <strong>testuser</strong><br />
                        Password: <strong>bankofanthos</strong>
                      </small>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Login;
