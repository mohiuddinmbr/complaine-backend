require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const morgan = require('morgan');
const connectDB = require('./src/config/db');
const errorHandler = require('./src/middleware/errorHandler');

// Route files
const authRoutes = require('./src/routes/authRoutes');
const complaintRoutes = require('./src/routes/complaintRoutes');
const aiRoutes = require('./src/routes/aiRoutes');

const app = express();

// Body parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Enable CORS
const corsOrigin = process.env.CORS_ORIGIN || '*';
app.use(
  cors({
    origin: corsOrigin === '*' ? '*' : corsOrigin.split(','),
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// HTTP request logger
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// Serve static uploaded images
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Health check endpoint (for Render / Railway / cloud monitoring)
app.get(['/api/health', '/api/v1'], (req, res) => {
  res.status(200).json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    service: 'Citizen Complaint Portal API',
  });
});

// Root API Welcome / Directory
app.get('/', (req, res) => {
  res.status(200).json({
    message: 'Welcome to the Citizen Complaint Portal API (Civic Tech Platform)',
    version: '1.0.0',
    documentation: {
      auth: ['POST /api/auth/signup', 'POST /api/auth/login', 'GET /api/auth/me'],
      complaints: [
        'POST /api/complaints',
        'GET /api/complaints',
        'GET /api/complaints/mine',
        'GET /api/complaints/export',
        'GET /api/complaints/stats',
        'GET /api/complaints/:id',
        'PATCH /api/complaints/:id/upvote',
        'PATCH /api/complaints/:id/status',
        'PATCH /api/complaints/:id/feedback',
      ],
      ai: ['POST /api/ai/officer-summary'],
      health: 'GET /api/health',
    },
  });
});

// Mount Routers
app.use('/api/auth', authRoutes);
app.use('/api/complaints', complaintRoutes);
app.use('/api/ai', aiRoutes);

// 404 Handler for undefined routes
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: `API Route not found: ${req.method} ${req.originalUrl}`,
  });
});

// Centralized Error Handler
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

const cloudinary = require('./src/config/cloudinary');

let server;

// Start server if executed directly (and not in test mode)
if (require.main === module && process.env.NODE_ENV !== 'test') {
  connectDB()
    .then(() => {
      server = app.listen(PORT, async () => {
        console.log(`=============================================`);
        console.log(` Citizen Complaint Portal API Server Running `);
        console.log(` Mode: ${process.env.NODE_ENV || 'development'}`);
        console.log(` Port: ${PORT}`);
        console.log(` Health: http://localhost:${PORT}/api/health`);
        console.log(`=============================================`);

        // Check Cloudinary status
        try {
          const cloudStatus = await cloudinary.verifyConnection();
          if (cloudStatus.success) {
            console.log(`[Cloudinary]: Connected successfully (Cloud: ${cloudStatus.cloudName})`);
          } else {
            console.warn(`[Cloudinary Warning]: ${cloudStatus.message}`);
            if (cloudStatus.helpfulTip) {
              console.warn(`[Cloudinary Tip]: ${cloudStatus.helpfulTip}`);
            }
          }
        } catch (e) {
          console.warn(`[Cloudinary Check Error]: ${e.message}`);
        }
      });
    })
    .catch((err) => {
      console.error('Failed to connect to MongoDB. Server not started.', err.message);
      server = app.listen(PORT, () => {
        console.log(`Server started on port ${PORT} (Database pending connection)`);
      });
    });
}

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.error(`Unhandled Rejection: ${err.message}`);
  if (server) {
    server.close(() => process.exit(1));
  }
});

module.exports = app;
