/**
 * Add Admin Credentials to MongoDB
 * This script adds admin credentials to a separate 'admin' collection in MongoDB
 * This keeps admin credentials in MongoDB for reference while login still uses config file
 */

require('dotenv').config();
const { MongoClient } = require('mongodb');

async function addAdminToMongoDB() {
  const mongoUri = process.env.MONGODB_URI;
  const dbName = process.env.MONGODB_DB_NAME || 'interview_system';

  if (!mongoUri) {
    console.error('❌ MONGODB_URI not set in .env');
    process.exit(1);
  }

  const client = new MongoClient(mongoUri);

  try {
    console.log('\n🔍 Adding admin credentials to MongoDB...\n');
    await client.connect();
    console.log('✅ Connected to MongoDB\n');

    const db = client.db(dbName);
    const adminCollection = db.collection('admin');

    // Admin credentials
    const adminCredentials = {
      username: 'admin',
      password: 'Admin@123',
      email: 'admin@cipt.com',
      role: 'admin',
      subscription: 'active',
      createdAt: new Date(),
      updatedAt: new Date()
    };

    // Check if admin already exists
    const existingAdmin = await adminCollection.findOne({ username: 'admin' });

    if (existingAdmin) {
      console.log('🔍 Admin credentials already exist in MongoDB');
      console.log(`   Username: ${existingAdmin.username}`);
      console.log(`   Email: ${existingAdmin.email}`);
      console.log(`   Role: ${existingAdmin.role}\n`);

      // Update admin credentials
      const result = await adminCollection.updateOne(
        { username: 'admin' },
        { $set: { ...adminCredentials, updatedAt: new Date() } }
      );

      if (result.modifiedCount > 0) {
        console.log('✅ Admin credentials updated in MongoDB\n');
      } else {
        console.log('ℹ️  Admin credentials already up to date\n');
      }
    } else {
      console.log('📝 Adding admin credentials to MongoDB...\n');

      // Insert admin credentials
      const result = await adminCollection.insertOne(adminCredentials);

      if (result.insertedId) {
        console.log('✅ Admin credentials added to MongoDB');
        console.log(`   ID: ${result.insertedId}`);
        console.log(`   Username: ${adminCredentials.username}`);
        console.log(`   Email: ${adminCredentials.email}`);
        console.log(`   Role: ${adminCredentials.role}\n`);
      }
    }

    // Verify admin in collection
    const adminCount = await adminCollection.countDocuments();
    console.log(`📊 Total admin records in MongoDB: ${adminCount}`);

    const admin = await adminCollection.findOne({ username: 'admin' });
    if (admin) {
      console.log('\n✅ Admin credentials verified in MongoDB:');
      console.log(`   Username: ${admin.username}`);
      console.log(`   Email: ${admin.email}`);
      console.log(`   Role: ${admin.role}`);
      console.log(`   Subscription: ${admin.subscription}`);
      console.log(`   Created: ${admin.createdAt}`);
      console.log(`   Updated: ${admin.updatedAt}\n`);
    }

    console.log('✅ Script completed successfully\n');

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

addAdminToMongoDB();
