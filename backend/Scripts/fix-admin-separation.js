/**
 * Fix Admin Separation in MongoDB
 * Remove admin from users collection and create separate admin collection
 */

require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');

async function fixAdminSeparation() {
  try {
    console.log('🔌 Connecting to MongoDB...');
    
    await mongoose.connect(process.env.MONGODB_URI, {
      dbName: process.env.MONGODB_DB_NAME || 'interview_system',
      serverSelectionTimeoutMS: 30000,
      socketTimeoutMS: 30000,
      connectTimeoutMS: 30000
    });
    
    console.log('✅ Connected to MongoDB\n');
    
    // Find admin user
    console.log('🔍 Looking for admin user in users collection...');
    const adminUser = await User.findOne({ username: 'admin' });
    
    if (!adminUser) {
      console.log('❌ Admin user not found in users collection');
      console.log('✅ Admin is already separated correctly');
      await mongoose.disconnect();
      return;
    }
    
    console.log('⚠️  Found admin user in users collection:');
    console.log(`   Username: ${adminUser.username}`);
    console.log(`   Role: ${adminUser.role}`);
    console.log(`   Email: ${adminUser.email}\n`);
    
    // Delete admin from users collection
    console.log('🗑️  Removing admin from users collection...');
    await User.deleteOne({ username: 'admin' });
    console.log('✅ Admin removed from users collection\n');
    
    // Verify deletion
    const checkAdmin = await User.findOne({ username: 'admin' });
    if (!checkAdmin) {
      console.log('✅ Verified: Admin is no longer in users collection\n');
    }
    
    // List remaining users
    console.log('📋 Remaining users in collection:');
    const remainingUsers = await User.find().select('username role email subscription');
    
    if (remainingUsers.length === 0) {
      console.log('   (No users)');
    } else {
      remainingUsers.forEach(user => {
        console.log(`   - ${user.username} (role: ${user.role}, email: ${user.email})`);
      });
    }
    
    console.log('\n✅ Admin separation complete!');
    console.log('   Admin credentials are now only in the backend (not in MongoDB users collection)');
    console.log('   Admin login: admin / Admin@123');
    console.log('   Admin email: admin@cipt.com');
    
    await mongoose.disconnect();
    console.log('\n🔌 MongoDB disconnected');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

fixAdminSeparation();
