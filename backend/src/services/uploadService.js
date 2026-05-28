/**
 * Upload Service
 * Handles file uploads to local storage or Cloudinary
 */
const path = require('path');
const fs = require('fs');
const { isCloudinaryConfigured, getCloudinary } = require('../config/cloudinary');
const env = require('../config/env');

class UploadService {
  /**
   * Upload face images
   * @param {Object[]} files - Multer file objects
   * @returns {string[]} Array of image URLs
   */
  async uploadFaceImages(files) {
    if (isCloudinaryConfigured()) {
      return this._uploadToCloudinary(files);
    }
    return this._saveLocally(files);
  }

  /**
   * Upload to Cloudinary
   */
  async _uploadToCloudinary(files) {
    const cloudinary = getCloudinary();
    const urls = [];

    for (const file of files) {
      const result = await new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          {
            folder: 'face-attendance/faces',
            resource_type: 'image',
            transformation: [
              { width: 400, height: 400, crop: 'fill', gravity: 'face' },
            ],
          },
          (error, result) => {
            if (error) reject(error);
            else resolve(result);
          }
        );

        stream.end(file.buffer);
      });

      urls.push(result.secure_url);
    }

    return urls;
  }

  /**
   * Save files locally
   */
  async _saveLocally(files) {
    const uploadDir = path.join(__dirname, '../../uploads');

    // Ensure upload directory exists
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    const urls = [];

    for (const file of files) {
      // If using disk storage, file.path already exists
      if (file.path) {
        const relativePath = `/uploads/${path.basename(file.path)}`;
        urls.push(relativePath);
      } else if (file.buffer) {
        // If using memory storage, write manually
        const filename = `face-${Date.now()}-${Math.round(Math.random() * 1e9)}${path.extname(file.originalname)}`;
        const filepath = path.join(uploadDir, filename);
        fs.writeFileSync(filepath, file.buffer);
        urls.push(`/uploads/${filename}`);
      }
    }

    return urls;
  }

  /**
   * Delete uploaded file
   */
  async deleteFile(fileUrl) {
    if (isCloudinaryConfigured() && fileUrl.includes('cloudinary')) {
      // Extract public ID and delete from Cloudinary
      const cloudinary = getCloudinary();
      const publicId = fileUrl.split('/').slice(-2).join('/').split('.')[0];
      await cloudinary.uploader.destroy(publicId);
    } else {
      // Delete local file
      const filepath = path.join(__dirname, '../..', fileUrl);
      if (fs.existsSync(filepath)) {
        fs.unlinkSync(filepath);
      }
    }
  }
}

module.exports = new UploadService();
