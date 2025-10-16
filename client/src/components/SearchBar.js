import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const SearchBar = () => {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    const searchFiles = async () => {
      if (query.length < 2) {
        setSuggestions([]);
        return;
      }

      setLoading(true);
      try {
        const response = await fetch(`/api/files?search=${encodeURIComponent(query)}&limit=5`, {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        });
        const data = await response.json();
        setSuggestions(data.files || []);
      } catch (error) {
        console.error('Search failed:', error);
        setSuggestions([]);
      } finally {
        setLoading(false);
      }
    };

    const timeoutId = setTimeout(searchFiles, 300);
    return () => clearTimeout(timeoutId);
  }, [query]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (query.trim()) {
      navigate(`/files?search=${encodeURIComponent(query.trim())}`);
      setShowSuggestions(false);
    }
  };

  const handleSuggestionClick = (file) => {
    navigate(`/files/${file.id}`);
    setQuery('');
    setShowSuggestions(false);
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

  return (
    <div className="search-container position-relative">
      <form onSubmit={handleSubmit} className="d-flex">
        <div className="input-group">
          <input
            type="text"
            className="form-control"
            placeholder="Search files..."
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setShowSuggestions(true);
            }}
            onFocus={() => setShowSuggestions(true)}
            onBlur={() => {
              // Delay hiding suggestions to allow clicks
              setTimeout(() => setShowSuggestions(false), 200);
            }}
          />
          <button className="btn btn-primary" type="submit">
            <i className="fas fa-search"></i>
          </button>
        </div>
      </form>

      {/* Search Suggestions Dropdown */}
      {showSuggestions && (suggestions.length > 0 || loading || query.length >= 2) && (
        <div className="search-suggestions dropdown-menu show position-absolute w-100" style={{ top: '100%', zIndex: 1000 }}>
          {loading ? (
            <div className="dropdown-item">
              <div className="d-flex align-items-center">
                <div className="spinner-border spinner-border-sm me-2" role="status">
                  <span className="visually-hidden">Loading...</span>
                </div>
                Searching...
              </div>
            </div>
          ) : suggestions.length > 0 ? (
            <>
              {suggestions.map(file => (
                <div
                  key={file.id}
                  className="dropdown-item"
                  style={{ cursor: 'pointer' }}
                  onMouseDown={() => handleSuggestionClick(file)}
                >
                  <div className="d-flex align-items-center">
                    <i className={`${getFileIcon(file.mimeType, file.category)} me-3`}></i>
                    <div className="flex-grow-1">
                      <div className="fw-bold">{file.originalName}</div>
                      <small className="text-muted">
                        {formatFileSize(file.size)} • {file.category} • 
                        {new Date(file.createdAt).toLocaleDateString()}
                      </small>
                    </div>
                    {file.isStarred && (
                      <i className="fas fa-star text-warning"></i>
                    )}
                  </div>
                </div>
              ))}
              <div className="dropdown-divider"></div>
              <div
                className="dropdown-item text-center text-primary"
                style={{ cursor: 'pointer' }}
                onMouseDown={() => {
                  navigate(`/files?search=${encodeURIComponent(query)}`);
                  setShowSuggestions(false);
                }}
              >
                <i className="fas fa-search me-2"></i>
                Search all files for "{query}"
              </div>
            </>
          ) : query.length >= 2 ? (
            <div className="dropdown-item text-muted">
              <i className="fas fa-search me-2"></i>
              No files found for "{query}"
            </div>
          ) : null}
        </div>
      )}

      <style jsx>{`
        .search-container {
          position: relative;
        }
        
        .search-suggestions {
          background: white;
          border: 1px solid #dee2e6;
          border-radius: 0.375rem;
          box-shadow: 0 0.5rem 1rem rgba(0, 0, 0, 0.15);
          max-height: 300px;
          overflow-y: auto;
        }
        
        .search-suggestions .dropdown-item {
          padding: 0.75rem 1rem;
          border-bottom: 1px solid #f8f9fa;
        }
        
        .search-suggestions .dropdown-item:last-child {
          border-bottom: none;
        }
        
        .search-suggestions .dropdown-item:hover {
          background-color: #f8f9fa;
        }
        
        .search-suggestions .dropdown-item:active {
          background-color: #e9ecef;
        }
      `}</style>
    </div>
  );
};

export default SearchBar;