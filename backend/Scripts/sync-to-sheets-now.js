/**
 * Sync MongoDB Data to Google Sheets - Manual Trigger
 * This script manually syncs all MongoDB data to Google Sheets
 */

require('dotenv').config();
const mongoose = require('mongoose');
const { syncMongoToSheets } = require('../sync-sheets-endpoint');

async function syncNow() {
  console.log('\n🔄 Starting manual sync to Google Sheets...\n');
  
  try {
    // Connect to MongoDB first
    console.log('🔌 Connecting to MongoDB...');
    const mongoUri = process.env.MONGODB_URI;
    if (!mongoUri) {
      throw new Error('MONGODB_URI not configured in .env');
    }

    await mongoose.connect(mongoUri, {
      dbName: process.env.MONGODB_DB_NAME || 'interview_system',
      serverSelectionTimeoutMS: 30000,
      socketTimeoutMS: 30000,
      connectTimeoutMS: 30000
    });
    
    console.log('✅ Connected to MongoDB\n');

    // Now sync
    const result = await syncMongoToSheets();
    
    if (result.success) {
      console.log('\n✅ Sync completed successfully!');
      console.log('📊 All sheets have been updated with MongoDB data');
    } else {
      console.log('\n❌ Sync failed:', result.message);
    }
  } catch (error) {
    console.error('\n❌ Error during sync:', error.message);
  } finally {
    await mongoose.disconnect();
  }
  
  process.exit(0);
}

syncNow();
