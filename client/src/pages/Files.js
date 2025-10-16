import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import FileUpload from '../components/FileUpload';
import FileGrid from '../components/FileGrid';
import FileFilters from '../components/FileFilters';

const Files = () => {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [filters, setFilters] = useState({
    category: '',
    search: '',
    starred: '',
    sortBy: 'createdAt',
    sortOrder: 'desc',
    page: 1
  });
  const [pagination, setPagination] = useState({
    current: 1,
    pages: 1,
    total: 0
  });
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'

  const [searchParams, setSearchParams] = useSearchParams();

  // Load files based on current filters
  const loadFiles = async () => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams();
      
      // Add filters to query params
      Object.entries(filters).forEach(([key, value]) => {
        if (value && value !== '') {
          queryParams.append(key, value);
        }
      });

      // Add search from URL params
      const urlSearch = searchParams.get('search');
      if (urlSearch) {
        queryParams.append('search', urlSearch);
        setFilters(prev => ({ ...prev, search: urlSearch }));
      }

      const response = await fetch(`/api/files?${queryParams.toString()}`, {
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
  }, [filters, searchParams]);

  const handleFilterChange = (newFilters) => {
    setFilters(prev => ({ ...prev, ...newFilters, page: 1 }));
    setSelectedFiles([]);
  };

  const handlePageChange = (page) => {
    setFilters(prev => ({ ...prev, page }));
  };

  const handleFileUpload = async (files) => {
    setUploading(true);
    const uploadPromises = files.map(async (file) => {
      const formData = new FormData();
      formData.append('file', file);
      
      try {
        const response = await fetch('/api/files/upload', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          },
          body: formData
        });
        
        const result = await response.json();
        if (response.ok) {
          toast.success(`File "${file.name}" uploaded successfully`);
          return result.file;
        } else {
          toast.error(`Failed to upload "${file.name}": ${result.message}`);
          return null;
        }
      } catch (error) {
        toast.error(`Failed to upload "${file.name}"`);
        return null;
      }
    });

    const results = await Promise.all(uploadPromises);
    const successfulUploads = results.filter(result => result !== null);
    
    if (successfulUploads.length > 0) {
      // Reload files to show new uploads
      await loadFiles();
    }
    
    setUploading(false);
  };

  const handleFileUpdate = async (fileId, updates) => {
    try {
      const response = await fetch(`/api/files/${fileId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(updates)
      });

      const result = await response.json();
      if (response.ok) {
        toast.success('File updated successfully');
        await loadFiles(); // Reload to show changes
      } else {
        toast.error(result.message || 'Failed to update file');
      }
    } catch (error) {
      console.error('Failed to update file:', error);
      toast.error('Failed to update file');
    }
  };

  const handleFileDelete = async (fileId) => {
    if (!window.confirm('Are you sure you want to delete this file? This action cannot be undone.')) {
      return;
    }

    try {
      const response = await fetch(`/api/files/${fileId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      const result = await response.json();
      if (response.ok) {
        toast.success('File deleted successfully');
        await loadFiles(); // Reload to remove deleted file
        setSelectedFiles(prev => prev.filter(id => id !== fileId));
      } else {
        toast.error(result.message || 'Failed to delete file');
      }
    } catch (error) {
      console.error('Failed to delete file:', error);
      toast.error('Failed to delete file');
    }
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

  const handleBulkAction = async (action) => {
    if (selectedFiles.length === 0) {
      toast.warning('Please select files first');
      return;
    }

    switch (action) {
      case 'star':
        for (const fileId of selectedFiles) {
          await handleFileUpdate(fileId, { isStarred: true });
        }
        break;
      case 'unstar':
        for (const fileId of selectedFiles) {
          await handleFileUpdate(fileId, { isStarred: false });
        }
        break;
      case 'delete':
        if (window.confirm(`Are you sure you want to delete ${selectedFiles.length} file(s)? This action cannot be undone.`)) {
          for (const fileId of selectedFiles) {
            await handleFileDelete(fileId);
          }
        }
        break;
      default:
        toast.error('Unknown action');
    }
    
    setSelectedFiles([]);
  };

  return (
    <div className="container">
      <div className="row">
        <div className="col-12">
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h1>My Files</h1>
            <div className="btn-group" role="group">
              <button
                type="button"
                className={`btn ${viewMode === 'grid' ? 'btn-primary' : 'btn-outline-primary'}`}
                onClick={() => setViewMode('grid')}
              >
                <i className="fas fa-th"></i>
              </button>
              <button
                type="button"
                className={`btn ${viewMode === 'list' ? 'btn-primary' : 'btn-outline-primary'}`}
                onClick={() => setViewMode('list')}
              >
                <i className="fas fa-list"></i>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* File Upload */}
      <div className="row mb-4">
        <div className="col-12">
          <FileUpload
            onUpload={handleFileUpload}
            uploading={uploading}
            disabled={uploading}
          />
        </div>
      </div>

      {/* Filters */}
      <div className="row mb-4">
        <div className="col-12">
          <FileFilters
            filters={filters}
            onFilterChange={handleFilterChange}
            selectedCount={selectedFiles.length}
            onBulkAction={handleBulkAction}
          />
        </div>
      </div>

      {/* Files Display */}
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
                <p className="text-muted">
                  {filters.search || filters.category || filters.starred
                    ? 'Try adjusting your filters or search terms.'
                    : 'Upload your first file to get started.'}
                </p>
                {!filters.search && !filters.category && !filters.starred && (
                  <FileUpload
                    onUpload={handleFileUpload}
                    uploading={uploading}
                    disabled={uploading}
                    variant="inline"
                  />
                )}
              </div>
            </div>
          ) : (
            <FileGrid
              files={files}
              viewMode={viewMode}
              selectedFiles={selectedFiles}
              onSelectionChange={setSelectedFiles}
              onFileUpdate={handleFileUpdate}
              onFileDelete={handleFileDelete}
              onFileDownload={handleFileDownload}
            />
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

export default Files;