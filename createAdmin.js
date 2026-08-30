// createAdmin.js
require('dotenv').config();

const mongoose = require('mongoose');
const User = require('./src/models/User');

const createAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);

    const existingAdmin = await User.findOne({ role: 'admin' });

    if (existingAdmin) {
      console.log('Admin already exists');
      process.exit();
    }

    const admin = await User.create({
      name: 'Admin',
      email: 'admin@example.com',
      password: 'your-password-here',
      role: 'admin',
      department: 'Administration'
    });

    console.log('Admin created:', admin.email);

    process.exit();
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};

createAdmin();