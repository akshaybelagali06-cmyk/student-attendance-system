/**
 * Express Application Setup
 */
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const mongoSanitize = require('express-mongo-sanitize');
const path = require('path');
const fs = require('fs');

const env = require('./config/env');
const corsOptions = require('./config/cors');
const logger = require('./middleware/logger');
const { apiLimiter } = require('./middleware/rateLimiter');
const errorHandler = require('./middleware/errorHandler');
const routes = require('./routes');

const app = express();

// Secure HTTP headers
app.use(helmet({
  crossOriginResourcePolicy: false // Allows loading images from server in dev
}));

// CORS setup
app.use(cors(corsOptions));

// Request logging
app.use(logger);

// General rate limiting
app.use('/api', apiLimiter);

// Body parsers (increased limit for base64 face images)
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Sanitize MongoDB inputs against NoSQL injections
app.use(mongoSanitize());

// Ensure uploads folder exists
const uploadsDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Serve uploaded face images statically
app.use('/uploads', express.static(uploadsDir));

// API Routes
app.use('/api', routes);

// Global health check
app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Backend server is healthy',
    timestamp: new Date()
  });
});

// 404 Route handler
app.use('*', (req, res, next) => {
  const ApiError = require('./utils/ApiError');
  next(ApiError.notFound(`Route ${req.originalUrl} not found`));
});

// Centralized error handling middleware
app.use(errorHandler);

module.exports = app;
