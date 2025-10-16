# Cloud File Repository

A comprehensive cloud-based file management system built with React, Node.js, Express, and MongoDB. This application provides secure file storage, user management, real-time notifications, and administrative controls.

## Features

### User Features
- **File Management**: Upload, download, organize, and categorize files
- **File Sharing**: Share files with other users with different permission levels (read, write, admin)
- **File Organization**: Categorize files by type (document, image, video, audio, archive, other)
- **Favorites**: Star/favorite important files for quick access
- **Search & Filter**: Advanced search and filtering capabilities
- **Real-time Dashboard**: Live clock, calendar integration, and file statistics
- **Deadline Management**: Set and track file deadlines with notifications
- **Storage Management**: Monitor storage usage and limits
- **Profile Management**: Update personal information and preferences

### Admin Features
- **User Management**: Create, update, deactivate, and delete user accounts
- **File Administration**: View and manage all files in the system
- **System Configuration**: Configure storage limits, file types, and system settings
- **Notification Management**: Send system-wide announcements and manage notifications
- **Analytics Dashboard**: Comprehensive statistics and usage analytics
- **Deadline Monitoring**: Track upcoming file deadlines across all users

### Technical Features
- **Real-time Updates**: Socket.io integration for live notifications
- **Secure Authentication**: JWT-based authentication with role-based access control
- **File Versioning**: Automatic file version management
- **Responsive Design**: Mobile-friendly interface with Bootstrap
- **Database**: MongoDB with structured data models
- **API**: RESTful API with comprehensive endpoints

## Technology Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM for MongoDB
- **Socket.io** - Real-time communication
- **JWT** - Authentication
- **Multer** - File upload handling
- **Bcrypt** - Password hashing

### Frontend
- **React** - UI framework
- **React Router** - Client-side routing
- **Axios** - HTTP client
- **Bootstrap** - CSS framework
- **Font Awesome** - Icons
- **React Toastify** - Notifications
- **Socket.io Client** - Real-time communication

## Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (v4.4 or higher)
- npm or yarn

### Backend Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd cloud-file-repository
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Configuration**
   ```bash
   node setup.js
   ```
   
   Or manually create `.env` file with your configuration:
   ```env
   NODE_ENV=development
   PORT=5000
   MONGODB_URI=mongodb+srv://Zerkkaebi:<db_password>@cluster0.bhsghmp.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0
   JWT_SECRET=your-super-secret-jwt-key-here
   JWT_EXPIRE=30d
   
   # Email Configuration (for notifications)
   EMAIL_SERVICE=gmail
   EMAIL_USERNAME=your-email@gmail.com
   EMAIL_PASSWORD=your-app-password
   
   # File Upload Configuration
   MAX_FILE_SIZE=104857600
   UPLOAD_PATH=./uploads
   
   # Admin Configuration
   ADMIN_EMAIL=admin@example.com
   ADMIN_PASSWORD=admin123
   ```
   
   **Important**: Replace `<db_password>` with your actual MongoDB Atlas password!

4. **Initialize Database**
   ```bash
   node scripts/initialize.js
   ```

5. **Start the server**
   ```bash
   npm run dev
   ```

### Frontend Setup

1. **Navigate to client directory**
   ```bash
   cd client
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm start
   ```

