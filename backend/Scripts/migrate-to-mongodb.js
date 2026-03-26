require('dotenv').config();
const sqlite3 = require('sqlite3').verbose();
const mongoose = require('mongoose');
const User = require('../models/User');

const migrateToMongoDB = async () => {
  try {
    console.log('🔄 Starting migration from SQLite to MongoDB...\n');

    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI, {
      dbName: process.env.MONGODB_DB_NAME || 'interview_system',
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ Connected to MongoDB\n');

    // Open SQLite database
    const db = new sqlite3.Database('users.db');

    // Get all users from SQLite
    db.all('SELECT * FROM users', async (err, rows) => {
      if (err) {
        console.error('❌ Error reading from SQLite:', err);
        process.exit(1);
      }

      if (!rows || rows.length === 0) {
        console.log('ℹ️  No users found in SQLite database');
        db.close();
        mongoose.connection.close();
        process.exit(0);
      }

      console.log(`📋 Found ${rows.length} users in SQLite\n`);

      try {
        // Clear existing users in MongoDB
        await User.deleteMany({});
        console.log('🗑️  Cleared existing users in MongoDB\n');

        // Insert users into MongoDB
        const insertedUsers = await User.insertMany(rows);
        console.log(`✅ Successfully migrated ${insertedUsers.length} users to MongoDB\n`);

        // Display migrated users
        console.log('📊 Migrated Users:');
        insertedUsers.forEach((user, index) => {
          console.log(`  ${index + 1}. ${user.username} (${user.role})`);
        });

        console.log('\n✅ Migration completed successfully!');
      } catch (mongoErr) {
        console.error('❌ Error inserting into MongoDB:', mongoErr);
      } finally {
        db.close();
        mongoose.connection.close();
        process.exit(0);
      }
    });
  } catch (error) {
    console.error('❌ Migration error:', error.message);
    process.exit(1);
  }
};

migrateToMongoDB();
