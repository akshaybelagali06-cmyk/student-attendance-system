/**
 * Cloudinary Configuration
 * Cloud-based image storage for face images
 * Falls back to local storage if not configured
 */
const env = require('./env');

let cloudinary = null;

const isCloudinaryConfigured = () => {
  return env.CLOUDINARY_CLOUD_NAME && env.CLOUDINARY_API_KEY && env.CLOUDINARY_API_SECRET;
};

const getCloudinary = () => {
  if (!isCloudinaryConfigured()) {
    console.log('ℹ️  Cloudinary not configured. Using local file storage.');
    return null;
  }

  if (!cloudinary) {
    cloudinary = require('cloudinary').v2;
    cloudinary.config({
      cloud_name: env.CLOUDINARY_CLOUD_NAME,
      api_key: env.CLOUDINARY_API_KEY,
      api_secret: env.CLOUDINARY_API_SECRET,
    });
    console.log('✅ Cloudinary configured');
  }

  return cloudinary;
};

module.exports = { getCloudinary, isCloudinaryConfigured };
