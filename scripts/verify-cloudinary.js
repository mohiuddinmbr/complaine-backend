require('dotenv').config();
const cloudinary = require('../src/config/cloudinary');

async function testConnection() {
  console.log('========================================================');
  console.log('  Testing Cloudinary Configuration & Permissions        ');
  console.log('========================================================\n');

  const config = cloudinary.config();
  console.log('Loaded Settings from .env:');
  console.log(`  Cloud Name : ${config.cloud_name || '(NOT SET)'}`);
  console.log(`  API Key    : ${config.api_key || '(NOT SET)'}`);
  console.log(`  API Secret : ${config.api_secret ? '***' + config.api_secret.slice(-4) : '(NOT SET)'}`);
  console.log(`  Secure Delivery: ${config.secure}`);
  console.log('--------------------------------------------------------');

  // Step 1: Check Ping / Credentials match
  process.stdout.write('1. Checking Cloudinary API Authentication... ');
  try {
    await cloudinary.api.ping();
    console.log('✅ OK');
  } catch (err) {
    console.log('❌ FAILED');
    console.error(`\nError: ${err.message || err}`);
    if (err.message && err.message.includes('cloud_name mismatch')) {
      console.log('\n[Tip]: The CLOUDINARY_CLOUD_NAME does not match the account of this API Key.');
    }
    process.exit(1);
  }

  // Step 2: Test Upload Permission (actions=["create"])
  process.stdout.write('2. Testing Upload (Create) Permission... ');
  const dummy1x1Png = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

  try {
    const uploadRes = await cloudinary.uploader.upload(dummy1x1Png, {
      folder: 'system_test',
      resource_type: 'image',
    });
    console.log('✅ OK');
    console.log(`   Sample Upload URL: ${uploadRes.secure_url}`);

    // Cleanup test file
    try {
      await cloudinary.uploader.destroy(uploadRes.public_id);
    } catch (_) {}

    console.log('\n🎉 SUCCESS! Your Cloudinary setup is 100% verified.');
    console.log('Images uploaded by citizens will now be hosted globally on Cloudinary CDN and visible on all PCs & devices!\n');
    process.exit(0);
  } catch (err) {
    console.log('❌ FAILED');
    const errMsg = (err.error && err.error.message) || err.message || JSON.stringify(err);
    console.error(`\nError: ${errMsg}`);

    console.log('\n--------------------------------------------------------');
    console.log('  HOW TO FIX THIS PERMISSION ERROR:');
    console.log('--------------------------------------------------------');
    if (errMsg.includes('missing permissions') || err.http_code === 403) {
      console.log('Your Cloudinary Cloud Name and API credentials match,');
      console.log('BUT this API Key does NOT have "Create / Upload" permission enabled in Cloudinary.');
      console.log('\nFollow these simple steps:');
      console.log('1. Open your browser and go to https://console.cloudinary.com/settings/api-keys');
      console.log('2. Look for the API Key: ' + config.api_key);
      console.log('3. Click the 3 dots (...) or "Edit" on this key and check "Full Access" (or ensure "Create / Upload" is checked).');
      console.log('   OR: Copy your Master / Default API Key & Secret (which has all permissions) into .env');
      console.log('4. Run `npm run verify:cloudinary` again to confirm.');
    } else {
      console.log('Check your Cloudinary settings in .env.');
    }
    console.log('--------------------------------------------------------\n');
    process.exit(1);
  }
}

testConnection();
