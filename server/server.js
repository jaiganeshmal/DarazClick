const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');

// Load environment variables
dotenv.config();

// Connect to Database
connectDB();

const app = express();


// 👇 YAHAN LAGAO
app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header(
    "Access-Control-Allow-Headers",
    "Origin, X-Requested-With, Content-Type, Accept, Authorization"
  );
  res.header(
    "Access-Control-Allow-Methods",
    "GET, POST, PUT, DELETE, PATCH, OPTIONS"
  );

  if (req.method === "OPTIONS") {
    return res.sendStatus(200);
  }

  next();
});
// Configure Cross-Origin Resource Sharing (CORS)
// app.use(cors({ origin: "http://localhost:5173", credentials: true }));

// Body parsing middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Import routes
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const packageRoutes = require('./routes/packageRoutes');
const taskRoutes = require('./routes/taskRoutes');
const videoRoutes = require('./routes/videoRoutes');
const withdrawalRoutes = require('./routes/withdrawalRoutes');
const referralRoutes = require('./routes/referralRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const adminRoutes = require('./routes/adminRoutes');
const popupRoutes = require('./routes/popupRoutes');
const packagePurchaseRoutes = require('./routes/packagePurchaseRoutes');
const settingsRoutes = require('./routes/settingsRoutes');

// Mount routes under /api prefix
app.use('/api/auth', authRoutes);
app.use('/api/user', userRoutes);
app.use('/api/packages', packageRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/videos', videoRoutes);
app.use('/api/withdrawal', withdrawalRoutes);
app.use('/api/referral', referralRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/popups', popupRoutes);
app.use('/api/package-requests', packagePurchaseRoutes);
app.use('/api/settings', settingsRoutes);



// Base route check
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Welcome to DarazClick Task & Reward Platform API server!',
  });
});

// Catch-all route for unmatched paths (404)
app.use((req, res, next) => {
  res.status(404).json({
    success: false,
    message: `API Route not found: ${req.originalUrl}`,
  });
});

// Global Centralized Error Handler Middleware
app.use((err, req, res, next) => {
  console.error('SERVER EXCEPTION ERROR:', err);
  
  // ✅ Multer file size error
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(413).json({
      success: false,
      message: 'File too large. Maximum allowed size is 500MB.',
    });
  }

  const statusCode = err.status || 500;
  res.status(statusCode).json({
    success: false,
    message: err.message || 'Internal Server Error occurred',
  });
});

// Configure and start server
const PORT = process.env.PORT || 5000;
const server = app.listen(PORT, () => {
  console.log(`Server launched successfully in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err, promise) => {
  console.error(`Unhandled Rejection Error: ${err.message}`);
  // Close server & exit process
  server.close(() => process.exit(1));
});
