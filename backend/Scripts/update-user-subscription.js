const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const User = require('../models/User');

// Plan configurations with amounts
const PLANS = {
  individual_monthly: { amount: 70, duration: 30, name: 'Individual Monthly' },
  individual_yearly: { amount: 500, duration: 365, name: 'Individual Yearly' },
  coach_yearly: { amount: 600, duration: 365, name: 'Coach Yearly' },
  organization_yearly: { amount: 300, duration: 365, name: 'Organization Yearly' },
  coach_pack: { amount: 2000, duration: 365, name: 'Coach Pack (50 Users)' },
  institute_pack: { amount: 250000, duration: 365, name: 'Institute Pack (1000 Users)' }
};

const updateUserSubscription = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI;
    const dbName = process.env.MONGODB_DB_NAME || 'interview_system';

    if (!mongoUri) {
      throw new Error('MONGODB_URI not configured in .env');
    }

    console.log('🔌 Connecting to MongoDB Atlas...');
    await mongoose.connect(mongoUri, {
      dbName: dbName,
      serverSelectionTimeoutMS: 30000,
      socketTimeoutMS: 30000,
      connectTimeoutMS: 30000,
      maxPoolSize: 10,
      retryWrites: true
    });

    console.log('✅ MongoDB Atlas connected successfully');

    // Plan to assign (change this to any plan from PLANS object)
    const planType = 'individual_monthly'; // 70 Rs plan
    const plan = PLANS[planType];
    
    const expiryDate = new Date();
    expiryDate.setDate(expiryDate.getDate() + plan.duration);

    // Update user with username "nikita2"
    const result = await User.findOneAndUpdate(
      { username: 'nikita2' },
      {
        subscription: 'active',
        planType: plan.name,
        amount: plan.amount.toString(),
        subscriptionDate: new Date(),
        expiryDate: expiryDate,
        updatedAt: new Date()
      },
      { new: true }
    );

    if (result) {
      console.log('✅ User subscription updated successfully!');
      console.log('Updated user details:');
      console.log(`  Username: ${result.username}`);
      console.log(`  Subscription: ${result.subscription}`);
      console.log(`  Plan: ${result.planType}`);
      console.log(`  Amount: ₹${result.amount}`);
      console.log(`  Subscription Date: ${result.subscriptionDate}`);
      console.log(`  Expiry Date: ${result.expiryDate}`);
    } else {
      console.log('❌ User not found with username: nikita2');
    }

    await mongoose.connection.close();
    console.log('✅ Database connection closed');
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
};

updateUserSubscription();
