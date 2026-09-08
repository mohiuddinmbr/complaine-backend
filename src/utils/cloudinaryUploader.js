const fs = require('fs');
const path = require('path');
const cloudinary = require('../config/cloudinary');

/**
 * Save file buffer to local disk uploads directory as fallback
 */
const saveLocally = async (file) => {
  const uploadDir = path.join(__dirname, '../../uploads');
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }
  const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
  const ext = (file.originalname ? path.extname(file.originalname).toLowerCase() : '') || '.jpg';
  const filename = `complaint-${uniqueSuffix}${ext}`;
  const filePath = path.join(uploadDir, filename);
  const buffer = file.buffer || file;
  await fs.promises.writeFile(filePath, buffer);
  return `/uploads/${filename}`;
};

/**
 * Upload a file buffer to Cloudinary and return the secure URL.
 *
 * @param {Buffer} buffer   - File buffer from multer memoryStorage
 * @param {string} folder   - Cloudinary folder to upload into
 * @returns {Promise<string>} Secure Cloudinary URL
 */
const uploadToCloudinary = (buffer, folder = 'complaints') => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'image',
        transformation: [{ quality: 'auto', fetch_format: 'auto' }],
      },
      (error, result) => {
        if (error) return reject(error);
        if (!result || !result.secure_url) {
          return reject(new Error('Cloudinary upload did not return a secure URL'));
        }
        resolve(result.secure_url);
      }
    );

    uploadStream.end(buffer);
  });
};

/**
 * Upload an existing file path to Cloudinary and return the secure URL.
 * Useful for migrating local uploads to Cloudinary.
 *
 * @param {string} filePath - Absolute path to file on disk
 * @param {string} folder   - Cloudinary folder
 * @returns {Promise<string>} Secure Cloudinary URL
 */
const uploadFilePathToCloudinary = async (filePath, folder = 'complaints') => {
  const result = await cloudinary.uploader.upload(filePath, {
    folder,
    resource_type: 'image',
    transformation: [{ quality: 'auto', fetch_format: 'auto' }],
  });
  return result.secure_url;
};

/**
 * Upload image to Cloudinary with automatic local storage fallback.
 * If Cloudinary succeeds, returns the permanent CDN URL (e.g. https://res.cloudinary.com/...)
 * which is accessible by all PCs and users globally.
 * If Cloudinary fails, it logs a descriptive alert and falls back to local storage.
 *
 * @param {Object} file - Multer file object with .buffer and .originalname
 * @param {string} folder - Destination folder for Cloudinary
 * @returns {Promise<string>} Secure image URL
 */
const uploadImage = async (file, folder = 'complaints') => {
  const config = cloudinary.config();
  const isCloudinaryConfigured =
    Boolean(process.env.CLOUDINARY_URL) ||
    Boolean(
      config.cloud_name &&
        config.api_key &&
        config.api_secret &&
        config.cloud_name !== 'your_cloud_name' &&
        config.cloud_name !== 'complaint'
    );

  if (isCloudinaryConfigured) {
    try {
      const secureUrl = await uploadToCloudinary(file.buffer, folder);
      console.log(`[Cloudinary Success]: Image uploaded to CDN -> ${secureUrl}`);
      return secureUrl;
    } catch (err) {
      console.error(
        `\n[Cloudinary Upload Failed]: ${err.message || err}\n` +
        `  Current CLOUDINARY_CLOUD_NAME: "${config.cloud_name}"\n` +
        `  Current CLOUDINARY_API_KEY: "${config.api_key}"\n` +
        `  -> Check your Cloudinary Console dashboard (https://console.cloudinary.com) for your correct Cloud Name.\n`
      );
    }
  } else {
    console.warn(
      `[Cloudinary Notice]: Cloudinary credentials are not fully configured in .env. ` +
      `Images saved locally (/uploads) are only visible on this computer and will NOT appear on other PCs.`
    );
  }

  // Fallback to local uploads directory
  const localUrl = await saveLocally(file);
  console.warn(
    `[Local Upload Fallback]: Saved image locally as ${localUrl}. Note: Other PCs will not be able to view this image until Cloudinary is properly configured.`
  );
  return localUrl;
};

module.exports = {
  uploadToCloudinary,
  uploadFilePathToCloudinary,
  uploadImage,
  saveLocally,
};
