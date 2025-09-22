import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Link } from 'react-router-dom';

const Register = () => {
  const { register, loading, error } = useAuth();
  const [formData, setFormData] = useState({
    username: '',
    primaryPassword: '',
    duressPassword: '',
    confirmDuressPassword: '',
    email: '',
    fullName: '',
  });
  const [showPasswords, setShowPasswords] = useState(false);
  const [validationErrors, setValidationErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear validation error when user starts typing
    if (validationErrors[name]) {
      setValidationErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const errors = {};

    if (!formData.username.trim()) {
      errors.username = 'Username is required';
    } else if (formData.username.length < 3) {
      errors.username = 'Username must be at least 3 characters';
    }

    if (!formData.primaryPassword) {
      errors.primaryPassword = 'Primary password is required';
    } else if (formData.primaryPassword.length < 6) {
      errors.primaryPassword = 'Primary password must be at least 6 characters';
    }

    if (!formData.duressPassword) {
      errors.duressPassword = 'Duress password is required';
    } else if (formData.duressPassword.length < 6) {
      errors.duressPassword = 'Duress password must be at least 6 characters';
    }

    if (formData.duressPassword !== formData.confirmDuressPassword) {
      errors.confirmDuressPassword = 'Duress passwords do not match';
    }

    if (formData.primaryPassword === formData.duressPassword) {
      errors.duressPassword = 'Duress password must be different from primary password';
    }

    if (formData.email && !/\S+@\S+\.\S+/.test(formData.email)) {
      errors.email = 'Please enter a valid email address';
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    const result = await register({
      username: formData.username.trim(),
      primaryPassword: formData.primaryPassword,
      duressPassword: formData.duressPassword,
      email: formData.email.trim() || undefined,
      fullName: formData.fullName.trim() || undefined,
    });

    if (result.success) {
      // Registration successful, redirect will be handled by AuthContext
    }
  };

  return (
    <div className="min-vh-100">
      <nav className="navbar navbar-expand-lg navbar-top">
        <div className="container">
          <a className="navbar-brand" href="/">
            <img id="cymbal-logo" src="/api/static/cymbal_logo.png" alt="Bank of Anthos" />
          </a>
        </div>
      </nav>

      <main className="container">
        <div className="row mt-5 mb-5">
          <div className="col-lg-8 offset-lg-2">
            <div className="card">
              <div className="card-title header-body">
                <div className="text-center col-10 offset-1">
                  <div className="mx-auto mb-3" style={{width: '48px', height: '48px', backgroundColor: '#0d6efd', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                    <span className="material-icons text-white">security</span>
                  </div>
                  <p className="text-uppercase text-muted secondary-text">Secure Registration</p>
                  <h2 className="mb-4 header-title">CREATE DURESS ACCOUNT</h2>
                  <p className="text-muted">Setup dual password protection for your banking account</p>
                </div>
              </div>

              <div className="card-body">
                <div className="alert alert-info" role="alert">
                  <div className="d-flex">
                    <div className="flex-shrink-0">
                      <span className="material-icons text-info">info</span>
                    </div>
                    <div className="ms-3">
                      <h6 className="alert-heading">Duress Security System</h6>
                      <ul className="mb-0 ps-3">
                        <li><strong>Primary Password:</strong> Your normal Bank of Anthos password</li>
                        <li><strong>Duress Password:</strong> Emergency password that activates fake data mode</li>
                        <li>Use the duress password if you're under threat to hide real financial data</li>
                      </ul>
                    </div>
                  </div>
                </div>

                <form className="row align-items-center mt-2" onSubmit={handleSubmit}>
                  <div className="col-10 offset-1">
                    <div className="row g-3">
                      <div className="col-md-6">
                        <label htmlFor="username" className="form-label">
                          Username (Bank of Anthos Account)
                        </label>
                        <input
                          id="username"
                          name="username"
                          type="text"
                          required
                          value={formData.username}
                          onChange={handleChange}
                          className={`form-control ${validationErrors.username ? 'is-invalid' : ''}`}
                          placeholder="Enter your Bank of Anthos username"
                        />
                        {validationErrors.username && (
                          <div className="invalid-feedback">
                            {validationErrors.username}
                          </div>
                        )}
                      </div>

                      <div className="col-md-6">
                        <label htmlFor="fullName" className="form-label">
                          Full Name (Optional)
                        </label>
                        <input
                          id="fullName"
                          name="fullName"
                          type="text"
                          value={formData.fullName}
                          onChange={handleChange}
                          className="form-control"
                          placeholder="Your full name"
                        />
                      </div>

                      <div className="col-md-6">
                        <label htmlFor="primaryPassword" className="form-label">
                          Primary Password (Bank of Anthos)
                        </label>
                        <input
                          id="primaryPassword"
                          name="primaryPassword"
                          type={showPasswords ? "text" : "password"}
                          required
                          value={formData.primaryPassword}
                          onChange={handleChange}
                          className={`form-control ${validationErrors.primaryPassword ? 'is-invalid' : ''}`}
                          placeholder="Your Bank of Anthos password"
                        />
                        {validationErrors.primaryPassword && (
                          <div className="invalid-feedback">
                            {validationErrors.primaryPassword}
                          </div>
                        )}
                      </div>

                      <div className="col-md-6">
                        <label htmlFor="email" className="form-label">
                          Email (Optional)
                        </label>
                        <input
                          id="email"
                          name="email"
                          type="email"
                          value={formData.email}
                          onChange={handleChange}
                          className={`form-control ${validationErrors.email ? 'is-invalid' : ''}`}
                          placeholder="your.email@example.com"
                        />
                        {validationErrors.email && (
                          <div className="invalid-feedback">
                            {validationErrors.email}
                          </div>
                        )}
                      </div>

                      <div className="col-md-6">
                        <label htmlFor="duressPassword" className="form-label">
                          Duress Password (Emergency)
                        </label>
                        <input
                          id="duressPassword"
                          name="duressPassword"
                          type={showPasswords ? "text" : "password"}
                          required
                          value={formData.duressPassword}
                          onChange={handleChange}
                          className={`form-control ${validationErrors.duressPassword ? 'is-invalid' : ''}`}
                          placeholder="Create a duress password"
                        />
                        {validationErrors.duressPassword && (
                          <div className="invalid-feedback">
                            {validationErrors.duressPassword}
                          </div>
                        )}
                      </div>

                      <div className="col-md-6">
                        <label htmlFor="confirmDuressPassword" className="form-label">
                          Confirm Duress Password
                        </label>
                        <input
                          id="confirmDuressPassword"
                          name="confirmDuressPassword"
                          type={showPasswords ? "text" : "password"}
                          required
                          value={formData.confirmDuressPassword}
                          onChange={handleChange}
                          className={`form-control ${validationErrors.confirmDuressPassword ? 'is-invalid' : ''}`}
                          placeholder="Confirm your duress password"
                        />
                        {validationErrors.confirmDuressPassword && (
                          <div className="invalid-feedback">
                            {validationErrors.confirmDuressPassword}
                          </div>
                        )}
                      </div>

                      <div className="col-12">
                        <div className="form-check">
                          <input
                            id="showPasswords"
                            name="showPasswords"
                            type="checkbox"
                            checked={showPasswords}
                            onChange={(e) => setShowPasswords(e.target.checked)}
                            className="form-check-input"
                          />
                          <label htmlFor="showPasswords" className="form-check-label">
                            Show passwords
                          </label>
                        </div>
                      </div>

                      {error && (
                        <div className="col-12">
                          <div className="alert alert-danger" role="alert">
                            <div className="d-flex">
                              <div className="flex-shrink-0">
                                <span className="material-icons text-danger">error</span>
                              </div>
                              <div className="ms-3">
                                <h6 className="alert-heading">Registration Error</h6>
                                <p className="mb-0">{error}</p>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}

                      <div className="col-12">
                        <div className="d-grid">
                          <button
                            type="submit"
                            disabled={loading}
                            className={`btn btn-lg ${loading ? 'btn-secondary' : 'btn-primary'}`}
                          >
                            {loading ? (
                              <>
                                <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                Creating Account...
                              </>
                            ) : (
                              <>
                                <span className="material-icons me-2">security</span>
                                Create Duress Account
                              </>
                            )}
                          </button>
                        </div>
                      </div>

                      <div className="col-12 text-center">
                        <p className="text-muted mb-0">
                          Already have an account?{' '}
                          <Link to="/login" className="text-primary text-decoration-none">
                            Sign in here
                          </Link>
                        </p>
                      </div>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Register;
