import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Calendar from '../components/Calendar';
import SearchBar from '../components/SearchBar';
import FileStats from '../components/FileStats';

const Dashboard = () => {
  const [profileData, setProfileData] = useState(null);
  const [recentFiles, setRecentFiles] = useState([]);
  const [sharedFiles, setSharedFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(new Date());

  const { user } = useAuth();

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        // Load profile data
        const profileResponse = await fetch('/api/users/profile', {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        });
        const profileData = await profileResponse.json();
        setProfileData(profileData);

        // Load recent files
        const filesResponse = await fetch('/api/files?limit=5&sortBy=createdAt&sortOrder=desc', {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        });
        const filesData = await filesResponse.json();
        setRecentFiles(filesData.files || []);

        // Load shared files
        const sharedResponse = await fetch('/api/users/shared-files?limit=5', {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        });
        const sharedData = await sharedResponse.json();
        setSharedFiles(sharedData.files || []);

      } catch (error) {
        console.error('Failed to load dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      loadDashboardData();
    }
  }, [user]);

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

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
        <p>Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="row">
        <div className="col-12">
          <h1 className="mb-4">Welcome back, {user.name}!</h1>
        </div>
      </div>

      <div className="row">
        {/* Quick Search */}
        <div className="col-12 mb-4">
          <SearchBar />
        </div>

        {/* Statistics Cards */}
        <div className="col-12 mb-4">
          <FileStats profileData={profileData} />
        </div>

        {/* Main Content */}
        <div className="col-lg-8">
          {/* Recent Files */}
          <div className="card">
            <div className="card-header d-flex justify-content-between align-items-center">
              <h5 className="card-title mb-0">Recent Files</h5>
              <Link to="/files" className="btn btn-sm btn-outline-primary">
                View All
              </Link>
            </div>
            <div className="card-body">
              {recentFiles.length === 0 ? (
                <div className="text-center text-muted py-4">
                  <i className="fas fa-folder-open fa-3x mb-3"></i>
                  <p>No files uploaded yet</p>
                  <Link to="/files" className="btn btn-primary">
                    Upload Your First File
                  </Link>
                </div>
              ) : (
                <div className="table-responsive">
                  <table className="table table-hover">
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Size</th>
                        <th>Category</th>
                        <th>Uploaded</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentFiles.map(file => (
                        <tr key={file.id}>
                          <td>
                            <i className={`${getFileIcon(file.mimeType, file.category)} me-2`}></i>
                            {file.originalName}
                            {file.isStarred && (
                              <i className="fas fa-star text-warning ms-2"></i>
                            )}
                          </td>
                          <td>{formatFileSize(file.size)}</td>
                          <td>
                            <span className="badge bg-secondary">
                              {file.category}
                            </span>
                          </td>
                          <td>
                            {new Date(file.createdAt).toLocaleDateString()}
                          </td>
                          <td>
                            <Link
                              to={`/files/${file.id}`}
                              className="btn btn-sm btn-outline-primary"
                            >
                              View
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          {/* Shared Files */}
          {sharedFiles.length > 0 && (
            <div className="card mt-4">
              <div className="card-header d-flex justify-content-between align-items-center">
                <h5 className="card-title mb-0">Shared with You</h5>
                <Link to="/shared" className="btn btn-sm btn-outline-primary">
                  View All
                </Link>
              </div>
              <div className="card-body">
                <div className="table-responsive">
                  <table className="table table-hover">
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Shared by</th>
                        <th>Permission</th>
                        <th>Shared</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sharedFiles.map(file => (
                        <tr key={file.id}>
                          <td>
                            <i className={`${getFileIcon(file.mimeType, file.category)} me-2`}></i>
                            {file.originalName}
                          </td>
                          <td>{file.uploadedBy.name}</td>
                          <td>
                            <span className={`badge ${
                              file.permission === 'admin' ? 'bg-danger' :
                              file.permission === 'write' ? 'bg-warning' : 'bg-info'
                            }`}>
                              {file.permission}
                            </span>
                          </td>
                          <td>
                            {new Date(file.createdAt).toLocaleDateString()}
                          </td>
                          <td>
                            <Link
                              to={`/files/${file.id}`}
                              className="btn btn-sm btn-outline-primary"
                            >
                              View
                            </Link>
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

        {/* Sidebar */}
        <div className="col-lg-4">
          {/* Calendar */}
          <div className="card">
            <div className="card-header">
              <h5 className="card-title mb-0">Calendar</h5>
            </div>
            <div className="card-body">
              <Calendar
                selectedDate={selectedDate}
                onDateChange={setSelectedDate}
              />
            </div>
          </div>

          {/* Storage Usage */}
          {profileData && (
            <div className="card mt-4">
              <div className="card-header">
                <h5 className="card-title mb-0">Storage Usage</h5>
              </div>
              <div className="card-body">
                <div className="mb-3">
                  <div className="d-flex justify-content-between">
                    <span>Used</span>
                    <span>
                      {formatFileSize(profileData.statistics.totalSize)} / {formatFileSize(user.storageLimit)}
                    </span>
                  </div>
                  <div className="progress mt-2">
                    <div
                      className="progress-bar"
                      style={{
                        width: `${profileData.statistics.storagePercentage}%`
                      }}
                    ></div>
                  </div>
                  <small className="text-muted">
                    {profileData.statistics.storagePercentage}% used
                  </small>
                </div>

                <div className="row text-center">
                  <div className="col-4">
                    <div className="border-end">
                      <h6 className="text-primary">{profileData.statistics.totalFiles}</h6>
                      <small className="text-muted">Files</small>
                    </div>
                  </div>
                  <div className="col-4">
                    <div className="border-end">
                      <h6 className="text-success">{profileData.statistics.totalDownloads}</h6>
                      <small className="text-muted">Downloads</small>
                    </div>
                  </div>
                  <div className="col-4">
                    <h6 className="text-info">
                      {profileData.filesByCategory.length}
                    </h6>
                    <small className="text-muted">Categories</small>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Quick Actions */}
          <div className="card mt-4">
            <div className="card-header">
              <h5 className="card-title mb-0">Quick Actions</h5>
            </div>
            <div className="card-body">
              <div className="d-grid gap-2">
                <Link to="/files" className="btn btn-primary">
                  <i className="fas fa-upload"></i> Upload Files
                </Link>
                <Link to="/files" className="btn btn-outline-secondary">
                  <i className="fas fa-search"></i> Browse Files
                </Link>
                <Link to="/shared" className="btn btn-outline-info">
                  <i className="fas fa-share"></i> Shared Files
                </Link>
                {user.role === 'admin' && (
                  <Link to="/admin" className="btn btn-outline-warning">
                    <i className="fas fa-cog"></i> Admin Panel
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;