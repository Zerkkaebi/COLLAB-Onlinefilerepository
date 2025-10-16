const fs = require('fs');
const path = require('path');

// Environment setup script
const envContent = `NODE_ENV=development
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
ADMIN_PASSWORD=admin123`;

console.log('🔧 Setting up environment configuration...');

// Create .env file if it doesn't exist
if (!fs.existsSync('.env')) {
  fs.writeFileSync('.env', envContent);
  console.log('✅ Created .env file');
} else {
  console.log('⚠️  .env file already exists. Please update it manually.');
}

console.log('\n📋 Next steps:');
console.log('1. Replace <db_password> in the .env file with your actual MongoDB Atlas password');
console.log('2. Update JWT_SECRET with a secure random string');
console.log('3. Configure email settings if you want notifications');
console.log('4. Run: npm install');
console.log('5. Run: node scripts/initialize.js');
console.log('6. Run: npm run dev');

console.log('\n🔐 Security Note:');
console.log('Make sure to replace <db_password> with your actual MongoDB Atlas password!');
console.log('The .env file should never be committed to version control.');

// Check if MongoDB URI is properly configured
const envFile = fs.readFileSync('.env', 'utf8');
if (envFile.includes('<db_password>')) {
  console.log('\n⚠️  WARNING: Please replace <db_password> with your actual password!');
}