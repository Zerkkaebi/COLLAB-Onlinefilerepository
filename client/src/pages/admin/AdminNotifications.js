import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';

const AdminNotifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    type: '',
    priority: '',
    isRead: '',
    page: 1
  });
  const [pagination, setPagination] = useState({
    current: 1,
    pages: 1,
    total: 0
  });

  const loadNotifications = async () => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams();
      
      Object.entries(filters).forEach(([key, value]) => {
        if (value && value !== '') {
          queryParams.append(key, value);
        }
      });

      const response = await fetch(`/api/admin/notifications?${queryParams.toString()}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      const data = await response.json();
      setNotifications(data.notifications || []);
      setPagination(data.pagination || { current: 1, pages: 1, total: 0 });
    } catch (error) {
      console.error('Failed to load notifications:', error);
      toast.error('Failed to load notifications');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications();
  }, [filters]);

  const handleFilterChange = (newFilters) => {
    setFilters(prev => ({ ...prev, ...newFilters, page: 1 }));
  };

  const handlePageChange = (page) => {
    setFilters(prev => ({ ...prev, page }));
  };

  const getPriorityBadgeClass = (priority) => {
    switch (priority) {
      case 'urgent':
        return 'bg-danger';
      case 'high':
        return 'bg-warning';
      case 'medium':
        return 'bg-info';
      case 'low':
        return 'bg-secondary';
      default:
        return 'bg-secondary';
    }
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'file_shared':
        return 'fas fa-share text-primary';
      case 'file_updated':
        return 'fas fa-edit text-info';
      case 'file_deadline':
      case 'file_deadline_warning':
        return 'fas fa-calendar-times text-warning';
      case 'file_deleted':
        return 'fas fa-trash text-danger';
      case 'user_invited':
        return 'fas fa-user-plus text-success';
      case 'system_announcement':
        return 'fas fa-bullhorn text-info';
      case 'storage_limit':
        return 'fas fa-hdd text-danger';
      case 'file_uploaded':
        return 'fas fa-upload text-success';
      default:
        return 'fas fa-bell text-muted';
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString();
  };

  return (
    <div className="container">
      <div className="row">
        <div className="col-12">
          <h1 className="mb-4">System Notifications</h1>
          <p className="text-muted">View and manage system-wide notifications.</p>
        </div>
      </div>

      {/* Filters */}
      <div className="row mb-4">
        <div className="col-12">
          <div className="card">
            <div className="card-body">
              <div className="row align-items-center">
                <div className="col-md-3 mb-2">
                  <select
                    className="form-control"
                    value={filters.type}
                    onChange={(e) => handleFilterChange({ type: e.target.value })}
                  >
                    <option value="">All Types</option>
                    <option value="file_shared">File Shared</option>
                    <option value="file_updated">File Updated</option>
                    <option value="file_deadline">File Deadline</option>
                    <option value="file_deadline_warning">Deadline Warning</option>
                    <option value="file_deleted">File Deleted</option>
                    <option value="user_invited">User Invited</option>
                    <option value="system_announcement">System Announcement</option>
                    <option value="storage_limit">Storage Limit</option>
                    <option value="file_uploaded">File Uploaded</option>
                  </select>
                </div>
                <div className="col-md-2 mb-2">
                  <select
                    className="form-control"
                    value={filters.priority}
                    onChange={(e) => handleFilterChange({ priority: e.target.value })}
                  >
                    <option value="">All Priorities</option>
                    <option value="urgent">Urgent</option>
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                  </select>
                </div>
                <div className="col-md-2 mb-2">
                  <select
                    className="form-control"
                    value={filters.isRead}
                    onChange={(e) => handleFilterChange({ isRead: e.target.value })}
                  >
                    <option value="">All Status</option>
                    <option value="true">Read</option>
                    <option value="false">Unread</option>
                  </select>
                </div>
                <div className="col-md-5 mb-2">
                  <div className="text-center">
                    <small className="text-muted">
                      {pagination.total} notifications found
                    </small>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Notifications List */}
      <div className="row">
        <div className="col-12">
          {loading ? (
            <div className="loading">
              <div className="spinner"></div>
              <p>Loading notifications...</p>
            </div>
          ) : notifications.length === 0 ? (
            <div className="card">
              <div className="card-body text-center py-5">
                <i className="fas fa-bell-slash fa-4x text-muted mb-3"></i>
                <h4 className="text-muted">No notifications found</h4>
                <p className="text-muted">Try adjusting your filter criteria.</p>
              </div>
            </div>
          ) : (
            <div className="card">
              <div className="card-body p-0">
                <div className="table-responsive">
                  <table className="table table-hover mb-0">
                    <thead className="table-light">
                      <tr>
                        <th>Type</th>
                        <th>Title</th>
                        <th>Message</th>
                        <th>Recipient</th>
                        <th>Sender</th>
                        <th>Priority</th>
                        <th>Status</th>
                        <th>Created</th>
                      </tr>
                    </thead>
                    <tbody>
                      {notifications.map(notification => (
                        <tr key={notification._id} className={!notification.isRead ? 'table-warning' : ''}>
                          <td>
                            <i className={`${getTypeIcon(notification.type)} fa-lg`}></i>
                          </td>
                          <td>
                            <div className="fw-bold">{notification.title}</div>
                          </td>
                          <td>
                            <div className="text-truncate" style={{ maxWidth: '200px' }} title={notification.message}>
                              {notification.message}
                            </div>
                          </td>
                          <td>
                            <div>
                              <div className="fw-bold">{notification.recipient?.name || 'Unknown'}</div>
                              <small className="text-muted">{notification.recipient?.email || ''}</small>
                            </div>
                          </td>
                          <td>
                            <div>
                              {notification.sender ? (
                                <>
                                  <div className="fw-bold">{notification.sender.name}</div>
                                  <small className="text-muted">{notification.sender.email}</small>
                                </>
                              ) : (
                                <span className="text-muted">System</span>
                              )}
                            </div>
                          </td>
                          <td>
                            <span className={`badge ${getPriorityBadgeClass(notification.priority)}`}>
                              {notification.priority}
                            </span>
                          </td>
                          <td>
                            <span className={`badge ${notification.isRead ? 'bg-success' : 'bg-warning'}`}>
                              {notification.isRead ? 'Read' : 'Unread'}
                            </span>
                          </td>
                          <td>
                            <div className="small">
                              {formatDate(notification.createdAt)}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Pagination */}
      {pagination.pages > 1 && (
        <div className="row mt-4">
          <div className="col-12">
            <nav>
              <ul className="pagination justify-content-center">
                <li className={`page-item ${pagination.current === 1 ? 'disabled' : ''}`}>
                  <button
                    className="page-link"
                    onClick={() => handlePageChange(pagination.current - 1)}
                    disabled={pagination.current === 1}
                  >
                    Previous
                  </button>
                </li>
                
                {Array.from({ length: pagination.pages }, (_, i) => i + 1).map(page => (
                  <li key={page} className={`page-item ${page === pagination.current ? 'active' : ''}`}>
                    <button
                      className="page-link"
                      onClick={() => handlePageChange(page)}
                    >
                      {page}
                    </button>
                  </li>
                ))}
                
                <li className={`page-item ${pagination.current === pagination.pages ? 'disabled' : ''}`}>
                  <button
                    className="page-link"
                    onClick={() => handlePageChange(pagination.current + 1)}
                    disabled={pagination.current === pagination.pages}
                  >
                    Next
                  </button>
                </li>
              </ul>
            </nav>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminNotifications;