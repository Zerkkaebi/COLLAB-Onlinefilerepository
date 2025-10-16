import React, { useState } from 'react';
import { toast } from 'react-toastify';

const FileGrid = ({
  files,
  viewMode,
  selectedFiles,
  onSelectionChange,
  onFileUpdate,
  onFileDelete,
  onFileDownload
}) => {
  const [editingFile, setEditingFile] = useState(null);
  const [editData, setEditData] = useState({});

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

  const handleSelectFile = (fileId) => {
    const isSelected = selectedFiles.includes(fileId);
    if (isSelected) {
      onSelectionChange(selectedFiles.filter(id => id !== fileId));
    } else {
      onSelectionChange([...selectedFiles, fileId]);
    }
  };

  const handleSelectAll = () => {
    if (selectedFiles.length === files.length) {
      onSelectionChange([]);
    } else {
      onSelectionChange(files.map(file => file.id));
    }
  };

  const handleStarToggle = async (file) => {
    await onFileUpdate(file.id, { isStarred: !file.isStarred });
  };

  const handleEditStart = (file) => {
    setEditingFile(file.id);
    setEditData({
      description: file.description || '',
      tags: (file.tags || []).join(', '),
      category: file.category,
      deadline: file.deadline ? new Date(file.deadline).toISOString().split('T')[0] : ''
    });
  };

  const handleEditSave = async () => {
    try {
      const updates = {
        ...editData,
        tags: editData.tags.split(',').map(tag => tag.trim()).filter(tag => tag)
      };
      
      await onFileUpdate(editingFile, updates);
      setEditingFile(null);
      setEditData({});
    } catch (error) {
      toast.error('Failed to update file');
    }
  };

  const handleEditCancel = () => {
    setEditingFile(null);
    setEditData({});
  };

  if (viewMode === 'list') {
    return (
      <div className="card">
        <div className="card-body p-0">
          <div className="table-responsive">
            <table className="table table-hover mb-0">
              <thead className="table-light">
                <tr>
                  <th>
                    <input
                      type="checkbox"
                      checked={selectedFiles.length === files.length && files.length > 0}
                      onChange={handleSelectAll}
                    />
                  </th>
                  <th>Name</th>
                  <th>Size</th>
                  <th>Category</th>
                  <th>Uploaded</th>
                  <th>Downloads</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {files.map(file => (
                  <tr key={file.id}>
                    <td>
                      <input
                        type="checkbox"
                        checked={selectedFiles.includes(file.id)}
                        onChange={() => handleSelectFile(file.id)}
                      />
                    </td>
                    <td>
                      <div className="d-flex align-items-center">
                        <i className={`${getFileIcon(file.mimeType, file.category)} me-2`}></i>
                        <div>
                          <div className="fw-bold">
                            {file.originalName}
                            {file.isStarred && (
                              <i className="fas fa-star text-warning ms-2"></i>
                            )}
                          </div>
                          {file.description && (
                            <small className="text-muted">{file.description}</small>
                          )}
                        </div>
                      </div>
                    </td>
                    <td>{formatFileSize(file.size)}</td>
                    <td>
                      <span className="badge bg-secondary">{file.category}</span>
                    </td>
                    <td>{formatDate(file.createdAt)}</td>
                    <td>{file.downloadCount}</td>
                    <td>
                      <div className="btn-group btn-group-sm">
                        <button
                          className="btn btn-outline-primary"
                          onClick={() => onFileDownload(file)}
                          title="Download"
                        >
                          <i className="fas fa-download"></i>
                        </button>
                        <button
                          className={`btn ${file.isStarred ? 'btn-warning' : 'btn-outline-warning'}`}
                          onClick={() => handleStarToggle(file)}
                          title={file.isStarred ? 'Remove from favorites' : 'Add to favorites'}
                        >
                          <i className="fas fa-star"></i>
                        </button>
                        <button
                          className="btn btn-outline-secondary"
                          onClick={() => handleEditStart(file)}
                          title="Edit"
                        >
                          <i className="fas fa-edit"></i>
                        </button>
                        <button
                          className="btn btn-outline-danger"
                          onClick={() => onFileDelete(file.id)}
                          title="Delete"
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
    );
  }

  // Grid view
  return (
    <div className="file-grid">
      {files.map(file => (
        <div
          key={file.id}
          className={`file-card ${selectedFiles.includes(file.id) ? 'selected' : ''}`}
        >
          <div className="file-card-header">
            <input
              type="checkbox"
              checked={selectedFiles.includes(file.id)}
              onChange={() => handleSelectFile(file.id)}
              className="file-checkbox"
            />
            {file.isStarred && (
              <i className="fas fa-star text-warning file-star"></i>
            )}
          </div>
          
          <div className="file-icon-container" onClick={() => onFileDownload(file)}>
            <i className={`${getFileIcon(file.mimeType, file.category)} file-icon`}></i>
          </div>
          
          <div className="file-info">
            <h6 className="file-name" title={file.originalName}>
              {file.originalName}
            </h6>
            <p className="file-size">{formatFileSize(file.size)}</p>
            <p className="file-date">{formatDate(file.createdAt)}</p>
            <span className="badge bg-secondary file-category">{file.category}</span>
          </div>
          
          <div className="file-actions">
            <div className="btn-group btn-group-sm w-100">
              <button
                className="btn btn-outline-primary"
                onClick={() => onFileDownload(file)}
                title="Download"
              >
                <i className="fas fa-download"></i>
              </button>
              <button
                className={`btn ${file.isStarred ? 'btn-warning' : 'btn-outline-warning'}`}
                onClick={() => handleStarToggle(file)}
                title={file.isStarred ? 'Remove from favorites' : 'Add to favorites'}
              >
                <i className="fas fa-star"></i>
              </button>
              <button
                className="btn btn-outline-secondary"
                onClick={() => handleEditStart(file)}
                title="Edit"
              >
                <i className="fas fa-edit"></i>
              </button>
              <button
                className="btn btn-outline-danger"
                onClick={() => onFileDelete(file.id)}
                title="Delete"
              >
                <i className="fas fa-trash"></i>
              </button>
            </div>
          </div>
        </div>
      ))}

      {/* Edit Modal */}
      {editingFile && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Edit File</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={handleEditCancel}
                ></button>
              </div>
              <div className="modal-body">
                <div className="mb-3">
                  <label className="form-label">Description</label>
                  <textarea
                    className="form-control"
                    value={editData.description}
                    onChange={(e) => setEditData({ ...editData, description: e.target.value })}
                    rows="3"
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label">Tags (comma-separated)</label>
                  <input
                    type="text"
                    className="form-control"
                    value={editData.tags}
                    onChange={(e) => setEditData({ ...editData, tags: e.target.value })}
                    placeholder="tag1, tag2, tag3"
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label">Category</label>
                  <select
                    className="form-control"
                    value={editData.category}
                    onChange={(e) => setEditData({ ...editData, category: e.target.value })}
                  >
                    <option value="document">Document</option>
                    <option value="image">Image</option>
                    <option value="video">Video</option>
                    <option value="audio">Audio</option>
                    <option value="archive">Archive</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div className="mb-3">
                  <label className="form-label">Deadline</label>
                  <input
                    type="date"
                    className="form-control"
                    value={editData.deadline}
                    onChange={(e) => setEditData({ ...editData, deadline: e.target.value })}
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={handleEditCancel}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handleEditSave}
                >
                  Save Changes
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        .file-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
          gap: 20px;
          margin-top: 20px;
        }
        
        .file-card {
          background: white;
          border-radius: 8px;
          padding: 15px;
          box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1);
          transition: all 0.2s ease;
          border: 2px solid transparent;
          position: relative;
        }
        
        .file-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 15px rgba(0, 0, 0, 0.15);
        }
        
        .file-card.selected {
          border-color: #007bff;
          background-color: #f8f9fa;
        }
        
        .file-card-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 10px;
        }
        
        .file-checkbox {
          margin: 0;
        }
        
        .file-star {
          position: absolute;
          top: 10px;
          right: 10px;
        }
        
        .file-icon-container {
          text-align: center;
          margin-bottom: 15px;
          cursor: pointer;
        }
        
        .file-icon {
          font-size: 3rem;
        }
        
        .file-info {
          text-align: center;
          margin-bottom: 15px;
        }
        
        .file-name {
          font-weight: 500;
          margin-bottom: 5px;
          word-break: break-word;
          font-size: 14px;
          line-height: 1.3;
          height: 2.6em;
          overflow: hidden;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
        }
        
        .file-size {
          color: #666;
          font-size: 12px;
          margin-bottom: 5px;
        }
        
        .file-date {
          color: #999;
          font-size: 11px;
          margin-bottom: 10px;
        }
        
        .file-category {
          font-size: 10px;
        }
        
        .file-actions {
          margin-top: auto;
        }
        
        @media (max-width: 768px) {
          .file-grid {
            grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
            gap: 15px;
          }
          
          .file-icon {
            font-size: 2.5rem;
          }
          
          .file-name {
            font-size: 13px;
          }
        }
      `}</style>
    </div>
  );
};

export default FileGrid;