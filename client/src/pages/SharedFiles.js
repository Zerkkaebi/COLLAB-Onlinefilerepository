import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';

const SharedFiles = () => {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    category: '',
    search: '',
    sortBy: 'createdAt',
    sortOrder: 'desc',
    page: 1
  });
  const [pagination, setPagination] = useState({
    current: 1,
    pages: 1,
    total: 0
  });

  const loadFiles = async () => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams();
      
      Object.entries(filters).forEach(([key, value]) => {
        if (value && value !== '') {
          queryParams.append(key, value);
        }
      });

      const response = await fetch(`/api/users/shared-files?${queryParams.toString()}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      const data = await response.json();
      setFiles(data.files || []);
      setPagination(data.pagination || { current: 1, pages: 1, total: 0 });
    } catch (error) {
      console.error('Failed to load shared files:', error);
      toast.error('Failed to load shared files');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFiles();
  }, [filters]);

  const handleFilterChange = (newFilters) => {
    setFilters(prev => ({ ...prev, ...newFilters, page: 1 }));
  };

  const handlePageChange = (page) => {
    setFilters(prev => ({ ...prev, page }));
  };

  const handleFileDownload = async (file) => {
    try {
      const response = await fetch(`/api/files/${file.id}/download`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = file.originalName;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
        
        toast.success(`Downloaded "${file.originalName}"`);
      } else {
        const result = await response.json();
        toast.error(result.message || 'Failed to download file');
      }
    } catch (error) {
      console.error('Failed to download file:', error);
      toast.error('Failed to download file');
    }
  };

  const getFileIcon = (mimeType, category) => {
    if (category === 'image') return 'fas fa-image text-success';
    if (category === 'video') return 'fas fa-video text-danger';
    if (category === 'audio') return 'fas fa-music text-warning';
    if (category === 'document') return 'fas fa-file-alt text-primary';
    if (category === 'archive') return 'fas fa-file-archive text-secondary';
    return 'fas fa-file text-muted';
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

  const getPermissionBadgeClass = (permission) => {
    switch (permission) {
      case 'admin':
        return 'bg-danger';
      case 'write':
        return 'bg-warning';
      case 'read':
        return 'bg-info';
      default:
        return 'bg-secondary';
    }
  };

  return (
    <div className="container">
      <div className="row">
        <div className="col-12">
          <h1 className="mb-4">Shared Files</h1>
          <p className="text-muted mb-4">
            Files that have been shared with you by other users.
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="row mb-4">
        <div className="col-12">
          <div className="card">
            <div className="card-body">
              <div className="row align-items-center">
                <div className="col-md-4 mb-2">
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Search shared files..."
                    value={filters.search}
                    onChange={(e) => handleFilterChange({ search: e.target.value })}
                  />
                </div>
                <div className="col-md-3 mb-2">
                  <select
                    className="form-control"
                    value={filters.category}
                    onChange={(e) => handleFilterChange({ category: e.target.value })}
                  >
                    <option value="">All Categories</option>
                    <option value="document">Documents</option>
                    <option value="image">Images</option>
                    <option value="video">Videos</option>
                    <option value="audio">Audio</option>
                    <option value="archive">Archives</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div className="col-md-3 mb-2">
                  <div className="input-group">
                    <select
                      className="form-control"
                      value={filters.sortBy}
                      onChange={(e) => handleFilterChange({ sortBy: e.target.value })}
                    >
                      <option value="createdAt">Date Shared</option>
                      <option value="updatedAt">Date Modified</option>
                      <option value="originalName">Name</option>
                      <option value="size">Size</option>
                    </select>
                    <button
                      className="btn btn-outline-secondary"
                      type="button"
                      onClick={() => handleFilterChange({
                        sortOrder: filters.sortOrder === 'asc' ? 'desc' : 'asc'
                      })}
                    >
                      <i className={`fas fa-sort-${filters.sortOrder === 'asc' ? 'up' : 'down'}`}></i>
                    </button>
                  </div>
                </div>
                <div className="col-md-2 mb-2">
                  <div className="text-center">
                    <small className="text-muted">
                      {pagination.total} files
                    </small>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Files Display */}
      <div className="row">
        <div className="col-12">
          {loading ? (
            <div className="loading">
              <div className="spinner"></div>
              <p>Loading shared files...</p>
            </div>
          ) : files.length === 0 ? (
            <div className="card">
              <div className="card-body text-center py-5">
                <i className="fas fa-share-alt fa-4x text-muted mb-3"></i>
                <h4 className="text-muted">No shared files found</h4>
                <p className="text-muted">
                  {filters.search || filters.category
                    ? 'Try adjusting your search or filter criteria.'
                    : 'No files have been shared with you yet.'}
                </p>
              </div>
            </div>
          ) : (
            <div className="card">
              <div className="card-body p-0">
                <div className="table-responsive">
                  <table className="table table-hover mb-0">
                    <thead className="table-light">
                      <tr>
                        <th>Name</th>
                        <th>Shared by</th>
                        <th>Size</th>
                        <th>Category</th>
                        <th>Permission</th>
                        <th>Shared</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {files.map(file => (
                        <tr key={file.id}>
                          <td>
                            <div className="d-flex align-items-center">
                              <i className={`${getFileIcon(file.mimeType, file.category)} me-2`}></i>
                              <div>
                                <div className="fw-bold">{file.originalName}</div>
                                {file.description && (
                                  <small className="text-muted">{file.description}</small>
                                )}
                              </div>
                            </div>
                          </td>
                          <td>
                            <div className="d-flex align-items-center">
                              <i className="fas fa-user-circle me-2 text-muted"></i>
                              {file.uploadedBy.name}
                            </div>
                          </td>
                          <td>{formatFileSize(file.size)}</td>
                          <td>
                            <span className="badge bg-secondary">{file.category}</span>
                          </td>
                          <td>
                            <span className={`badge ${getPermissionBadgeClass(file.permission)}`}>
                              {file.permission}
                            </span>
                          </td>
                          <td>{formatDate(file.createdAt)}</td>
                          <td>
                            <div className="btn-group btn-group-sm">
                              <button
                                className="btn btn-outline-primary"
                                onClick={() => handleFileDownload(file)}
                                title="Download"
                              >
                                <i className="fas fa-download"></i>
                              </button>
                              {file.permission === 'write' && (
                                <button
                                  className="btn btn-outline-secondary"
                                  title="Edit (coming soon)"
                                  disabled
                                >
                                  <i className="fas fa-edit"></i>
                                </button>
                              )}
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

export default SharedFiles;