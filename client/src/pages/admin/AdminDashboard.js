import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const AdminDashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const response = await fetch('/api/admin/dashboard', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      const data = await response.json();
      setDashboardData(data);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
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

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString();
  };

  const getCategoryIcon = (category) => {
    switch (category) {
      case 'document':
        return 'fas fa-file-alt text-primary';
      case 'image':
        return 'fas fa-image text-success';
      case 'video':
        return 'fas fa-video text-danger';
      case 'audio':
        return 'fas fa-music text-warning';
      case 'archive':
        return 'fas fa-file-archive text-secondary';
      default:
        return 'fas fa-file text-muted';
    }
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
        <p>Loading admin dashboard...</p>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="row">
        <div className="col-12">
          <h1 className="mb-4">Admin Dashboard</h1>
          <p className="text-muted">Welcome, {user.name}. Here's an overview of your system.</p>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="row mb-4">
        <div className="col-md-3 mb-3">
          <div className="card h-100">
            <div className="card-body text-center">
              <div className="mb-3">
                <i className="fas fa-users fa-3x text-primary"></i>
              </div>
              <h3 className="card-title text-primary">{dashboardData?.statistics?.totalUsers || 0}</h3>
              <p className="card-text text-muted">Total Users</p>
              <small className="text-muted">
                {dashboardData?.statistics?.activeUsers || 0} active
              </small>
            </div>
          </div>
        </div>

        <div className="col-md-3 mb-3">
          <div className="card h-100">
            <div className="card-body text-center">
              <div className="mb-3">
                <i className="fas fa-files fa-3x text-info"></i>
              </div>
              <h3 className="card-title text-info">{dashboardData?.statistics?.totalFiles || 0}</h3>
              <p className="card-text text-muted">Total Files</p>
            </div>
          </div>
        </div>

        <div className="col-md-3 mb-3">
          <div className="card h-100">
            <div className="card-body text-center">
              <div className="mb-3">
                <i className="fas fa-hdd fa-3x text-success"></i>
              </div>
              <h3 className="card-title text-success">
                {formatFileSize(dashboardData?.statistics?.totalStorageUsed || 0)}
              </h3>
              <p className="card-text text-muted">Storage Used</p>
            </div>
          </div>
        </div>

        <div className="col-md-3 mb-3">
          <div className="card h-100">
            <div className="card-body text-center">
              <div className="mb-3">
                <i className="fas fa-calendar-alt fa-3x text-warning"></i>
              </div>
              <h3 className="card-title text-warning">
                {dashboardData?.upcomingDeadlines?.length || 0}
              </h3>
              <p className="card-text text-muted">Upcoming Deadlines</p>
            </div>
          </div>
        </div>
      </div>

      <div className="row">
        {/* Recent Users */}
        <div className="col-lg-6 mb-4">
          <div className="card">
            <div className="card-header d-flex justify-content-between align-items-center">
              <h5 className="card-title mb-0">Recent Users</h5>
              <Link to="/admin/users" className="btn btn-sm btn-outline-primary">
                View All
              </Link>
            </div>
            <div className="card-body">
              {dashboardData?.recentUsers?.length === 0 ? (
                <div className="text-center text-muted py-3">
                  <i className="fas fa-user-slash fa-2x mb-2"></i>
                  <p>No users found</p>
                </div>
              ) : (
                <div className="table-responsive">
                  <table className="table table-sm">
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Role</th>
                        <th>Joined</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {dashboardData?.recentUsers?.map(user => (
                        <tr key={user.id}>
                          <td>{user.name}</td>
                          <td>{user.email}</td>
                          <td>
                            <span className={`badge ${user.role === 'admin' ? 'bg-danger' : 'bg-secondary'}`}>
                              {user.role}
                            </span>
                          </td>
                          <td>{formatDate(user.createdAt)}</td>
                          <td>
                            <span className={`badge ${user.isActive ? 'bg-success' : 'bg-danger'}`}>
                              {user.isActive ? 'Active' : 'Inactive'}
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

        {/* Recent Files */}
        <div className="col-lg-6 mb-4">
          <div className="card">
            <div className="card-header d-flex justify-content-between align-items-center">
              <h5 className="card-title mb-0">Recent Files</h5>
              <Link to="/admin/files" className="btn btn-sm btn-outline-primary">
                View All
              </Link>
            </div>
            <div className="card-body">
              {dashboardData?.recentFiles?.length === 0 ? (
                <div className="text-center text-muted py-3">
                  <i className="fas fa-folder-open fa-2x mb-2"></i>
                  <p>No files found</p>
                </div>
              ) : (
                <div className="table-responsive">
                  <table className="table table-sm">
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Uploaded by</th>
                        <th>Size</th>
                        <th>Category</th>
                        <th>Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {dashboardData?.recentFiles?.map(file => (
                        <tr key={file.id}>
                          <td>
                            <div className="d-flex align-items-center">
                              <i className={`${getCategoryIcon(file.category)} me-2`}></i>
                              <span className="text-truncate" style={{ maxWidth: '150px' }} title={file.originalName}>
                                {file.originalName}
                              </span>
                            </div>
                          </td>
                          <td>{file.uploadedBy.name}</td>
                          <td>{formatFileSize(file.size)}</td>
                          <td>
                            <span className="badge bg-secondary">{file.category}</span>
                          </td>
                          <td>{formatDate(file.createdAt)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Files by Category */}
        <div className="col-lg-6 mb-4">
          <div className="card">
            <div className="card-header">
              <h5 className="card-title mb-0">Files by Category</h5>
            </div>
            <div className="card-body">
              {dashboardData?.filesByCategory?.length === 0 ? (
                <div className="text-center text-muted py-3">
                  <p>No files categorized yet</p>
                </div>
              ) : (
                <div className="row">
                  {dashboardData?.filesByCategory?.map(category => (
                    <div key={category._id} className="col-6 mb-3">
                      <div className="d-flex align-items-center">
                        <div className="me-3">
                          <i className={`${getCategoryIcon(category._id)} fa-2x`}></i>
                        </div>
                        <div>
                          <div className="fw-bold text-capitalize">{category._id}s</div>
                          <div className="text-muted">{category.count} files</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Storage by User */}
        <div className="col-lg-6 mb-4">
          <div className="card">
            <div className="card-header">
              <h5 className="card-title mb-0">Top Storage Users</h5>
            </div>
            <div className="card-body">
              {dashboardData?.storageByUser?.length === 0 ? (
                <div className="text-center text-muted py-3">
                  <p>No storage data available</p>
                </div>
              ) : (
                <div className="table-responsive">
                  <table className="table table-sm">
                    <thead>
                      <tr>
                        <th>User</th>
                        <th>Used</th>
                        <th>Limit</th>
                        <th>%</th>
                      </tr>
                    </thead>
                    <tbody>
                      {dashboardData?.storageByUser?.map(user => (
                        <tr key={user.id}>
                          <td>
                            <div>
                              <div className="fw-bold">{user.name}</div>
                              <small className="text-muted">{user.email}</small>
                            </div>
                          </td>
                          <td>{formatFileSize(user.storageUsed)}</td>
                          <td>{formatFileSize(user.storageLimit)}</td>
                          <td>
                            <div className="progress" style={{ width: '60px', height: '8px' }}>
                              <div
                                className="progress-bar"
                                style={{
                                  width: `${(user.storageUsed / user.storageLimit) * 100}%`
                                }}
                              ></div>
                            </div>
                            <small className="text-muted">
                              {Math.round((user.storageUsed / user.storageLimit) * 100)}%
                            </small>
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

        {/* Upcoming Deadlines */}
        <div className="col-12">
          <div className="card">
            <div className="card-header">
              <h5 className="card-title mb-0">Upcoming Deadlines (Next 7 Days)</h5>
            </div>
            <div className="card-body">
              {dashboardData?.upcomingDeadlines?.length === 0 ? (
                <div className="text-center text-muted py-3">
                  <i className="fas fa-calendar-check fa-2x mb-2"></i>
                  <p>No upcoming deadlines</p>
                </div>
              ) : (
                <div className="table-responsive">
                  <table className="table table-sm">
                    <thead>
                      <tr>
                        <th>File</th>
                        <th>Owner</th>
                        <th>Deadline</th>
                        <th>Days Left</th>
                      </tr>
                    </thead>
                    <tbody>
                      {dashboardData?.upcomingDeadlines?.map(file => {
                        const daysLeft = Math.ceil((new Date(file.deadline) - new Date()) / (1000 * 60 * 60 * 24));
                        return (
                          <tr key={file.id}>
                            <td>
                              <div className="d-flex align-items-center">
                                <i className={`${getCategoryIcon('document')} me-2`}></i>
                                {file.originalName}
                              </div>
                            </td>
                            <td>{file.uploadedBy.name}</td>
                            <td>{formatDate(file.deadline)}</td>
                            <td>
                              <span className={`badge ${daysLeft <= 1 ? 'bg-danger' : daysLeft <= 3 ? 'bg-warning' : 'bg-info'}`}>
                                {daysLeft} day{daysLeft !== 1 ? 's' : ''}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="row mt-4">
        <div className="col-12">
          <div className="card">
            <div className="card-header">
              <h5 className="card-title mb-0">Quick Actions</h5>
            </div>
            <div className="card-body">
              <div className="row">
                <div className="col-md-3 mb-2">
                  <Link to="/admin/users" className="btn btn-outline-primary w-100">
                    <i className="fas fa-users me-2"></i>
                    Manage Users
                  </Link>
                </div>
                <div className="col-md-3 mb-2">
                  <Link to="/admin/files" className="btn btn-outline-info w-100">
                    <i className="fas fa-files me-2"></i>
                    Manage Files
                  </Link>
                </div>
                <div className="col-md-3 mb-2">
                  <Link to="/admin/config" className="btn btn-outline-warning w-100">
                    <i className="fas fa-cogs me-2"></i>
                    System Settings
                  </Link>
                </div>
                <div className="col-md-3 mb-2">
                  <Link to="/admin/notifications" className="btn btn-outline-success w-100">
                    <i className="fas fa-bell me-2"></i>
                    Notifications
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;