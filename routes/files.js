const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { body, validationResult } = require('express-validator');
const File = require('../models/File');
const User = require('../models/User');
const Notification = require('../models/Notification');
const { auth } = require('../middleware/auth');
const { upload, handleUploadError } = require('../middleware/upload');

const router = express.Router();

// @route   POST /api/files/upload
// @desc    Upload a file
// @access  Private
router.post('/upload', [
  auth,
  upload,
  handleUploadError,
  body('category').optional().isIn(['document', 'image', 'video', 'audio', 'archive', 'other']),
  body('description').optional().isLength({ max: 500 }),
  body('tags').optional().isArray(),
  body('deadline').optional().isISO8601(),
  body('isPublic').optional().isBoolean()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      // Clean up uploaded file if validation fails
      if (req.file) {
        fs.unlinkSync(req.file.path);
      }
      return res.status(400).json({
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    if (!req.file) {
      return res.status(400).json({
        message: 'No file uploaded'
      });
    }

    const { category, description, tags, deadline, isPublic } = req.body;
    const user = await User.findById(req.user.id);

    // Check storage limit
    if (user.storageUsed + req.file.size > user.storageLimit) {
      fs.unlinkSync(req.file.path);
      return res.status(400).json({
        message: 'Storage limit exceeded'
      });
    }

    // Create file record
    const file = new File({
      filename: req.file.filename,
      originalName: req.file.originalname,
      path: req.file.path,
      size: req.file.size,
      mimeType: req.file.mimetype,
      uploadedBy: req.user.id,
      category: category || 'other',
      description,
      tags: tags || [],
      deadline: deadline ? new Date(deadline) : undefined,
      isPublic: isPublic === 'true' || false
    });

    await file.save();

    // Update user storage
    user.storageUsed += req.file.size;
    await user.save();

    // Send notification to admin about new file
    const adminUsers = await User.find({ role: 'admin' });
    for (const admin of adminUsers) {
      await Notification.createNotification({
        recipient: admin._id,
        sender: req.user.id,
        type: 'file_uploaded',
        title: 'New File Uploaded',
        message: `${req.user.name} uploaded "${req.file.originalname}"`,
        relatedFile: file._id,
        priority: 'low'
      });
    }

    res.status(201).json({
      message: 'File uploaded successfully',
      file: {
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
        downloadCount: file.downloadCount
      }
    });
  } catch (error) {
    console.error('File upload error:', error);
    
    // Clean up uploaded file on error
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }

    res.status(500).json({
      message: 'Server error during file upload'
    });
  }
});

// @route   GET /api/files
// @desc    Get user's files with filtering and pagination
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      category,
      search,
      starred,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    const query = { uploadedBy: req.user.id };

    // Apply filters
    if (category) query.category = category;
    if (search) {
      query.$text = { $search: search };
    }
    if (starred !== undefined) {
      query.isStarred = starred === 'true';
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
        extension: file.extension
      })),
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / limit),
        total
      }
    });
  } catch (error) {
    console.error('Get files error:', error);
    res.status(500).json({
      message: 'Server error'
    });
  }
});

// @route   GET /api/files/:id
// @desc    Get file details
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const file = await File.findById(req.params.id)
      .populate('uploadedBy', 'name email')
      .populate('sharedWith.user', 'name email');

    if (!file) {
      return res.status(404).json({
        message: 'File not found'
      });
    }

    // Check if user has access to the file
    if (!file.hasPermission(req.user.id)) {
      return res.status(403).json({
        message: 'Access denied'
      });
    }

    res.json({
      file: {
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
        version: file.version,
        versions: file.versions,
        uploadedBy: file.uploadedBy,
        sharedWith: file.sharedWith
      }
    });
  } catch (error) {
    console.error('Get file error:', error);
    res.status(500).json({
      message: 'Server error'
    });
  }
});

// @route   GET /api/files/:id/download
// @desc    Download a file
// @access  Private
router.get('/:id/download', auth, async (req, res) => {
  try {
    const file = await File.findById(req.params.id);

    if (!file) {
      return res.status(404).json({
        message: 'File not found'
      });
    }

    // Check if user has access to the file
    if (!file.hasPermission(req.user.id)) {
      return res.status(403).json({
        message: 'Access denied'
      });
    }

    // Check if file exists on disk
    if (!fs.existsSync(file.path)) {
      return res.status(404).json({
        message: 'File not found on disk'
      });
    }

    // Increment download count
    await file.incrementDownload();

    // Set appropriate headers
    res.setHeader('Content-Disposition', `attachment; filename="${file.originalName}"`);
    res.setHeader('Content-Type', file.mimeType);
    res.setHeader('Content-Length', file.size);

    // Stream the file
    const fileStream = fs.createReadStream(file.path);
    fileStream.pipe(res);
  } catch (error) {
    console.error('Download error:', error);
    res.status(500).json({
      message: 'Server error during download'
    });
  }
});

