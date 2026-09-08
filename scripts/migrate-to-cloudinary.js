require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const Complaint = require('../src/models/Complaint');
const cloudinary = require('../src/config/cloudinary');
const { uploadFilePathToCloudinary } = require('../src/utils/cloudinaryUploader');

async function migrateImages() {
  console.log('========================================================');
  console.log('  Migrating Local Images to Cloudinary CDN             ');
  console.log('========================================================\n');

  // 1. Verify Cloudinary connectivity first
  try {
    process.stdout.write('Testing Cloudinary credentials... ');
    await cloudinary.api.ping();
    console.log('✅ Connected to Cloudinary!\n');
  } catch (err) {
    console.log('❌ Cloudinary connection failed!\n');
    console.error('Error:', err.message || err);
    console.log('\nPlease fix your Cloudinary credentials in .env before running migration.');
    process.exit(1);
  }

  // 2. Connect to MongoDB
  try {
    process.stdout.write('Connecting to MongoDB database... ');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB!\n');
  } catch (err) {
    console.log('❌ MongoDB connection failed!\n');
    console.error('Error:', err.message || err);
    process.exit(1);
  }

  try {
    // 3. Find all complaints with local /uploads/ images
    const complaints = await Complaint.find({
      imageUrl: { $regex: '^/uploads/' },
    });

    console.log(`Found ${complaints.length} complaint(s) with local image URLs to migrate.\n`);

    if (complaints.length === 0) {
      console.log('No local images need migration. All existing images are either already on CDN or not set.');
      return;
    }

    let successCount = 0;
    let missingFileCount = 0;
    let failedCount = 0;

    for (let i = 0; i < complaints.length; i++) {
      const complaint = complaints[i];
      const filename = path.basename(complaint.imageUrl);
      const localFilePath = path.join(__dirname, '../uploads', filename);

      process.stdout.write(`[${i + 1}/${complaints.length}] Processing "${complaint.title}" (${filename})... `);

      if (!fs.existsSync(localFilePath)) {
        console.log('⚠️ Local file not found on disk. Skipped.');
        missingFileCount++;
        continue;
      }

      try {
        const cloudinaryUrl = await uploadFilePathToCloudinary(localFilePath, 'complaints');
        complaint.imageUrl = cloudinaryUrl;
        await complaint.save();
        console.log(`✅ Migrated -> ${cloudinaryUrl}`);
        successCount++;
      } catch (uploadError) {
        console.log(`❌ Failed: ${uploadError.message || uploadError}`);
        failedCount++;
      }
    }

    console.log('\n========================================================');
    console.log('  Migration Summary:');
    console.log(`    ✅ Successfully migrated : ${successCount}`);
    console.log(`    ⚠️  Missing local files   : ${missingFileCount}`);
    console.log(`    ❌ Failed uploads        : ${failedCount}`);
    console.log('========================================================\n');
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB.');
  }
}

migrateImages().catch((err) => {
  console.error('Fatal migration error:', err);
  process.exit(1);
});
