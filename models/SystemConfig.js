const mongoose = require('mongoose');

const systemConfigSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Configuration name is required'],
    unique: true
  },
  value: {
    type: mongoose.Schema.Types.Mixed,
    required: [true, 'Configuration value is required']
  },
  description: {
    type: String,
    maxlength: [200, 'Description cannot be more than 200 characters']
  },
  category: {
    type: String,
    enum: ['storage', 'security', 'email', 'ui', 'system'],
    default: 'system'
  },
  isActive: {
    type: Boolean,
    default: true
  },
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true
});

// Index for better query performance
systemConfigSchema.index({ name: 1 });
systemConfigSchema.index({ category: 1 });

// Static method to get configuration value
systemConfigSchema.statics.getConfig = async function(name, defaultValue = null) {
  const config = await this.findOne({ name, isActive: true });
  return config ? config.value : defaultValue;
};

// Static method to set configuration value
systemConfigSchema.statics.setConfig = async function(name, value, description = '', updatedBy = null) {
  const config = await this.findOneAndUpdate(
    { name },
    {
      value,
      description,
      updatedBy,
      isActive: true
    },
    { upsert: true, new: true }
  );
  return config;
};

// Static method to get all configurations by category
systemConfigSchema.statics.getConfigsByCategory = async function(category) {
  return await this.find({ category, isActive: true });
};

// Predefined configurations
const defaultConfigs = [
  {
    name: 'max_file_size',
    value: 104857600, // 100MB
    description: 'Maximum file size allowed for upload',
    category: 'storage'
  },
  {
    name: 'default_storage_limit',
    value: 1073741824, // 1GB
    description: 'Default storage limit for new users',
    category: 'storage'
  },
  {
    name: 'allowed_file_types',
    value: [
      'pdf', 'doc', 'docx', 'txt', 'rtf',
      'jpg', 'jpeg', 'png', 'gif', 'bmp',
      'mp4', 'avi', 'mov', 'wmv',
      'mp3', 'wav', 'flac',
      'zip', 'rar', '7z', 'tar', 'gz'
    ],
    description: 'Allowed file types for upload',
    category: 'security'
  },
  {
    name: 'deadline_warning_days',
    value: 3,
    description: 'Days before deadline to send warning notification',
    category: 'email'
  },
  {
    name: 'session_timeout',
    value: 3600, // 1 hour in seconds
    description: 'Session timeout in seconds',
    category: 'security'
  },
  {
    name: 'enable_email_notifications',
    value: true,
    description: 'Enable email notifications',
    category: 'email'
  },
  {
    name: 'enable_file_versioning',
    value: true,
    description: 'Enable automatic file versioning',
    category: 'system'
  },
  {
    name: 'max_versions_per_file',
    value: 10,
    description: 'Maximum number of versions to keep per file',
    category: 'system'
  },
  {
    name: 'app_name',
    value: 'Cloud File Repository',
    description: 'Application name',
    category: 'ui'
  },
  {
    name: 'app_logo',
    value: '',
    description: 'Application logo URL',
    category: 'ui'
  }
];

// Initialize default configurations
systemConfigSchema.statics.initializeDefaults = async function() {
  for (const config of defaultConfigs) {
    await this.setConfig(config.name, config.value, config.description);
  }
};

module.exports = mongoose.model('SystemConfig', systemConfigSchema);