The application will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/profile` - Update profile
- `PUT /api/auth/change-password` - Change password

### File Management
- `POST /api/files/upload` - Upload file
- `GET /api/files` - Get user's files
- `GET /api/files/:id` - Get file details
- `GET /api/files/:id/download` - Download file
- `PUT /api/files/:id` - Update file
- `DELETE /api/files/:id` - Delete file
- `POST /api/files/:id/share` - Share file

### User Management
- `GET /api/users/profile` - Get user profile
- `PUT /api/users/preferences` - Update preferences
- `GET /api/users/storage` - Get storage info
- `GET /api/users/shared-files` - Get shared files
- `GET /api/users/search` - Search users

### Notifications
- `GET /api/notifications` - Get notifications
- `PUT /api/notifications/:id/read` - Mark as read
- `DELETE /api/notifications/:id` - Delete notification

### Admin Endpoints
- `GET /api/admin/dashboard` - Admin dashboard data
- `GET /api/admin/users` - Get all users
- `PUT /api/admin/users/:id` - Update user
- `DELETE /api/admin/users/:id` - Delete user
- `GET /api/admin/files` - Get all files
- `DELETE /api/admin/files/:id` - Delete any file
- `GET /api/admin/config` - Get system config
- `PUT /api/admin/config` - Update system config
- `POST /api/admin/notify` - Send notification
- `GET /api/admin/notifications` - Get all notifications

## Database Models

### User Model
```javascript
{
  name: String,
  email: String (unique),
  password: String (hashed),
  role: String (user/admin),
  avatar: String,
  isActive: Boolean,
  lastLogin: Date,
  storageUsed: Number,
  storageLimit: Number,
  preferences: Object
}
```

### File Model
```javascript
{
  filename: String,
  originalName: String,
  path: String,
  size: Number,
  mimeType: String,
  uploadedBy: ObjectId,
  category: String,
  tags: [String],
  description: String,
  isPublic: Boolean,
  isStarred: Boolean,
  sharedWith: [Object],
  deadline: Date,
  downloadCount: Number
}
```

### Notification Model
```javascript
{
  recipient: ObjectId,
  sender: ObjectId,
  type: String,
  title: String,
  message: String,
  relatedFile: ObjectId,
  isRead: Boolean,
  priority: String,
  scheduledFor: Date
}
```

## Usage Guide

### For Regular Users

1. **Registration/Login**
   - Create an account or login with existing credentials
   - Demo admin account: admin@example.com / admin123

2. **File Upload**
   - Drag and drop files or click to browse
   - Add description, tags, and set deadlines
   - Files are automatically categorized by type

3. **File Management**
   - View files in grid or list format
   - Search and filter files by category, name, or tags
   - Star important files for quick access
   - Set deadlines for important files

4. **File Sharing**
   - Share files with other users
   - Set permission levels (read, write, admin)
   - Receive notifications when files are shared with you

5. **Dashboard**
   - View storage usage and statistics
   - Check upcoming deadlines on calendar
   - Monitor recent files and shared content

### For Administrators

1. **User Management**
   - View all registered users
   - Activate/deactivate user accounts
   - Grant/revoke admin privileges
   - Delete user accounts (with file cleanup)

2. **System Configuration**
   - Set storage limits and file size restrictions
   - Configure allowed file types
   - Manage notification settings
   - Customize application appearance

3. **File Administration**
   - View all files in the system
   - Monitor file uploads and downloads
   - Delete inappropriate files
   - Track storage usage by user

4. **Notifications**
   - Send system-wide announcements
   - Monitor all notification activity
   - Manage notification priorities and types

## Security Features

- **Password Hashing**: Bcrypt with salt rounds
- **JWT Authentication**: Secure token-based authentication
- **Role-based Access**: Admin and user role separation
- **File Validation**: Type and size validation
- **Input Sanitization**: Protection against XSS attacks
- **CORS Configuration**: Cross-origin request handling
- **Rate Limiting**: API request limiting (can be added)

## File Storage

- **Local Storage**: Files stored in `./uploads` directory
- **User Directories**: Each user has a separate directory
- **File Versioning**: Automatic version management
- **Cleanup**: Automatic cleanup when files are deleted

## Real-time Features

- **Live Clock**: Real-time clock display in navbar
- **Notifications**: Instant notification delivery
- **Connection Status**: Visual connection indicator
- **Calendar Integration**: Deadline tracking and warnings

## Deployment

### Production Deployment

1. **Environment Setup**
   ```bash
   NODE_ENV=production
   PORT=5000
   MONGODB_URI=mongodb://your-production-mongodb-url
   JWT_SECRET=your-production-secret
   ```

2. **Build Frontend**
   ```bash
   cd client
   npm run build
   ```

3. **Start Production Server**
   ```bash
   npm start
   ```

### Docker Deployment (Optional)

Create a `Dockerfile` for containerized deployment:

```dockerfile
FROM node:16-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN cd client && npm install && npm run build
EXPOSE 5000
CMD ["npm", "start"]
```

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support and questions:
- Create an issue in the repository
- Contact the development team
- Check the documentation

## Future Enhancements

- [ ] File encryption
- [ ] Advanced file preview
- [ ] Bulk operations
- [ ] File synchronization
- [ ] Mobile app
- [ ] API rate limiting
- [ ] File compression
- [ ] Advanced analytics
- [ ] Email notifications
- [ ] Two-factor authentication

---

**Note**: This is a comprehensive file repository system designed for educational and development purposes. Ensure proper security measures are implemented for production use.