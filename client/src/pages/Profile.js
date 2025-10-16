import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';

const Profile = () => {
  const { user, updateProfile, changePassword, updatePreferences } = useAuth();
  const [activeTab, setActiveTab] = useState('profile');
  const [loading, setLoading] = useState(false);

  // Profile form state
  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    email: user?.email || ''
  });

  // Password form state
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  // Preferences form state
  const [preferencesForm, setPreferencesForm] = useState({
    theme: user?.preferences?.theme || 'light',
    defaultView: user?.preferences?.defaultView || 'grid',
    notifications: {
      email: user?.preferences?.notifications?.email ?? true,
      push: user?.preferences?.notifications?.push ?? true
    }
  });

  // Profile data state
  const [profileData, setProfileData] = useState(null);

  useEffect(() => {
    loadProfileData();
  }, []);

  const loadProfileData = async () => {
    try {
      const response = await fetch('/api/users/profile', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      const data = await response.json();
      setProfileData(data);
    } catch (error) {
      console.error('Failed to load profile data:', error);
    }
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const result = await updateProfile(profileForm);
      if (result.success) {
        toast.success('Profile updated successfully');
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      toast.error('Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }

    setLoading(true);

    try {
      const result = await changePassword(passwordForm.currentPassword, passwordForm.newPassword);
      if (result.success) {
        toast.success('Password changed successfully');
        setPasswordForm({
          currentPassword: '',
          newPassword: '',
          confirmPassword: ''
        });
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      toast.error('Failed to change password');
    } finally {
      setLoading(false);
    }
  };

  const handlePreferencesSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const result = await updatePreferences(preferencesForm);
      if (result.success) {
        toast.success('Preferences updated successfully');
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      toast.error('Failed to update preferences');
    } finally {
      setLoading(false);
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="container">
      <div className="row">
        <div className="col-12">
          <h1 className="mb-4">Profile Settings</h1>
        </div>
      </div>

      <div className="row">
        {/* Sidebar */}
        <div className="col-md-3">
          <div className="card">
            <div className="card-body">
              <div className="text-center mb-3">
                <i className="fas fa-user-circle fa-4x text-primary mb-3"></i>
                <h5>{user?.name}</h5>
                <p className="text-muted">{user?.email}</p>
                <span className={`badge ${user?.role === 'admin' ? 'bg-danger' : 'bg-secondary'}`}>
                  {user?.role?.toUpperCase()}
                </span>
              </div>
              
              <nav className="nav flex-column">
                <button
                  className={`nav-link text-start ${activeTab === 'profile' ? 'active' : ''}`}
                  onClick={() => setActiveTab('profile')}
                >
                  <i className="fas fa-user me-2"></i>
                  Profile Information
                </button>
                <button
                  className={`nav-link text-start ${activeTab === 'security' ? 'active' : ''}`}
                  onClick={() => setActiveTab('security')}
                >
                  <i className="fas fa-lock me-2"></i>
                  Security
                </button>
                <button
                  className={`nav-link text-start ${activeTab === 'preferences' ? 'active' : ''}`}
                  onClick={() => setActiveTab('preferences')}
                >
                  <i className="fas fa-cog me-2"></i>
                  Preferences
                </button>
                <button
                  className={`nav-link text-start ${activeTab === 'statistics' ? 'active' : ''}`}
                  onClick={() => setActiveTab('statistics')}
                >
                  <i className="fas fa-chart-bar me-2"></i>
                  Statistics
                </button>
              </nav>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="col-md-9">
          {/* Profile Information */}
          {activeTab === 'profile' && (
            <div className="card">
              <div className="card-header">
                <h5 className="card-title mb-0">Profile Information</h5>
              </div>
              <div className="card-body">
                <form onSubmit={handleProfileSubmit}>
                  <div className="row">
                    <div className="col-md-6">
                      <div className="form-group mb-3">
                        <label className="form-label">Full Name</label>
                        <input
                          type="text"
                          className="form-control"
                          value={profileForm.name}
                          onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                          required
                        />
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className="form-group mb-3">
                        <label className="form-label">Email Address</label>
                        <input
                          type="email"
                          className="form-control"
                          value={profileForm.email}
                          onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                          required
                        />
                      </div>
                    </div>
                  </div>
                  
                  <div className="row">
                    <div className="col-md-6">
                      <div className="form-group mb-3">
                        <label className="form-label">Role</label>
                        <input
                          type="text"
                          className="form-control"
                          value={user?.role?.toUpperCase()}
                          disabled
                        />
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className="form-group mb-3">
                        <label className="form-label">Member Since</label>
                        <input
                          type="text"
                          className="form-control"
                          value={user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : ''}
                          disabled
                        />
                      </div>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={loading}
                  >
                    {loading ? 'Updating...' : 'Update Profile'}
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* Security */}
          {activeTab === 'security' && (
            <div className="card">
              <div className="card-header">
                <h5 className="card-title mb-0">Change Password</h5>
              </div>
              <div className="card-body">
                <form onSubmit={handlePasswordSubmit}>
                  <div className="form-group mb-3">
                    <label className="form-label">Current Password</label>
                    <input
                      type="password"
                      className="form-control"
                      value={passwordForm.currentPassword}
                      onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                      required
                    />
                  </div>
                  
                  <div className="form-group mb-3">
                    <label className="form-label">New Password</label>
                    <input
                      type="password"
                      className="form-control"
                      value={passwordForm.newPassword}
                      onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                      minLength={6}
                      required
                    />
                  </div>
                  
                  <div className="form-group mb-3">
                    <label className="form-label">Confirm New Password</label>
                    <input
                      type="password"
                      className="form-control"
                      value={passwordForm.confirmPassword}
                      onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={loading}
                  >
                    {loading ? 'Changing...' : 'Change Password'}
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* Preferences */}
          {activeTab === 'preferences' && (
            <div className="card">
              <div className="card-header">
                <h5 className="card-title mb-0">Preferences</h5>
              </div>
              <div className="card-body">
                <form onSubmit={handlePreferencesSubmit}>
                  <div className="row">
                    <div className="col-md-6">
                      <div className="form-group mb-3">
                        <label className="form-label">Theme</label>
                        <select
                          className="form-control"
                          value={preferencesForm.theme}
                          onChange={(e) => setPreferencesForm({ ...preferencesForm, theme: e.target.value })}
                        >
                          <option value="light">Light</option>
                          <option value="dark">Dark</option>
                        </select>
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className="form-group mb-3">
                        <label className="form-label">Default View</label>
                        <select
                          className="form-control"
                          value={preferencesForm.defaultView}
                          onChange={(e) => setPreferencesForm({ ...preferencesForm, defaultView: e.target.value })}
                        >
                          <option value="grid">Grid</option>
                          <option value="list">List</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  <div className="form-group mb-3">
                    <label className="form-label">Notifications</label>
                    <div className="form-check">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        id="emailNotifications"
                        checked={preferencesForm.notifications.email}
                        onChange={(e) => setPreferencesForm({
                          ...preferencesForm,
                          notifications: {
                            ...preferencesForm.notifications,
                            email: e.target.checked
                          }
                        })}
                      />
                      <label className="form-check-label" htmlFor="emailNotifications">
                        Email Notifications
                      </label>
                    </div>
                    <div className="form-check">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        id="pushNotifications"
                        checked={preferencesForm.notifications.push}
                        onChange={(e) => setPreferencesForm({
                          ...preferencesForm,
                          notifications: {
                            ...preferencesForm.notifications,
                            push: e.target.checked
                          }
                        })}
                      />
                      <label className="form-check-label" htmlFor="pushNotifications">
                        Push Notifications
                      </label>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={loading}
                  >
                    {loading ? 'Updating...' : 'Update Preferences'}
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* Statistics */}
          {activeTab === 'statistics' && profileData && (
            <div className="card">
              <div className="card-header">
                <h5 className="card-title mb-0">Account Statistics</h5>
              </div>
              <div className="card-body">
                <div className="row">
                  <div className="col-md-6">
                    <h6>Storage Information</h6>
                    <div className="mb-3">
                      <div className="d-flex justify-content-between">
                        <span>Used</span>
                        <span>
                          {formatFileSize(profileData.statistics.totalSize)} / {formatFileSize(user.storageLimit)}
                        </span>
                      </div>
                      <div className="progress mt-2">
                        <div
                          className="progress-bar"
                          style={{
                            width: `${profileData.statistics.storagePercentage}%`
                          }}
                        ></div>
                      </div>
                      <small className="text-muted">
                        {profileData.statistics.storagePercentage}% used
                      </small>
                    </div>
                  </div>
                  <div className="col-md-6">
                    <h6>Activity Summary</h6>
                    <ul className="list-unstyled">
                      <li><strong>Total Files:</strong> {profileData.statistics.totalFiles}</li>
                      <li><strong>Total Downloads:</strong> {profileData.statistics.totalDownloads}</li>
                      <li><strong>Categories:</strong> {profileData.filesByCategory.length}</li>
                      <li><strong>Last Login:</strong> {user?.lastLogin ? new Date(user.lastLogin).toLocaleString() : 'Never'}</li>
                    </ul>
                  </div>
                </div>

                {profileData.filesByCategory.length > 0 && (
                  <div className="mt-4">
                    <h6>Files by Category</h6>
                    <div className="row">
                      {profileData.filesByCategory.map(category => (
                        <div key={category._id} className="col-md-6 mb-2">
                          <div className="d-flex justify-content-between">
                            <span className="text-capitalize">{category._id}s:</span>
                            <span className="fw-bold">{category.count}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;