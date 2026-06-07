const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const User = require('./models/User');

// Load environment variables
dotenv.config();

const seedAdmin = async () => {
  try {
    // Connect to database
    await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('MongoDB Connected for seeding admin...');

    const email = 'daraz@gmail.com';

    // Check if admin already exists
    const adminExists = await User.findOne({ email });

    if (adminExists) {
      console.log('Admin already exists');
    } else {
      // Hash password with bcrypt
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash('admin123', salt);

      // Create admin document (including required fields to bypass schema validation)
      const adminUser = new User({
        firstName: 'Admin',
        lastName: 'DarazClick',
        username: 'admin',
        email: email,
        password: hashedPassword,
        phone: '0000000000',
        city: 'Karachi',
        country: 'Pakistan',
        isAdmin: true,
        status: 'active',
        referralCode: 'ADMIN001',
      });

      await adminUser.save();
      console.log('Admin created successfully');
    }
  } catch (error) {
    console.error('Seeding error:', error.message);
  } finally {
    // Disconnect Mongoose connection
    await mongoose.disconnect();
    console.log('Database connection disconnected.');
  }
};

seedAdmin();
