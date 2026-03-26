/**
 * Remove Admin from MongoDB
 * This script removes the admin user from the MongoDB users collection
 * Admin credentials should only be in the config file, not in MongoDB
 */

require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');

async function removeAdminFromMongoDB() {
  try {
    console.log('\n🔍 Removing admin from MongoDB...\n');
    
    // Connect to MongoDB
    const mongoUri = process.env.MONGODB_URI;
    if (!mongoUri) {
      throw new Error('MONGODB_URI not configured in .env');
    }

    console.log('🔌 Connecting to MongoDB...');
    await mongoose.connect(mongoUri, {
      dbName: process.env.MONGODB_DB_NAME || 'interview_system',
      serverSelectionTimeoutMS: 30000,
      socketTimeoutMS: 30000,
      connectTimeoutMS: 30000
    });
    
    console.log('✅ Connected to MongoDB\n');

    // Check if admin exists
    const adminUser = await User.findOne({ username: 'admin' });
    
    if (!adminUser) {
      console.log('ℹ️  Admin user not found in MongoDB - nothing to delete');
      console.log('✅ MongoDB is clean - admin only exists in config file\n');
    } else {
      console.log('🔍 Found admin user in MongoDB:');
      console.log(`   Username: ${adminUser.username}`);
      console.log(`   Email: ${adminUser.email}`);
      console.log(`   Role: ${adminUser.role}`);
      console.log(`   ID: ${adminUser._id}\n`);

      // Delete admin user
      const result = await User.deleteOne({ username: 'admin' });
      
      if (result.deletedCount > 0) {
        console.log('✅ Admin user deleted from MongoDB\n');
      } else {
        console.log('⚠️  No admin user was deleted\n');
      }
    }

    // Verify deletion
    const remainingAdmins = await User.countDocuments({ username: 'admin' });
    if (remainingAdmins === 0) {
      console.log('✅ Verification: No admin users in MongoDB');
    } else {
      console.log(`⚠️  Warning: ${remainingAdmins} admin user(s) still in MongoDB`);
    }

    // Show remaining users
    const userCount = await User.countDocuments();
    console.log(`\n📊 Total users in MongoDB: ${userCount}`);
    
    const users = await User.find().select('username email role').limit(10);
    if (users.length > 0) {
      console.log('\n👥 Remaining users:');
      users.forEach((user, index) => {
        console.log(`   ${index + 1}. ${user.username} (${user.email}) - Role: ${user.role}`);
      });
    }

    console.log('\n✅ Script completed successfully\n');

  } catch (error) {
    console.error('\n❌ Error:', error.message);
    console.error('\n💡 Make sure:');
    console.error('   1. MongoDB is accessible (IP whitelisted)');
    console.error('   2. MONGODB_URI is set in .env');
    console.error('   3. Database credentials are correct\n');
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

removeAdminFromMongoDB();
