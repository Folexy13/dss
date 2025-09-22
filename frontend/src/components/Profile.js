import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import { toast } from 'react-toastify';

const Profile = () => {
  const { user, isDuressMode } = useAuth();
  const [profile, setProfile] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/proxy/profile');
      setProfile(response.data.profile || {});
    } catch (error) {
      console.error('Error fetching profile:', error);
      toast.error('Failed to load profile data');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setProfile(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    
    try {
      await axios.put('/api/proxy/profile', profile);
      toast.success('Profile updated successfully');
    } catch (error) {
      console.error('Error saving profile:', error);
      toast.error('Failed to update profile');
    } finally {
      setSaving(false);
    }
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
    <div className="profile">
      {/* Header */}
      <div className="row mb-4">
        <div className="col-12">
          <h1 className="header-title">Profile Settings</h1>
          {isDuressMode && (
            <div className="alert alert-info" role="alert">
              <span className="material-icons me-2">security</span>
              Profile changes are temporarily restricted in secure mode.
            </div>
          )}
        </div>
      </div>

      <div className="row">
        {/* Profile Form */}
        <div className="col-lg-8">
          <div className="card">
            <div className="card-header">
              <h5 className="card-header-title mb-0">
                <span className="material-icons me-2">person</span>
                Personal Information
              </h5>
            </div>
            <div className="card-body">
              <form onSubmit={handleSave}>
                <div className="row mb-3">
                  <div className="col-md-6">
                    <label htmlFor="firstName" className="form-label">First Name</label>
                    <input
                      type="text"
                      className="form-control"
                      id="firstName"
                      name="firstName"
                      value={profile.firstName}
                      onChange={handleInputChange}
                      disabled={isDuressMode}
                    />
                  </div>
                  <div className="col-md-6">
                    <label htmlFor="lastName" className="form-label">Last Name</label>
                    <input
                      type="text"
                      className="form-control"
                      id="lastName"
                      name="lastName"
                      value={profile.lastName}
                      onChange={handleInputChange}
                      disabled={isDuressMode}
                    />
                  </div>
                </div>

                <div className="row mb-3">
                  <div className="col-md-6">
                    <label htmlFor="email" className="form-label">Email</label>
                    <input
                      type="email"
                      className="form-control"
                      id="email"
                      name="email"
                      value={profile.email}
                      onChange={handleInputChange}
                      disabled={isDuressMode}
                    />
                  </div>
                  <div className="col-md-6">
                    <label htmlFor="phone" className="form-label">Phone</label>
                    <input
                      type="tel"
                      className="form-control"
                      id="phone"
                      name="phone"
                      value={profile.phone}
                      onChange={handleInputChange}
                      disabled={isDuressMode}
                    />
                  </div>
                </div>

                <div className="mb-3">
                  <label htmlFor="address" className="form-label">Address</label>
                  <input
                    type="text"
                    className="form-control"
                    id="address"
                    name="address"
                    value={profile.address}
                    onChange={handleInputChange}
                    disabled={isDuressMode}
                  />
                </div>

                <div className="row mb-3">
                  <div className="col-md-4">
                    <label htmlFor="city" className="form-label">City</label>
                    <input
                      type="text"
                      className="form-control"
                      id="city"
                      name="city"
                      value={profile.city}
                      onChange={handleInputChange}
                      disabled={isDuressMode}
                    />
                  </div>
                  <div className="col-md-4">
                    <label htmlFor="state" className="form-label">State</label>
                    <input
                      type="text"
                      className="form-control"
                      id="state"
                      name="state"
                      value={profile.state}
                      onChange={handleInputChange}
                      disabled={isDuressMode}
                    />
                  </div>
                  <div className="col-md-4">
                    <label htmlFor="zipCode" className="form-label">ZIP Code</label>
                    <input
                      type="text"
                      className="form-control"
                      id="zipCode"
                      name="zipCode"
                      value={profile.zipCode}
                      onChange={handleInputChange}
                      disabled={isDuressMode}
                    />
                  </div>
                </div>

                <div className="d-flex justify-content-end">
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={saving || isDuressMode}
                  >
                    {saving ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                        Saving...
                      </>
                    ) : (
                      <>
                        <span className="material-icons me-2">save</span>
                        Save Changes
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>

        {/* Account Summary */}
        <div className="col-lg-4">
          <div className="card">
            <div className="card-header">
              <h5 className="card-header-title mb-0">
                <span className="material-icons me-2">account_circle</span>
                Account Summary
              </h5>
            </div>
            <div className="card-body">
              <div className="mb-3">
                <label className="form-label text-muted">Username</label>
                <p className="fw-bold">{user?.username || 'N/A'}</p>
              </div>
              
              <div className="mb-3">
                <label className="form-label text-muted">Account Type</label>
                <p className="fw-bold">
                  {isDuressMode ? 'Secure Account' : 'Standard Account'}
                </p>
              </div>
              
              <div className="mb-3">
                <label className="form-label text-muted">Member Since</label>
                <p className="fw-bold">
                  {user?.memberSince ? new Date(user.memberSince).toLocaleDateString() : 'N/A'}
                </p>
              </div>

              <hr />
              
              <div className="mb-3">
                <label className="form-label text-muted">Security Status</label>
                <p className={`fw-bold ${isDuressMode ? 'text-warning' : 'text-success'}`}>
                  <span className="material-icons me-1" style={{ fontSize: '18px' }}>
                    {isDuressMode ? 'security' : 'verified_user'}
                  </span>
                  {isDuressMode ? 'Secure Mode Active' : 'Standard Mode'}
                </p>
              </div>

              <div className="d-grid">
                <button className="btn btn-outline-primary" disabled={isDuressMode}>
                  <span className="material-icons me-2">lock</span>
                  Change Password
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
