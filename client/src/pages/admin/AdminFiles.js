import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';

const AdminFiles = () => {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    category: '',
    search: '',
    uploadedBy: '',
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

      const response = await fetch(`/api/admin/files?${queryParams.toString()}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      const data = await response.json();
      setFiles(data.files || []);
      setPagination(data.pagination || { current: 1, pages: 1, total: 0 });
    } catch (error) {
      console.error('Failed to load files:', error);
      toast.error('Failed to load files');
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

  const handleFileDelete = async (fileId) => {
    if (!window.confirm('Are you sure you want to delete this file? This action cannot be undone.')) {
      return;
    }

    try {
      const response = await fetch(`/api/admin/files/${fileId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      const result = await response.json();
      if (response.ok) {
        toast.success('File deleted successfully');
        await loadFiles();
      } else {
        toast.error(result.message || 'Failed to delete file');
      }
    } catch (error) {
      console.error('Failed to delete file:', error);
      toast.error('Failed to delete file');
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

  return (
    <div className="container">
      <div className="row">
        <div className="col-12">
          <h1 className="mb-4">File Management</h1>
        </div>
      </div>

      {/* Filters */}
      <div className="row mb-4">
        <div className="col-12">
          <div className="card">
            <div className="card-body">
              <div className="row align-items-center">
                <div className="col-md-3 mb-2">
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Search files..."
                    value={filters.search}
                    onChange={(e) => handleFilterChange({ search: e.target.value })}
                  />
                </div>
                <div className="col-md-2 mb-2">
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
                <div className="col-md-2 mb-2">
                  <select
                    className="form-control"
                    value={filters.uploadedBy}
                    onChange={(e) => handleFilterChange({ uploadedBy: e.target.value })}
                  >
                    <option value="">All Users</option>
                    {/* This would need to be populated with actual users */}
                  </select>
                </div>
                <div className="col-md-3 mb-2">
                  <div className="input-group">
                    <select
                      className="form-control"
                      value={filters.sortBy}
                      onChange={(e) => handleFilterChange({ sortBy: e.target.value })}
                    >
                      <option value="createdAt">Date Created</option>
                      <option value="updatedAt">Date Modified</option>
                      <option value="originalName">Name</option>
                      <option value="size">Size</option>
                      <option value="downloadCount">Downloads</option>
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

      {/* Files Table */}
      <div className="row">
        <div className="col-12">
          {loading ? (
            <div className="loading">
              <div className="spinner"></div>
              <p>Loading files...</p>
            </div>
          ) : files.length === 0 ? (
            <div className="card">
              <div className="card-body text-center py-5">
                <i className="fas fa-folder-open fa-4x text-muted mb-3"></i>
                <h4 className="text-muted">No files found</h4>
                <p className="text-muted">Try adjusting your search or filter criteria.</p>
              </div>
            </div>
          ) : (
            <div className="card">
              <div className="card-body p-0">
                <div className="table-responsive">
                  <table className="table table-hover mb-0">
                    <thead className="table-light">
                      <tr>
                        <th>File</th>
                        <th>Uploaded by</th>
                        <th>Size</th>
                        <th>Category</th>
                        <th>Downloads</th>
                        <th>Uploaded</th>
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
                                {file.isStarred && (
                                  <i className="fas fa-star text-warning ms-2"></i>
                                )}
                              </div>
                            </div>
                          </td>
                          <td>
                            <div>
                              <div className="fw-bold">{file.uploadedBy.name}</div>
                              <small className="text-muted">{file.uploadedBy.email}</small>
                            </div>
                          </td>
                          <td>{formatFileSize(file.size)}</td>
                          <td>
                            <span className="badge bg-secondary">{file.category}</span>
                          </td>
                          <td>{file.downloadCount}</td>
                          <td>{formatDate(file.createdAt)}</td>
                          <td>
                            <div className="btn-group btn-group-sm">
                              <button
                                className="btn btn-outline-primary"
                                title="View file details"
                              >
                                <i className="fas fa-eye"></i>
                              </button>
                              <button
                                className="btn btn-outline-danger"
                                onClick={() => handleFileDelete(file.id)}
                                title="Delete file"
                              >
                                <i className="fas fa-trash"></i>
                              </button>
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

export default AdminFiles;