const mongoose = require('mongoose');
const User = require('../models/User');
const SystemConfig = require('../models/SystemConfig');
require('dotenv').config();

const initializeDatabase = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/file-repository', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log('Connected to MongoDB');

    // Initialize system configurations
    console.log('Initializing system configurations...');
    await SystemConfig.initializeDefaults();
    console.log('System configurations initialized');

    // Check if admin user exists
    const adminExists = await User.findOne({ role: 'admin' });
    
    if (!adminExists) {
      console.log('Creating default admin user...');
      
      const adminUser = new User({
        name: 'Administrator',
        email: process.env.ADMIN_EMAIL || 'admin@example.com',
        password: process.env.ADMIN_PASSWORD || 'admin123',
        role: 'admin',
        storageLimit: 5368709120 // 5GB for admin
      });

      await adminUser.save();
      console.log('Default admin user created:');
      console.log(`Email: ${adminUser.email}`);
      console.log(`Password: ${process.env.ADMIN_PASSWORD || 'admin123'}`);
    } else {
      console.log('Admin user already exists');
    }

    console.log('Database initialization completed successfully');
    process.exit(0);
  } catch (error) {
    console.error('Database initialization failed:', error);
    process.exit(1);
  }
};

initializeDatabase();