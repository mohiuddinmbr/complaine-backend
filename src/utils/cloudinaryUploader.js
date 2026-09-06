const cloudinary = require('../config/cloudinary');

/**
 * Upload a file buffer to Cloudinary and return the secure URL.
 *
 * @param {Buffer} buffer   - File buffer from multer memoryStorage
 * @param {string} folder   - Cloudinary folder to upload into
 * @returns {Promise<string>} Secure Cloudinary URL
 */
const uploadToCloudinary = (buffer, folder = 'complaints') => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'image',
        transformation: [{ quality: 'auto', fetch_format: 'auto' }],
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result.secure_url);
      }
    );
    stream.end(buffer);
  });
};

module.exports = { uploadToCloudinary };
