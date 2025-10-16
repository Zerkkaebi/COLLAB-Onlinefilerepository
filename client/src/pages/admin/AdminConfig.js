import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';

const AdminConfig = () => {
  const [configs, setConfigs] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadConfigs();
  }, []);

  const loadConfigs = async () => {
    try {
      const response = await fetch('/api/admin/config', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      const data = await response.json();
      setConfigs(data.configs || {});
    } catch (error) {
      console.error('Failed to load configs:', error);
      toast.error('Failed to load configuration');
    } finally {
      setLoading(false);
    }
  };

  const handleConfigChange = (key, value) => {
    setConfigs(prev => ({
      ...prev,
      [key]: {
        ...prev[key],
        value: value
      }
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const response = await fetch('/api/admin/config', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ configs })
      });

      const result = await response.json();
      if (response.ok) {
        toast.success('Configuration updated successfully');
      } else {
        toast.error(result.message || 'Failed to update configuration');
      }
    } catch (error) {
      console.error('Failed to save configs:', error);
      toast.error('Failed to save configuration');
    } finally {
      setSaving(false);
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const renderConfigField = (key, config) => {
    const { value, description } = config;

    switch (key) {
      case 'max_file_size':
      case 'default_storage_limit':
        return (
          <div className="form-group">
            <label className="form-label">
              {key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
            </label>
            <div className="input-group">
              <input
                type="number"
                className="form-control"
                value={value}
                onChange={(e) => handleConfigChange(key, parseInt(e.target.value))}
              />
              <span className="input-group-text">bytes</span>
            </div>
            <small className="text-muted">{formatFileSize(value)}</small>
            <div className="form-text">{description}</div>
          </div>
        );

      case 'allowed_file_types':
        return (
          <div className="form-group">
            <label className="form-label">
              {key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
            </label>
            <textarea
              className="form-control"
              rows="4"
              value={Array.isArray(value) ? value.join(', ') : value}
              onChange={(e) => handleConfigChange(key, e.target.value.split(',').map(t => t.trim()))}
            />
            <div className="form-text">{description}</div>
          </div>
        );

      case 'deadline_warning_days':
      case 'session_timeout':
      case 'max_versions_per_file':
        return (
          <div className="form-group">
            <label className="form-label">
              {key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
            </label>
            <input
              type="number"
              className="form-control"
              value={value}
              onChange={(e) => handleConfigChange(key, parseInt(e.target.value))}
            />
            <div className="form-text">{description}</div>
          </div>
        );

      case 'enable_email_notifications':
      case 'enable_file_versioning':
        return (
          <div className="form-group">
            <div className="form-check">
              <input
                className="form-check-input"
                type="checkbox"
                id={key}
                checked={value}
                onChange={(e) => handleConfigChange(key, e.target.checked)}
              />
              <label className="form-check-label" htmlFor={key}>
                {key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
              </label>
            </div>
            <div className="form-text">{description}</div>
          </div>
        );

      case 'app_name':
      case 'app_logo':
        return (
          <div className="form-group">
            <label className="form-label">
              {key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
            </label>
            <input
              type="text"
              className="form-control"
              value={value}
              onChange={(e) => handleConfigChange(key, e.target.value)}
            />
            <div className="form-text">{description}</div>
          </div>
        );

      default:
        return (
          <div className="form-group">
            <label className="form-label">
              {key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
            </label>
            <input
              type="text"
              className="form-control"
              value={value}
              onChange={(e) => handleConfigChange(key, e.target.value)}
            />
            <div className="form-text">{description}</div>
          </div>
        );
    }
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
        <p>Loading configuration...</p>
      </div>
    );
  }

  const configCategories = {
    storage: Object.entries(configs).filter(([key, config]) => config.category === 'storage'),
    security: Object.entries(configs).filter(([key, config]) => config.category === 'security'),
    email: Object.entries(configs).filter(([key, config]) => config.category === 'email'),
    system: Object.entries(configs).filter(([key, config]) => config.category === 'system'),
    ui: Object.entries(configs).filter(([key, config]) => config.category === 'ui')
  };

  return (
    <div className="container">
      <div className="row">
        <div className="col-12">
          <h1 className="mb-4">System Configuration</h1>
          <p className="text-muted">Configure system-wide settings and preferences.</p>
        </div>
      </div>

      {Object.entries(configCategories).map(([category, configs]) => {
        if (configs.length === 0) return null;

        return (
          <div key={category} className="row mb-4">
            <div className="col-12">
              <div className="card">
                <div className="card-header">
                  <h5 className="card-title mb-0 text-capitalize">{category} Settings</h5>
                </div>
                <div className="card-body">
                  <div className="row">
                    {configs.map(([key, config]) => (
                      <div key={key} className="col-md-6 mb-3">
                        {renderConfigField(key, config)}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })}

      <div className="row">
        <div className="col-12">
          <div className="card">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="mb-1">Save Configuration</h6>
                  <p className="text-muted mb-0">Save all configuration changes to the system.</p>
                </div>
                <button
                  className="btn btn-primary"
                  onClick={handleSave}
                  disabled={saving}
                >
                  {saving ? (
                    <>
                      <div className="spinner-border spinner-border-sm me-2" role="status">
                        <span className="visually-hidden">Loading...</span>
                      </div>
                      Saving...
                    </>
                  ) : (
                    <>
                      <i className="fas fa-save me-2"></i>
                      Save Configuration
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="row mt-4">
        <div className="col-12">
          <div className="alert alert-warning">
            <i className="fas fa-exclamation-triangle me-2"></i>
            <strong>Warning:</strong> Changes to system configuration may affect all users. 
            Please review changes carefully before saving.
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminConfig;