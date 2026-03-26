/**
 * Simple script to delete admin from MongoDB
 */

require('dotenv').config();
const { MongoClient } = require('mongodb');

async function deleteAdmin() {
  const mongoUri = process.env.MONGODB_URI;
  const dbName = process.env.MONGODB_DB_NAME || 'interview_system';

  if (!mongoUri) {
    console.error('❌ MONGODB_URI not set in .env');
    process.exit(1);
  }

  const client = new MongoClient(mongoUri);

  try {
    console.log('\n🔍 Connecting to MongoDB...\n');
    await client.connect();
    console.log('✅ Connected to MongoDB\n');

    const db = client.db(dbName);
    const usersCollection = db.collection('users');

    // Check if admin exists
    const adminUser = await usersCollection.findOne({ username: 'admin' });

    if (!adminUser) {
      console.log('ℹ️  Admin user not found in MongoDB');
      console.log('✅ MongoDB is clean - admin only exists in config file\n');
    } else {
      console.log('🔍 Found admin user in MongoDB:');
      console.log(`   Username: ${adminUser.username}`);
      console.log(`   Email: ${adminUser.email}`);
      console.log(`   Role: ${adminUser.role}\n`);

      // Delete admin
      const result = await usersCollection.deleteOne({ username: 'admin' });

      if (result.deletedCount > 0) {
        console.log('✅ Admin user deleted from MongoDB\n');
      } else {
        console.log('⚠️  No admin user was deleted\n');
      }
    }

    // Show remaining users
    const userCount = await usersCollection.countDocuments();
    console.log(`📊 Total users in MongoDB: ${userCount}`);

    const users = await usersCollection.find().project({ username: 1, email: 1, role: 1 }).limit(10).toArray();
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
    await client.close();
    process.exit(0);
  }
}

deleteAdmin();
