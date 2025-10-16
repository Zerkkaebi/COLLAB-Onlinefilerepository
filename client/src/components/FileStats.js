import React from 'react';

const FileStats = ({ profileData }) => {
  if (!profileData) {
    return (
      <div className="row">
        {[1, 2, 3, 4].map(i => (
          <div key={i} className="col-md-3 mb-3">
            <div className="card">
              <div className="card-body">
                <div className="loading">
                  <div className="spinner"></div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  const { statistics, filesByCategory } = profileData;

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

  const getCategoryName = (category) => {
    return category.charAt(0).toUpperCase() + category.slice(1) + 's';
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getTotalCategoryFiles = () => {
    return filesByCategory.reduce((total, cat) => total + cat.count, 0);
  };

  return (
    <div className="row">
      {/* Total Files */}
      <div className="col-md-3 mb-3">
        <div className="card h-100">
          <div className="card-body text-center">
            <div className="mb-3">
              <i className="fas fa-files fa-3x text-primary"></i>
            </div>
            <h3 className="card-title text-primary">{statistics.totalFiles}</h3>
            <p className="card-text text-muted">Total Files</p>
          </div>
        </div>
      </div>

      {/* Storage Used */}
      <div className="col-md-3 mb-3">
        <div className="card h-100">
          <div className="card-body text-center">
            <div className="mb-3">
              <i className="fas fa-hdd fa-3x text-info"></i>
            </div>
            <h3 className="card-title text-info">{formatFileSize(statistics.totalSize)}</h3>
            <p className="card-text text-muted">Storage Used</p>
          </div>
        </div>
      </div>

      {/* Total Downloads */}
      <div className="col-md-3 mb-3">
        <div className="card h-100">
          <div className="card-body text-center">
            <div className="mb-3">
              <i className="fas fa-download fa-3x text-success"></i>
            </div>
            <h3 className="card-title text-success">{statistics.totalDownloads}</h3>
            <p className="card-text text-muted">Total Downloads</p>
          </div>
        </div>
      </div>

      {/* Categories */}
      <div className="col-md-3 mb-3">
        <div className="card h-100">
          <div className="card-body text-center">
            <div className="mb-3">
              <i className="fas fa-folder fa-3x text-warning"></i>
            </div>
            <h3 className="card-title text-warning">{filesByCategory.length}</h3>
            <p className="card-text text-muted">Categories</p>
          </div>
        </div>
      </div>

      {/* Category Breakdown */}
      {filesByCategory.length > 0 && (
        <div className="col-12">
          <div className="card">
            <div className="card-header">
              <h5 className="card-title mb-0">Files by Category</h5>
            </div>
            <div className="card-body">
              <div className="row">
                {filesByCategory.map(category => (
                  <div key={category._id} className="col-md-6 col-lg-4 mb-3">
                    <div className="d-flex align-items-center">
                      <div className="me-3">
                        <i className={`${getCategoryIcon(category._id)} fa-2x`}></i>
                      </div>
                      <div className="flex-grow-1">
                        <div className="d-flex justify-content-between">
                          <span className="fw-bold">{getCategoryName(category._id)}</span>
                          <span className="text-muted">{category.count}</span>
                        </div>
                        <div className="progress mt-1" style={{ height: '4px' }}>
                          <div
                            className="progress-bar"
                            style={{
                              width: `${(category.count / getTotalCategoryFiles()) * 100}%`
                            }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FileStats;