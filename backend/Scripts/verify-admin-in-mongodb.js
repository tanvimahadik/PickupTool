/**
 * Verify Admin Credentials in MongoDB
 * This script shows all admin credentials stored in MongoDB
 */

require('dotenv').config();
const { MongoClient } = require('mongodb');

async function verifyAdmin() {
  const mongoUri = process.env.MONGODB_URI;
  const dbName = process.env.MONGODB_DB_NAME || 'interview_system';

  if (!mongoUri) {
    console.error('❌ MONGODB_URI not set in .env');
    process.exit(1);
  }

  const client = new MongoClient(mongoUri);

  try {
    console.log('\n🔍 Verifying admin credentials in MongoDB...\n');
    await client.connect();
    console.log('✅ Connected to MongoDB\n');

    const db = client.db(dbName);
    const adminCollection = db.collection('admin');

    // Get all admin records
    const adminRecords = await adminCollection.find({}).toArray();

    if (adminRecords.length === 0) {
      console.log('❌ No admin records found in MongoDB');
      console.log('   Run: node scripts/add-admin-to-mongodb.js\n');
    } else {
      console.log(`📊 Found ${adminRecords.length} admin record(s):\n`);
      
      adminRecords.forEach((admin, index) => {
        console.log(`Admin #${index + 1}:`);
        console.log(`  ID: ${admin._id}`);
        console.log(`  Username: ${admin.username}`);
        console.log(`  Password: ${admin.password}`);
        console.log(`  Email: ${admin.email}`);
        console.log(`  Role: ${admin.role}`);
        console.log(`  Subscription: ${admin.subscription}`);
        console.log(`  Created: ${admin.createdAt}`);
        console.log(`  Updated: ${admin.updatedAt}\n`);
      });
    }

    // Show collection count
    const count = await adminCollection.countDocuments();
    console.log('📈 Collection Statistics:');
    console.log(`   Total documents: ${count}\n`);

    console.log('✅ Verification completed\n');

  } catch (error) {
    console.error('\n❌ Error:', error.message);
  } finally {
    await client.close();
    process.exit(0);
  }
}

verifyAdmin();
