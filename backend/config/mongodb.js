const mongoose = require('mongoose');

const connectMongoDB = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI;
    const dbName = process.env.MONGODB_DB_NAME || 'interview_system';

    if (!mongoUri) {
      throw new Error('MONGODB_URI not configured in .env');
    }

    console.log('🔌 Connecting to MongoDB Atlas...');

    // Connect to MongoDB with longer timeout
    await mongoose.connect(mongoUri, {
      dbName: dbName,
      serverSelectionTimeoutMS: 30000,  // 30 seconds
      socketTimeoutMS: 30000,            // 30 seconds
      connectTimeoutMS: 30000,           // 30 seconds
      maxPoolSize: 10,
      retryWrites: true
    });

    console.log('✅ MongoDB Atlas connected successfully');
    console.log(`📊 Database: ${dbName}`);
    
    // Test connection
    const adminDb = mongoose.connection.db.admin();
    const status = await adminDb.ping();
    console.log('✅ MongoDB ping successful');
    
    return mongoose.connection;
  } catch (error) {
    console.error('❌ MongoDB connection error:', error.message);
    console.error('   Make sure MongoDB Atlas is accessible');
    console.error('   Check network access in MongoDB Atlas settings');
    process.exit(1);
  }
};

module.exports = connectMongoDB;