// @route   PUT /api/files/:id
// @desc    Update file details
// @access  Private
router.put('/:id', [
  auth,
  body('category').optional().isIn(['document', 'image', 'video', 'audio', 'archive', 'other']),
  body('description').optional().isLength({ max: 500 }),
  body('tags').optional().isArray(),
  body('deadline').optional().isISO8601(),
  body('isPublic').optional().isBoolean(),
  body('isStarred').optional().isBoolean()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const file = await File.findById(req.params.id);

    if (!file) {
      return res.status(404).json({
        message: 'File not found'
      });
    }

    // Check if user has write permission
    if (!file.hasPermission(req.user.id, 'write')) {
      return res.status(403).json({
        message: 'Access denied'
      });
    }

    const { category, description, tags, deadline, isPublic, isStarred } = req.body;
    const updateData = {};

    if (category !== undefined) updateData.category = category;
    if (description !== undefined) updateData.description = description;
    if (tags !== undefined) updateData.tags = tags;
    if (deadline !== undefined) updateData.deadline = deadline ? new Date(deadline) : null;
    if (isPublic !== undefined) updateData.isPublic = isPublic;
    if (isStarred !== undefined) updateData.isStarred = isStarred;

    const updatedFile = await File.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    ).populate('uploadedBy', 'name email');

    res.json({
      message: 'File updated successfully',
      file: {
        id: updatedFile._id,
        filename: updatedFile.filename,
        originalName: updatedFile.originalName,
        size: updatedFile.size,
        formattedSize: updatedFile.formattedSize,
        mimeType: updatedFile.mimeType,
        category: updatedFile.category,
        description: updatedFile.description,
        tags: updatedFile.tags,
        isPublic: updatedFile.isPublic,
        isStarred: updatedFile.isStarred,
        deadline: updatedFile.deadline,
        createdAt: updatedFile.createdAt,
        updatedAt: updatedFile.updatedAt,
        downloadCount: updatedFile.downloadCount
      }
    });
  } catch (error) {
    console.error('Update file error:', error);
    res.status(500).json({
      message: 'Server error during file update'
    });
  }
});

// @route   DELETE /api/files/:id
// @desc    Delete a file
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const file = await File.findById(req.params.id);

    if (!file) {
      return res.status(404).json({
        message: 'File not found'
      });
    }

    // Check if user has admin permission (owner or admin)
    if (!file.hasPermission(req.user.id, 'admin')) {
      return res.status(403).json({
        message: 'Access denied'
      });
    }

    // Delete file from disk
    if (fs.existsSync(file.path)) {
      fs.unlinkSync(file.path);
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
    console.error('Delete file error:', error);
    res.status(500).json({
      message: 'Server error during file deletion'
    });
  }
});

// @route   POST /api/files/:id/share
// @desc    Share file with other users
// @access  Private
router.post('/:id/share', [
  auth,
  body('userId').isMongoId().withMessage('Valid user ID is required'),
  body('permission').isIn(['read', 'write', 'admin']).withMessage('Valid permission is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { userId, permission } = req.body;
    const file = await File.findById(req.params.id);

    if (!file) {
      return res.status(404).json({
        message: 'File not found'
      });
    }

    // Check if user has admin permission
    if (!file.hasPermission(req.user.id, 'admin')) {
      return res.status(403).json({
        message: 'Access denied'
      });
    }

    // Check if user exists
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      });
    }

    // Check if already shared
    const existingShare = file.sharedWith.find(share => share.user.toString() === userId);
    if (existingShare) {
      existingShare.permission = permission;
      existingShare.sharedAt = new Date();
    } else {
      file.sharedWith.push({
        user: userId,
        permission,
        sharedAt: new Date()
      });
    }

    await file.save();

    // Send notification to the shared user
    await Notification.createNotification({
      recipient: userId,
      sender: req.user.id,
      type: 'file_shared',
      title: 'File Shared With You',
      message: `${req.user.name} shared "${file.originalName}" with ${permission} permission`,
      relatedFile: file._id,
      priority: 'medium'
    });

    res.json({
      message: 'File shared successfully'
    });
  } catch (error) {
    console.error('Share file error:', error);
    res.status(500).json({
      message: 'Server error during file sharing'
    });
  }
});

module.exports = router;