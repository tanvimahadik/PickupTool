/**
 * Add Sample Session Data to MongoDB
 * This script adds sample interview sessions for the 3 users
 */

require('dotenv').config();
const mongoose = require('mongoose');
const Session = require('../models/Session');

async function addSampleSessions() {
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

    // Check existing sessions
    const existingCount = await Session.countDocuments();
    console.log(`📊 Existing sessions: ${existingCount}\n`);

    // Sample sessions for each user
    const sampleSessions = [
      // testuser sessions
      {
        sessionId: 'Interview1_20260314_101530',
        username: 'testuser',
        domain: 'Python',
        subjectName: 'Python',
        totalQuestions: 5,
        completedQuestions: 5,
        status: 'completed',
        startTime: new Date('2026-03-14T10:15:30'),
        endTime: new Date('2026-03-14T10:25:30'),
        duration: 600,
        scores: {
          avgEyeContact: 78,
          avgEmotion: 82,
          avgPosture: 75,
          avgOverall: 78
        },
        reportGenerated: true
      },
      {
        sessionId: 'Interview2_20260313_143000',
        username: 'testuser',
        domain: 'JavaScript',
        subjectName: 'JavaScript',
        totalQuestions: 5,
        completedQuestions: 5,
        status: 'completed',
        startTime: new Date('2026-03-13T14:30:00'),
        endTime: new Date('2026-03-13T14:40:00'),
        duration: 600,
        scores: {
          avgEyeContact: 85,
          avgEmotion: 88,
          avgPosture: 82,
          avgOverall: 85
        },
        reportGenerated: true
      },
      // Tanvi3 sessions
      {
        sessionId: 'Interview3_20260314_090000',
        username: 'Tanvi3',
        domain: 'Java',
        subjectName: 'Java',
        totalQuestions: 5,
        completedQuestions: 5,
        status: 'completed',
        startTime: new Date('2026-03-14T09:00:00'),
        endTime: new Date('2026-03-14T09:15:00'),
        duration: 900,
        scores: {
          avgEyeContact: 72,
          avgEmotion: 75,
          avgPosture: 70,
          avgOverall: 72
        },
        reportGenerated: true
      },
      {
        sessionId: 'Interview4_20260312_160000',
        username: 'Tanvi3',
        domain: 'Python',
        subjectName: 'Python',
        totalQuestions: 5,
        completedQuestions: 5,
        status: 'completed',
        startTime: new Date('2026-03-12T16:00:00'),
        endTime: new Date('2026-03-12T16:12:00'),
        duration: 720,
        scores: {
          avgEyeContact: 80,
          avgEmotion: 83,
          avgPosture: 78,
          avgOverall: 80
        },
        reportGenerated: true
      },
      // Tanvi5 sessions
      {
        sessionId: 'Interview5_20260314_110000',
        username: 'Tanvi5',
        domain: 'React',
        subjectName: 'React',
        totalQuestions: 5,
        completedQuestions: 5,
        status: 'completed',
        startTime: new Date('2026-03-14T11:00:00'),
        endTime: new Date('2026-03-14T11:18:00'),
        duration: 1080,
        scores: {
          avgEyeContact: 88,
          avgEmotion: 90,
          avgPosture: 85,
          avgOverall: 88
        },
        reportGenerated: true
      },
      {
        sessionId: 'Interview6_20260311_150000',
        username: 'Tanvi5',
        domain: 'Node.js',
        subjectName: 'Node.js',
        totalQuestions: 5,
        completedQuestions: 5,
        status: 'completed',
        startTime: new Date('2026-03-11T15:00:00'),
        endTime: new Date('2026-03-11T15:20:00'),
        duration: 1200,
        scores: {
          avgEyeContact: 82,
          avgEmotion: 85,
          avgPosture: 80,
          avgOverall: 82
        },
        reportGenerated: true
      }
    ];

    console.log(`📝 Adding ${sampleSessions.length} sample sessions...\n`);

    // Insert sessions
    const result = await Session.insertMany(sampleSessions);
    
    console.log(`✅ Added ${result.length} sessions to MongoDB\n`);

    // Show summary
    const totalSessions = await Session.countDocuments();
    console.log(`📊 Total sessions in MongoDB: ${totalSessions}\n`);

    // Show sessions by user
    const sessionsByUser = await Session.aggregate([
      {
        $group: {
          _id: '$username',
          count: { $sum: 1 },
          avgScore: { $avg: '$scores.avgOverall' }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    console.log('👥 Sessions by user:');
    sessionsByUser.forEach(user => {
      console.log(`   ${user._id}: ${user.count} sessions, Avg Score: ${Math.round(user.avgScore)}`);
    });

    console.log('\n✅ Sample sessions added successfully\n');

  } catch (error) {
    console.error('\n❌ Error:', error.message);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

addSampleSessions();
