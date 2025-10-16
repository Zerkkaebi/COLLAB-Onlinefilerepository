const express = require('express');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const File = require('../models/File');
const Notification = require('../models/Notification');
const SystemConfig = require('../models/SystemConfig');
const { adminAuth } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/admin/dashboard
// @desc    Get admin dashboard statistics
// @access  Admin
router.get('/dashboard', adminAuth, async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const activeUsers = await User.countDocuments({ isActive: true });
    const totalFiles = await File.countDocuments();
    const totalStorageUsed = await User.aggregate([
      { $group: { _id: null, total: { $sum: '$storageUsed' } } }
    ]);

    // Get recent users
    const recentUsers = await User.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .select('name email role createdAt lastLogin');

    // Get recent files
    const recentFiles = await File.find()
      .sort({ createdAt: -1 })
      .limit(10)
      .populate('uploadedBy', 'name email')
      .select('originalName size category createdAt uploadedBy');

    // Get files by category
    const filesByCategory = await File.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } }
    ]);

    // Get storage usage by user
    const storageByUser = await User.aggregate([
      { $match: { isActive: true } },
      { $project: { name: 1, email: 1, storageUsed: 1, storageLimit: 1 } },
      { $sort: { storageUsed: -1 } },
      { $limit: 10 }
    ]);

    // Get deadline notifications
    const upcomingDeadlines = await File.find({
      deadline: { $gte: new Date(), $lte: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) }
    })
    .populate('uploadedBy', 'name email')
    .select('originalName deadline uploadedBy')
    .sort({ deadline: 1 });

    res.json({
      statistics: {
        totalUsers,
        activeUsers,
        totalFiles,
        totalStorageUsed: totalStorageUsed[0]?.total || 0
      },
      recentUsers,
      recentFiles,
      filesByCategory,
      storageByUser,
      upcomingDeadlines
    });
  } catch (error) {
    console.error('Admin dashboard error:', error);
    res.status(500).json({
      message: 'Server error'
    });
  }
});

// @route   GET /api/admin/users
// @desc    Get all users with pagination and filtering
// @access  Admin
router.get('/users', adminAuth, async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      search,
      role,
      isActive,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    const query = {};

    // Apply filters
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }
    if (role) query.role = role;
    if (isActive !== undefined) query.isActive = isActive === 'true';

    // Sort configuration
    const sort = {};
    sort[sortBy] = sortOrder === 'asc' ? 1 : -1;

    const users = await User.find(query)
      .select('-password')
      .sort(sort)
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await User.countDocuments(query);

    res.json({
      users: users.map(user => ({
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isActive: user.isActive,
        storageUsed: user.storageUsed,
        storageLimit: user.storageLimit,
        lastLogin: user.lastLogin,
        createdAt: user.createdAt
      })),
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / limit),
        total
      }
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({
      message: 'Server error'
    });
  }
});

// @route   PUT /api/admin/users/:id
// @desc    Update user details
// @access  Admin
router.put('/users/:id', [
  adminAuth,
  body('name').optional().trim().isLength({ min: 2 }),
  body('email').optional().isEmail().normalizeEmail(),
  body('role').optional().isIn(['user', 'admin']),
  body('isActive').optional().isBoolean(),
  body('storageLimit').optional().isInt({ min: 0 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { name, email, role, isActive, storageLimit } = req.body;
    const updateData = {};

    if (name) updateData.name = name;
    if (email) {
      // Check if email is already taken by another user
      const existingUser = await User.findOne({ email, _id: { $ne: req.params.id } });
      if (existingUser) {
        return res.status(400).json({
          message: 'Email is already taken'
        });
      }
      updateData.email = email;
    }
    if (role) updateData.role = role;
    if (isActive !== undefined) updateData.isActive = isActive;
    if (storageLimit) updateData.storageLimit = storageLimit;

    const user = await User.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      });
    }

    res.json({
      message: 'User updated successfully',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isActive: user.isActive,
        storageUsed: user.storageUsed,
        storageLimit: user.storageLimit,
        lastLogin: user.lastLogin,
        createdAt: user.createdAt
      }
    });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({
      message: 'Server error during user update'
    });
  }
});

// @route   DELETE /api/admin/users/:id
// @desc    Delete a user
// @access  Admin
router.delete('/users/:id', adminAuth, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      });
    }

    // Prevent admin from deleting themselves
    if (user._id.toString() === req.user.id) {
      return res.status(400).json({
        message: 'Cannot delete your own account'
      });
    }

    // Delete user's files
    const userFiles = await File.find({ uploadedBy: req.params.id });
    for (const file of userFiles) {
      if (require('fs').existsSync(file.path)) {
        require('fs').unlinkSync(file.path);
      }
    }
    await File.deleteMany({ uploadedBy: req.params.id });

    // Delete user's notifications
    await Notification.deleteMany({ recipient: req.params.id });

    // Delete user
    await User.findByIdAndDelete(req.params.id);

    res.json({
      message: 'User deleted successfully'
    });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({
      message: 'Server error during user deletion'
    });
  }
});

