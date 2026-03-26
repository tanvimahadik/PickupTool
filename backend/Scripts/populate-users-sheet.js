/**
 * Populate Users Sheet with Real Data from MongoDB
 * Fetches user data and interview stats from MongoDB and creates Users sheet data
 */

require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Session = require('../models/Session');
const PDFReport = require('../models/PDFReport');

async function populateUsersSheet() {
  try {
    console.log('\n🔍 Connecting to MongoDB...\n');
    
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

    // Get all users
    const users = await User.find();
    console.log(`📊 Found ${users.length} users\n`);

    // Get all sessions
    const sessions = await Session.find();
    console.log(`📝 Found ${sessions.length} sessions\n`);

    // Get all PDF reports
    const pdfReports = await PDFReport.find();
    console.log(`📄 Found ${pdfReports.length} PDF reports\n`);

    // Build users data with real stats
    const usersData = [];

    for (const user of users) {
      // Get user's sessions
      const userSessions = sessions.filter(s => s.username === user.username);
      
      // Get user's PDF reports
      const userReports = pdfReports.filter(p => p.username === user.username);

      // Calculate stats
      const totalInterviews = userSessions.length;
      const avgScore = totalInterviews > 0 
        ? Math.round(userSessions.reduce((sum, s) => sum + (s.scores?.avgOverall || 0), 0) / totalInterviews)
        : 0;
      const totalReports = userReports.length;

      // Calculate subscription dates
      const subscriptionDate = user.subscriptionDate || user.createdAt || new Date();
      const expiryDate = user.expiryDate || new Date(subscriptionDate.getTime() + 365 * 24 * 60 * 60 * 1000);

      const userData = {
        id: user._id.toString(),
        name: user.username,
        email: user.email || `${user.username}@example.com`,
        phone: user.phone || '9999999999',
        category: user.category || 'Individual',
        planType: user.planType || 'Free',
        packSelected: user.packSelected || 'Basic',
        amount: user.amount || '0',
        paymentId: user.paymentId || 'N/A',
        subscriptionDate: subscriptionDate.toISOString().split('T')[0],
        expiryDate: expiryDate.toISOString().split('T')[0],
        totalInterviews: totalInterviews,
        avgScore: avgScore,
        totalReports: totalReports,
        status: 'Active'
      };

      usersData.push(userData);
      
      console.log(`👤 ${user.username}:`);
      console.log(`   Email: ${userData.email}`);
      console.log(`   Interviews: ${totalInterviews}`);
      console.log(`   Avg Score: ${avgScore}`);
      console.log(`   Reports: ${totalReports}\n`);
    }

    // Display summary
    console.log('\n📊 Users Data Summary:');
    console.log('═'.repeat(80));
    console.log(`Total Users: ${usersData.length}`);
    console.log(`Total Interviews: ${usersData.reduce((sum, u) => sum + u.totalInterviews, 0)}`);
    console.log(`Average Score (Overall): ${Math.round(usersData.reduce((sum, u) => sum + u.avgScore, 0) / usersData.length)}`);
    console.log(`Total Reports: ${usersData.reduce((sum, u) => sum + u.totalReports, 0)}`);
    console.log('═'.repeat(80));

    // Display table
    console.log('\n📋 Users Table:');
    console.log('─'.repeat(120));
    console.log(
      'Name'.padEnd(15) +
      'Email'.padEnd(30) +
      'Interviews'.padEnd(12) +
      'Avg Score'.padEnd(12) +
      'Reports'.padEnd(10) +
      'Plan'.padEnd(15) +
      'Status'.padEnd(10)
    );
    console.log('─'.repeat(120));

    usersData.forEach(user => {
      console.log(
        user.name.padEnd(15) +
        user.email.padEnd(30) +
        String(user.totalInterviews).padEnd(12) +
        String(user.avgScore).padEnd(12) +
        String(user.totalReports).padEnd(10) +
        user.planType.padEnd(15) +
        user.status.padEnd(10)
      );
    });

    console.log('─'.repeat(120));

    // Save to JSON file for reference
    const outputPath = path.join(__dirname, '../users-data.json');
    fs.writeFileSync(outputPath, JSON.stringify(usersData, null, 2));
    console.log(`\n✅ Users data saved to: ${outputPath}`);

    console.log('\n✅ Users sheet data prepared successfully\n');

    // Return data for use in other scripts
    return usersData;

  } catch (error) {
    console.error('\n❌ Error:', error.message);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

const path = require('path');
const fs = require('fs');

populateUsersSheet();
