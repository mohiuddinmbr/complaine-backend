const cloudinary = require('cloudinary').v2;

// If CLOUDINARY_URL is provided, cloudinary SDK parses it automatically.
// Otherwise, configure using individual variables.
if (process.env.CLOUDINARY_URL) {
  cloudinary.config({
    secure: true,
  });
} else {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME ? process.env.CLOUDINARY_CLOUD_NAME.trim() : undefined,
    api_key: process.env.CLOUDINARY_API_KEY ? process.env.CLOUDINARY_API_KEY.trim() : undefined,
    api_secret: process.env.CLOUDINARY_API_SECRET ? process.env.CLOUDINARY_API_SECRET.trim() : undefined,
    secure: true,
  });
}

/**
 * Verify Cloudinary connection and credentials.
 * @returns {Promise<{ success: boolean, message: string, cloudName?: string, helpfulTip?: string, details?: any }>}
 */
const verifyCloudinaryConnection = async () => {
  const config = cloudinary.config();
  if (!config.cloud_name || !config.api_key || !config.api_secret) {
    return {
      success: false,
      message: 'Cloudinary environment variables are missing or incomplete in .env',
      cloudName: config.cloud_name || 'NOT SET',
      helpfulTip: 'Please define CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in your .env file.',
      details: {
        cloud_name: config.cloud_name || 'NOT SET',
        api_key: config.api_key ? 'SET' : 'NOT SET',
        api_secret: config.api_secret ? 'SET' : 'NOT SET',
      },
    };
  }

  try {
    const result = await cloudinary.api.ping();

    // Verify upload (create) permission with a 1x1 test pixel
    try {
      const dummy1x1Png = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
      const uploadRes = await cloudinary.uploader.upload(dummy1x1Png, {
        folder: 'system_test',
        resource_type: 'image',
      });
      // Clean up test pixel asynchronously
      cloudinary.uploader.destroy(uploadRes.public_id).catch(() => {});
    } catch (uploadErr) {
      const errMsg = (uploadErr.error && uploadErr.error.message) || uploadErr.message || '';
      if (uploadErr.http_code === 403 || errMsg.includes('missing permissions')) {
        return {
          success: false,
          message: 'Cloudinary API Key is missing "Create/Upload" permission.',
          cloudName: config.cloud_name,
          helpfulTip:
            `API Key ${config.api_key} is authenticated, but does not have upload permissions. ` +
            'In Cloudinary Console (https://console.cloudinary.com/settings/api-keys), edit this API Key and select "Full Access" (or copy the Master API Key & Secret into .env).',
          details: uploadErr,
        };
      }
    }

    return {
      success: true,
      message: 'Cloudinary connection verified successfully (upload permissions enabled).',
      cloudName: config.cloud_name,
      result,
    };
  } catch (error) {
    let helpfulTip = '';
    if (error.message && error.message.includes('cloud_name mismatch')) {
      helpfulTip =
        `The Cloud Name "${config.cloud_name}" does not match the account for API Key "${config.api_key}". ` +
        'In your Cloudinary Console (https://console.cloudinary.com), check the exact "Cloud name" shown on your dashboard.';
    } else if (error.http_code === 401) {
      helpfulTip = 'Invalid Cloudinary API credentials. Please check your API Key and API Secret.';
    }

    return {
      success: false,
      message: error.message || 'Failed to connect to Cloudinary',
      cloudName: config.cloud_name,
      helpfulTip,
      details: error,
    };
  }
};

cloudinary.verifyCloudinaryConnection = verifyCloudinaryConnection;
cloudinary.verifyConnection = verifyCloudinaryConnection;

module.exports = cloudinary;
