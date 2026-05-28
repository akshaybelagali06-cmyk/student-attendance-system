/**
 * File Upload Middleware (Multer)
 * Configures file upload for face images
 * Supports both local storage and memory storage (for Cloudinary)
 */
const multer = require('multer');
const path = require('path');
const ApiError = require('../utils/ApiError');

// Allowed file types
const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const MAX_FILES = 5;

// Local disk storage
const diskStorage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, '../../uploads'));
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, `face-${uniqueSuffix}${ext}`);
  },
});

// Memory storage (for Cloudinary upload)
const memoryStorage = multer.memoryStorage();

// File filter
const fileFilter = (req, file, cb) => {
  if (ALLOWED_TYPES.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(
      ApiError.badRequest(
        `Invalid file type: ${file.mimetype}. Allowed: ${ALLOWED_TYPES.join(', ')}`
      ),
      false
    );
  }
};

// Upload instance for local storage
const uploadLocal = multer({
  storage: diskStorage,
  fileFilter,
  limits: {
    fileSize: MAX_FILE_SIZE,
    files: MAX_FILES,
  },
});

// Upload instance for memory (Cloudinary)
const uploadMemory = multer({
  storage: memoryStorage,
  fileFilter,
  limits: {
    fileSize: MAX_FILE_SIZE,
    files: MAX_FILES,
  },
});

module.exports = { uploadLocal, uploadMemory, MAX_FILES, MAX_FILE_SIZE };
