import React from 'react';

const FileFilters = ({ filters, onFilterChange, selectedCount, onBulkAction }) => {
  const handleFilterChange = (key, value) => {
    onFilterChange({ [key]: value });
  };

  const handleSortChange = (sortBy, sortOrder) => {
    onFilterChange({ sortBy, sortOrder });
  };

  return (
    <div className="card">
      <div className="card-body">
        <div className="row align-items-center">
          {/* Search */}
          <div className="col-md-3 mb-2">
            <input
              type="text"
              className="form-control"
              placeholder="Search files..."
              value={filters.search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
            />
          </div>

          {/* Category Filter */}
          <div className="col-md-2 mb-2">
            <select
              className="form-control"
              value={filters.category}
              onChange={(e) => handleFilterChange('category', e.target.value)}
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

          {/* Starred Filter */}
          <div className="col-md-2 mb-2">
            <select
              className="form-control"
              value={filters.starred}
              onChange={(e) => handleFilterChange('starred', e.target.value)}
            >
              <option value="">All Files</option>
              <option value="true">Starred Only</option>
              <option value="false">Not Starred</option>
            </select>
          </div>

          {/* Sort Options */}
          <div className="col-md-3 mb-2">
            <div className="input-group">
              <select
                className="form-control"
                value={filters.sortBy}
                onChange={(e) => handleSortChange(e.target.value, filters.sortOrder)}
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
                onClick={() => handleSortChange(
                  filters.sortBy,
                  filters.sortOrder === 'asc' ? 'desc' : 'asc'
                )}
              >
                <i className={`fas fa-sort-${filters.sortOrder === 'asc' ? 'up' : 'down'}`}></i>
              </button>
            </div>
          </div>

          {/* Bulk Actions */}
          <div className="col-md-2 mb-2">
            {selectedCount > 0 ? (
              <div className="dropdown">
                <button
                  className="btn btn-outline-primary dropdown-toggle w-100"
                  type="button"
                  data-bs-toggle="dropdown"
                >
                  Actions ({selectedCount})
                </button>
                <ul className="dropdown-menu">
                  <li>
                    <button
                      className="dropdown-item"
                      onClick={() => onBulkAction('star')}
                    >
                      <i className="fas fa-star me-2"></i>Star Files
                    </button>
                  </li>
                  <li>
                    <button
                      className="dropdown-item"
                      onClick={() => onBulkAction('unstar')}
                    >
                      <i className="far fa-star me-2"></i>Unstar Files
                    </button>
                  </li>
                  <li><hr className="dropdown-divider" /></li>
                  <li>
                    <button
                      className="dropdown-item text-danger"
                      onClick={() => onBulkAction('delete')}
                    >
                      <i className="fas fa-trash me-2"></i>Delete Files
                    </button>
                  </li>
                </ul>
              </div>
            ) : (
              <div className="text-center">
                <small className="text-muted">Select files for bulk actions</small>
              </div>
            )}
          </div>
        </div>

        {/* Active Filters */}
        <div className="row mt-2">
          <div className="col-12">
            <div className="d-flex flex-wrap gap-2">
              {filters.search && (
                <span className="badge bg-primary">
                  Search: "{filters.search}"
                  <button
                    type="button"
                    className="btn-close btn-close-white ms-2"
                    style={{ fontSize: '0.7em' }}
                    onClick={() => handleFilterChange('search', '')}
                  ></button>
                </span>
              )}
              {filters.category && (
                <span className="badge bg-secondary">
                  Category: {filters.category}
                  <button
                    type="button"
                    className="btn-close btn-close-white ms-2"
                    style={{ fontSize: '0.7em' }}
                    onClick={() => handleFilterChange('category', '')}
                  ></button>
                </span>
              )}
              {filters.starred !== '' && (
                <span className="badge bg-warning">
                  {filters.starred === 'true' ? 'Starred' : 'Not Starred'}
                  <button
                    type="button"
                    className="btn-close btn-close-white ms-2"
                    style={{ fontSize: '0.7em' }}
                    onClick={() => handleFilterChange('starred', '')}
                  ></button>
                </span>
              )}
              <span className="badge bg-info">
                Sort: {filters.sortBy} ({filters.sortOrder})
              </span>
              
              {/* Clear All Filters */}
              {(filters.search || filters.category || filters.starred !== '') && (
                <button
                  className="btn btn-sm btn-outline-secondary"
                  onClick={() => onFilterChange({
                    search: '',
                    category: '',
                    starred: '',
                    page: 1
                  })}
                >
                  <i className="fas fa-times me-1"></i>
                  Clear Filters
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FileFilters;