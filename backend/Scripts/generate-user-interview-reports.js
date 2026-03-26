/**
 * Generate and Save User Interview Reports to MongoDB
 * Creates PDF reports for each user's interviews and stores them in MongoDB
 */

require('dotenv').config();
const mongoose = require('mongoose');
const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');
const User = require('../models/User');
const Session = require('../models/Session');
const PDFReport = require('../models/PDFReport');
const { initGridFS, uploadPDFToMongo } = require('../utils/gridfs-handler');

async function generateUserReports() {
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

    // Initialize GridFS
    initGridFS(mongoose.connection);

    // Get all users
    const users = await User.find();
    console.log(`📊 Found ${users.length} users\n`);

    // Get all sessions
    const sessions = await Session.find();
    console.log(`📝 Found ${sessions.length} sessions\n`);

    // Create temp directory for PDFs
    const tempDir = path.join(__dirname, '../temp-pdfs');
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir, { recursive: true });
    }

    // Generate report for each user
    for (const user of users) {
      console.log(`\n👤 Processing user: ${user.username}`);
      
      // Get user's sessions
      const userSessions = sessions.filter(s => s.username === user.username);
      console.log(`   Sessions: ${userSessions.length}`);

      if (userSessions.length === 0) {
        console.log(`   ⚠️  No sessions found for ${user.username}`);
        continue;
      }

      // Calculate stats
      const totalInterviews = userSessions.length;
      const avgScore = userSessions.reduce((sum, s) => sum + (s.scores?.avgOverall || 0), 0) / totalInterviews;
      const totalDuration = userSessions.reduce((sum, s) => sum + (s.duration || 0), 0);
      const domains = [...new Set(userSessions.map(s => s.domain))];

      console.log(`   Total Interviews: ${totalInterviews}`);
      console.log(`   Average Score: ${avgScore.toFixed(2)}`);
      console.log(`   Domains: ${domains.join(', ')}`);

      // Generate PDF
      const pdfPath = path.join(tempDir, `${user.username}_report_${Date.now()}.pdf`);
      await generatePDF(pdfPath, user, userSessions, avgScore, totalDuration);

      // Upload to MongoDB
      const metadata = {
        reportType: 'Professional Report',
        domain: domains.join(', '),
        summary: {
          totalQuestions: userSessions.reduce((sum, s) => sum + (s.totalQuestions || 0), 0),
          avgScore: Math.round(avgScore),
          duration: formatDuration(totalDuration)
        }
      };

      try {
        const result = await uploadPDFToMongo(
          pdfPath,
          `${user.username}_interview_report.pdf`,
          user.username,
          `user_report_${user.username}`,
          metadata
        );
        console.log(`   ✅ PDF uploaded: ${result.filename}`);
      } catch (error) {
        console.error(`   ❌ Error uploading PDF: ${error.message}`);
      }
    }

    // Clean up temp directory
    try {
      fs.rmSync(tempDir, { recursive: true, force: true });
      console.log('\n🗑️  Cleaned up temp directory');
    } catch (err) {
      console.log(`\n⚠️  Could not clean temp directory: ${err.message}`);
    }

    console.log('\n✅ Report generation completed\n');

  } catch (error) {
    console.error('\n❌ Error:', error.message);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

// Generate PDF report
async function generatePDF(filePath, user, sessions, avgScore, totalDuration) {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument();
      const stream = fs.createWriteStream(filePath);

      doc.pipe(stream);

      // Header
      doc.fontSize(24).font('Helvetica-Bold').text('Interview Report', { align: 'center' });
      doc.fontSize(12).font('Helvetica').text(`Generated on ${new Date().toLocaleDateString()}`, { align: 'center' });
      doc.moveDown();

      // User Info
      doc.fontSize(14).font('Helvetica-Bold').text('User Information');
      doc.fontSize(11).font('Helvetica');
      doc.text(`Name: ${user.username}`);
      doc.text(`Email: ${user.email}`);
      doc.text(`Role: ${user.role}`);
      doc.text(`Subscription: ${user.subscription}`);
      doc.moveDown();

      // Summary Stats
      doc.fontSize(14).font('Helvetica-Bold').text('Summary Statistics');
      doc.fontSize(11).font('Helvetica');
      doc.text(`Total Interviews: ${sessions.length}`);
      doc.text(`Average Score: ${avgScore.toFixed(2)}/100`);
      doc.text(`Total Duration: ${formatDuration(totalDuration)}`);
      doc.text(`Domains Covered: ${[...new Set(sessions.map(s => s.domain))].join(', ')}`);
      doc.moveDown();

      // Interview Details
      doc.fontSize(14).font('Helvetica-Bold').text('Interview Details');
      doc.fontSize(10).font('Helvetica');

      sessions.forEach((session, index) => {
        doc.text(`\nInterview ${index + 1}:`);
        doc.text(`  Domain: ${session.domain}`);
        doc.text(`  Date: ${new Date(session.startTime).toLocaleDateString()}`);
        doc.text(`  Score: ${session.scores?.avgOverall || 0}/100`);
        doc.text(`  Duration: ${formatDuration(session.duration || 0)}`);
        doc.text(`  Status: ${session.status}`);
      });

      doc.moveDown();
      doc.fontSize(10).font('Helvetica').text('This is an automatically generated report.', { align: 'center' });

      doc.end();

      stream.on('finish', () => {
        console.log(`   📄 PDF generated: ${filePath}`);
        resolve();
      });

      stream.on('error', (error) => {
        reject(error);
      });
    } catch (error) {
      reject(error);
    }
  });
}

// Format duration in seconds to HH:MM:SS
function formatDuration(seconds) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  return `${hours}h ${minutes}m ${secs}s`;
}

generateUserReports();
