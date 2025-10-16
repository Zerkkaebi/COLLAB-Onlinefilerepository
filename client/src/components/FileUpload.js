import React, { useState, useRef } from 'react';

const FileUpload = ({ onUpload, uploading = false, disabled = false, variant = 'default' }) => {
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef(null);

  const handleDragOver = (e) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    
    if (disabled || uploading) return;
    
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      onUpload(files);
    }
  };

  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files);
    if (files.length > 0) {
      onUpload(files);
    }
    // Reset input value to allow selecting the same file again
    e.target.value = '';
  };

  const openFileDialog = () => {
    if (!disabled && !uploading) {
      fileInputRef.current.click();
    }
  };

  if (variant === 'inline') {
    return (
      <div className="text-center">
        <button
          className="btn btn-primary"
          onClick={openFileDialog}
          disabled={disabled || uploading}
        >
          {uploading ? (
            <>
              <div className="spinner-border spinner-border-sm me-2" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
              Uploading...
            </>
          ) : (
            <>
              <i className="fas fa-upload me-2"></i>
              Upload Files
            </>
          )}
        </button>
        <input
          ref={fileInputRef}
          type="file"
          multiple
          style={{ display: 'none' }}
          onChange={handleFileSelect}
          disabled={disabled || uploading}
        />
      </div>
    );
  }

  return (
    <div
      className={`file-upload-area ${dragOver ? 'drag-over' : ''} ${disabled || uploading ? 'disabled' : ''}`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={openFileDialog}
    >
      <input
        ref={fileInputRef}
        type="file"
        multiple
        style={{ display: 'none' }}
        onChange={handleFileSelect}
        disabled={disabled || uploading}
      />
      
      <div className="upload-content text-center">
        {uploading ? (
          <>
            <div className="spinner-border text-primary mb-3" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <h5>Uploading files...</h5>
            <p className="text-muted">Please wait while your files are being uploaded.</p>
          </>
        ) : (
          <>
            <i className="fas fa-cloud-upload-alt fa-4x text-primary mb-3"></i>
            <h5>Drag & drop files here</h5>
            <p className="text-muted">or click to browse</p>
            <div className="mt-3">
              <span className="badge bg-light text-dark me-2">
                <i className="fas fa-file-image"></i> Images
              </span>
              <span className="badge bg-light text-dark me-2">
                <i className="fas fa-file-video"></i> Videos
              </span>
              <span className="badge bg-light text-dark me-2">
                <i className="fas fa-file-alt"></i> Documents
              </span>
              <span className="badge bg-light text-dark">
                <i className="fas fa-file-archive"></i> Archives
              </span>
            </div>
            <small className="text-muted d-block mt-2">
              Maximum file size: 100MB
            </small>
          </>
        )}
      </div>

      <style jsx>{`
        .file-upload-area {
          border: 2px dashed #dee2e6;
          border-radius: 8px;
          padding: 40px 20px;
          background-color: #f8f9fa;
          cursor: pointer;
          transition: all 0.3s ease;
          min-height: 200px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        
        .file-upload-area:hover:not(.disabled) {
          border-color: #007bff;
          background-color: #e3f2fd;
        }
        
        .file-upload-area.drag-over {
          border-color: #007bff;
          background-color: #e3f2fd;
          transform: scale(1.02);
        }
        
        .file-upload-area.disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }
        
        .upload-content {
          pointer-events: none;
        }
        
        .upload-content h5 {
          color: #495057;
          margin-bottom: 10px;
        }
        
        .upload-content p {
          color: #6c757d;
          margin-bottom: 0;
        }
      `}</style>
    </div>
  );
};

export default FileUpload;