// @route   GET /api/admin/files
// @desc    Get all files with admin view
// @access  Admin
router.get('/files', adminAuth, async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      category,
      search,
      uploadedBy,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    const query = {};

    // Apply filters
    if (category) query.category = category;
    if (uploadedBy) query.uploadedBy = uploadedBy;
    if (search) {
      query.$text = { $search: search };
    }

    // Sort configuration
    const sort = {};
    sort[sortBy] = sortOrder === 'asc' ? 1 : -1;

    const files = await File.find(query)
      .sort(sort)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .populate('uploadedBy', 'name email')
      .select('-path');

    const total = await File.countDocuments(query);

    res.json({
      files: files.map(file => ({
        id: file._id,
        filename: file.filename,
        originalName: file.originalName,
        size: file.size,
        formattedSize: file.formattedSize,
        mimeType: file.mimeType,
        category: file.category,
        description: file.description,
        tags: file.tags,
        isPublic: file.isPublic,
        isStarred: file.isStarred,
        deadline: file.deadline,
        createdAt: file.createdAt,
        updatedAt: file.updatedAt,
        downloadCount: file.downloadCount,
        lastAccessed: file.lastAccessed,
        extension: file.extension,
        uploadedBy: file.uploadedBy
      })),
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / limit),
        total
      }
    });
  } catch (error) {
    console.error('Get admin files error:', error);
    res.status(500).json({
      message: 'Server error'
    });
  }
});

// @route   DELETE /api/admin/files/:id
// @desc    Delete any file (admin override)
// @access  Admin
router.delete('/files/:id', adminAuth, async (req, res) => {
  try {
    const file = await File.findById(req.params.id);

    if (!file) {
      return res.status(404).json({
        message: 'File not found'
      });
    }

    // Delete file from disk
    if (require('fs').existsSync(file.path)) {
      require('fs').unlinkSync(file.path);
    }

    // Update user storage
    const user = await User.findById(file.uploadedBy);
    if (user) {
      user.storageUsed -= file.size;
      await user.save();
    }

    // Delete file record
    await File.findByIdAndDelete(req.params.id);

    res.json({
      message: 'File deleted successfully'
    });
  } catch (error) {
    console.error('Admin delete file error:', error);
    res.status(500).json({
      message: 'Server error during file deletion'
    });
  }
});

// @route   GET /api/admin/config
// @desc    Get system configuration
// @access  Admin
router.get('/config', adminAuth, async (req, res) => {
  try {
    const configs = await SystemConfig.find({ isActive: true });
    
    const configObject = {};
    configs.forEach(config => {
      configObject[config.name] = {
        value: config.value,
        description: config.description,
        category: config.category
      };
    });

    res.json({ configs: configObject });
  } catch (error) {
    console.error('Get config error:', error);
    res.status(500).json({
      message: 'Server error'
    });
  }
});

// @route   PUT /api/admin/config
// @desc    Update system configuration
// @access  Admin
router.put('/config', [
  adminAuth,
  body('configs').isObject().withMessage('Configs must be an object')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { configs } = req.body;
    const updatedConfigs = {};

    for (const [name, data] of Object.entries(configs)) {
      const config = await SystemConfig.setConfig(
        name,
        data.value,
        data.description || '',
        req.user.id
      );
      updatedConfigs[name] = {
        value: config.value,
        description: config.description,
        category: config.category
      };
    }

    res.json({
      message: 'Configuration updated successfully',
      configs: updatedConfigs
    });
  } catch (error) {
    console.error('Update config error:', error);
    res.status(500).json({
      message: 'Server error during configuration update'
    });
  }
});

// @route   POST /api/admin/notify
// @desc    Send notification to users
// @access  Admin
router.post('/notify', [
  adminAuth,
  body('recipients').isArray().withMessage('Recipients must be an array'),
  body('title').trim().isLength({ min: 1 }).withMessage('Title is required'),
  body('message').trim().isLength({ min: 1 }).withMessage('Message is required'),
  body('priority').optional().isIn(['low', 'medium', 'high', 'urgent'])
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { recipients, title, message, priority = 'medium' } = req.body;

    // Validate recipients
    const users = await User.find({ _id: { $in: recipients } });
    if (users.length !== recipients.length) {
      return res.status(400).json({
        message: 'Some recipient users not found'
      });
    }

    // Create notifications
    const notifications = [];
    for (const recipient of recipients) {
      const notification = await Notification.createNotification({
        recipient,
        sender: req.user.id,
        type: 'system_announcement',
        title,
        message,
        priority
      });
      notifications.push(notification);
    }

    res.json({
      message: 'Notifications sent successfully',
      count: notifications.length
    });
  } catch (error) {
    console.error('Send notification error:', error);
    res.status(500).json({
      message: 'Server error during notification sending'
    });
  }
});

// @route   GET /api/admin/notifications
// @desc    Get all notifications for admin
// @access  Admin
router.get('/notifications', adminAuth, async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      type,
      priority,
      isRead,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    const query = {};

    // Apply filters
    if (type) query.type = type;
    if (priority) query.priority = priority;
    if (isRead !== undefined) query.isRead = isRead === 'true';

    // Sort configuration
    const sort = {};
    sort[sortBy] = sortOrder === 'asc' ? 1 : -1;

    const notifications = await Notification.find(query)
      .sort(sort)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .populate('recipient', 'name email')
      .populate('sender', 'name email')
      .populate('relatedFile', 'originalName');

    const total = await Notification.countDocuments(query);

    res.json({
      notifications,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / limit),
        total
      }
    });
  } catch (error) {
    console.error('Get admin notifications error:', error);
    res.status(500).json({
      message: 'Server error'
    });
  }
});

module.exports = router;