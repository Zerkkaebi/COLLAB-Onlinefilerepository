# 🚀 Quick Start Guide

## MongoDB Atlas Setup

Your MongoDB Atlas connection string has been configured:
```
mongodb+srv://Zerkkaebi:<db_password>@cluster0.bhsghmp.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0
```

## ⚡ Quick Setup Steps

### 1. Install Dependencies
```bash
npm install
cd client && npm install
```

### 2. Configure Environment
```bash
# Run the setup script
node setup.js

# Then edit the .env file to replace <db_password> with your actual password
```

### 3. Update Your Password
Edit the `.env` file and replace `<db_password>` with your actual MongoDB Atlas password:

```env
MONGODB_URI=mongodb+srv://Zerkkaebi:YOUR_ACTUAL_PASSWORD@cluster0.bhsghmp.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0
```

### 4. Initialize Database
```bash
node scripts/initialize.js
```

### 5. Start the Application
```bash
# Start backend server
npm run dev

# In another terminal, start frontend
cd client && npm start
```

## 🌐 Access Your Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000

## 🔐 Demo Accounts

- **Admin**: admin@example.com / admin123
- **Create your own user account** through the registration page

## 📁 What You'll See

1. **User Dashboard** - File management, calendar, search
2. **Admin Panel** - User management, system configuration
3. **File Upload** - Drag & drop file uploads
4. **Real-time Features** - Live clock, notifications
5. **File Sharing** - Share files with other users

## 🔧 Troubleshooting

### MongoDB Connection Issues
- Ensure your MongoDB Atlas password is correct
- Check if your IP is whitelisted in MongoDB Atlas
- Verify the connection string format

### Port Conflicts
- Backend runs on port 5000
- Frontend runs on port 3000
- Change ports in `.env` if needed

### File Upload Issues
- Check `./uploads` directory permissions
- Verify `MAX_FILE_SIZE` in `.env`

## 📞 Need Help?

Check the main README.md for detailed documentation and API endpoints.