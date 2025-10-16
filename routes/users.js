const express = require('express');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const File = require('../models/File');
const { auth } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/users/profile
// @desc    Get user profile with statistics
// @access  Private
router.get('/profile', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    
    // Get user's file statistics
    const fileStats = await File.aggregate([
      { $match: { uploadedBy: req.user.id } },
      {
        $group: {
          _id: null,
          totalFiles: { $sum: 1 },
          totalSize: { $sum: '$size' },
          totalDownloads: { $sum: '$downloadCount' }
        }
      }
    ]);

    // Get files by category
    const filesByCategory = await File.aggregate([
      { $match: { uploadedBy: req.user.id } },
      { $group: { _id: '$category', count: { $sum: 1 } } }
    ]);

    // Get recent files
    const recentFiles = await File.find({ uploadedBy: req.user.id })
      .sort({ createdAt: -1 })
      .limit(5)
      .select('originalName size category createdAt');

    // Get shared files (files shared with this user)
    const sharedFiles = await File.find({
      'sharedWith.user': req.user.id
    })
    .populate('uploadedBy', 'name email')
    .select('originalName size category uploadedBy createdAt')
    .sort({ createdAt: -1 })
    .limit(5);

    res.json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
        storageUsed: user.storageUsed,
        storageLimit: user.storageLimit,
        preferences: user.preferences,
        lastLogin: user.lastLogin,
        createdAt: user.createdAt
      },
      statistics: {
        totalFiles: fileStats[0]?.totalFiles || 0,
        totalSize: fileStats[0]?.totalSize || 0,
        totalDownloads: fileStats[0]?.totalDownloads || 0,
        storagePercentage: user.storageLimit > 0 ? 
          Math.round((user.storageUsed / user.storageLimit) * 100) : 0
      },
      filesByCategory,
      recentFiles,
      sharedFiles
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      message: 'Server error'
    });
  }
});

// @route   PUT /api/users/preferences
// @desc    Update user preferences
// @access  Private
router.put('/preferences', [
  auth,
  body('theme').optional().isIn(['light', 'dark']),
  body('notifications.email').optional().isBoolean(),
  body('notifications.push').optional().isBoolean(),
  body('defaultView').optional().isIn(['grid', 'list'])
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { theme, notifications, defaultView } = req.body;
    const updateData = {};

    if (theme) updateData['preferences.theme'] = theme;
    if (defaultView) updateData['preferences.defaultView'] = defaultView;
    if (notifications) {
      if (notifications.email !== undefined) {
        updateData['preferences.notifications.email'] = notifications.email;
      }
      if (notifications.push !== undefined) {
        updateData['preferences.notifications.push'] = notifications.push;
      }
    }

    const user = await User.findByIdAndUpdate(
      req.user.id,
      updateData,
      { new: true, runValidators: true }
    ).select('-password');

    res.json({
      message: 'Preferences updated successfully',
      preferences: user.preferences
    });
  } catch (error) {
    console.error('Update preferences error:', error);
    res.status(500).json({
      message: 'Server error during preferences update'
    });
  }
});

// @route   GET /api/users/storage
// @desc    Get user storage information
// @access  Private
router.get('/storage', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('storageUsed storageLimit');
    
    // Get storage breakdown by file type
    const storageBreakdown = await File.aggregate([
      { $match: { uploadedBy: req.user.id } },
      {
        $group: {
          _id: '$category',
          totalSize: { $sum: '$size' },
          fileCount: { $sum: 1 }
        }
      },
      { $sort: { totalSize: -1 } }
    ]);

    res.json({
      storageUsed: user.storageUsed,
      storageLimit: user.storageLimit,
      storagePercentage: user.storageLimit > 0 ? 
        Math.round((user.storageUsed / user.storageLimit) * 100) : 0,
      storageBreakdown
    });
  } catch (error) {
    console.error('Get storage error:', error);
    res.status(500).json({
      message: 'Server error'
    });
  }
});

// @route   GET /api/users/shared-files
// @desc    Get files shared with user
// @access  Private
router.get('/shared-files', auth, async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      category,
      search,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    const query = {
      'sharedWith.user': req.user.id
    };

    // Apply filters
    if (category) query.category = category;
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
        uploadedBy: file.uploadedBy,
        permission: file.sharedWith.find(s => s.user.toString() === req.user.id.toString())?.permission
      })),
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / limit),
        total
      }
    });
  } catch (error) {
    console.error('Get shared files error:', error);
    res.status(500).json({
      message: 'Server error'
    });
  }
});

// @route   GET /api/users/search
// @desc    Search for users (for sharing files)
// @access  Private
router.get('/search', auth, async (req, res) => {
  try {
    const { q, limit = 10 } = req.query;

    if (!q || q.trim().length < 2) {
      return res.status(400).json({
        message: 'Search query must be at least 2 characters'
      });
    }

    const users = await User.find({
      _id: { $ne: req.user.id }, // Exclude current user
      isActive: true,
      $or: [
        { name: { $regex: q, $options: 'i' } },
        { email: { $regex: q, $options: 'i' } }
      ]
    })
    .select('name email avatar')
    .limit(parseInt(limit));

    res.json({
      users: users.map(user => ({
        id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar
      }))
    });
  } catch (error) {
    console.error('Search users error:', error);
    res.status(500).json({
      message: 'Server error'
    });
  }
});

module.exports = router;