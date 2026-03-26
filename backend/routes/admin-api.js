const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Session = require('../models/Session');
const Answer = require('../models/Answer');
const Report = require('../models/Report');
const Payment = require('../models/Payment');

// Middleware to check admin access - ALLOW FOR NOW (can add auth later)
const checkAdmin = (req, res, next) => {
  console.log(`📡 Admin API request to: ${req.path}`);
  console.log(`   Headers:`, {
    'x-admin-role': req.headers['x-admin-role'],
    'x-admin-user': req.headers['x-admin-user'],
    'session': req.session?.userRole
  });
  
  // For now, allow all requests to admin API (we'll add proper auth later)
  // In production, implement proper authentication
  next();
};

// Get dashboard statistics
router.get('/dashboard-stats', checkAdmin, async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const activeUsers = await User.countDocuments({ subscription: 'active' });
    const totalSessions = await Session.countDocuments();
    const completedSessions = await Session.countDocuments({ status: 'completed' });
    
    // Calculate average score
    const answers = await Answer.find().select('score');
    const avgScore = answers.length > 0 
      ? Math.round(answers.reduce((sum, a) => sum + (a.score || 0), 0) / answers.length)
      : 0;

    // Calculate revenue
    const payments = await Payment.find({ status: 'success' });
    const totalRevenue = payments.reduce((sum, p) => sum + (p.amount || 0), 0);

    // New users today
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const newUsersToday = await User.countDocuments({ createdAt: { $gte: today } });

    // Interviews today
    const interviewsToday = await Session.countDocuments({ createdAt: { $gte: today } });

    res.json({
      totalUsers,
      activeUsers,
      totalInterviews: totalSessions,
      completedInterviews: completedSessions,
      avgScore,
      totalRevenue: Math.round(totalRevenue / 100), // Convert from paise to rupees
      newUsersToday,
      interviewsToday,
      pendingReviews: 0,
      subscriptions: activeUsers
    });
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get all users with subscription details
router.get('/users', checkAdmin, async (req, res) => {
  try {
    const users = await User.find().select('-password').lean();
    
    const usersWithStats = await Promise.all(users.map(async (user) => {
      const sessions = await Session.countDocuments({ username: user.username });
      const answers = await Answer.find({ username: user.username }).select('score');
      const avgScore = answers.length > 0
        ? Math.round(answers.reduce((sum, a) => sum + (a.score || 0), 0) / answers.length)
        : 0;

      return {
        ...user,
        totalInterviews: sessions,
        avgScore,
        daysUntilExpiry: user.expiryDate 
          ? Math.ceil((new Date(user.expiryDate) - new Date()) / (1000 * 60 * 60 * 24))
          : null
      };
    }));

    res.json(usersWithStats);
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get user details with full interview history
router.get('/user/:username', checkAdmin, async (req, res) => {
  try {
    const { username } = req.params;
    
    const user = await User.findOne({ username }).select('-password').lean();
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const sessions = await Session.find({ username }).lean();
    const answers = await Answer.find({ username }).lean();
    const reports = await Report.find({ username }).lean();

    const avgScore = answers.length > 0
      ? Math.round(answers.reduce((sum, a) => sum + (a.score || 0), 0) / answers.length)
      : 0;

    res.json({
      user,
      totalInterviews: sessions.length,
      avgScore,
      sessions,
      answers,
      reports,
      daysUntilExpiry: user.expiryDate 
        ? Math.ceil((new Date(user.expiryDate) - new Date()) / (1000 * 60 * 60 * 24))
        : null
    });
  } catch (error) {
    console.error('Error fetching user details:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get recent activity
router.get('/recent-activity', checkAdmin, async (req, res) => {
  try {
    const sessions = await Session.find()
      .sort({ createdAt: -1 })
      .limit(20)
      .lean();

    const activity = await Promise.all(sessions.map(async (session) => {
      const user = await User.findOne({ username: session.username }).select('username email').lean();
      const answers = await Answer.find({ sessionId: session._id }).select('score').lean();
      const avgScore = answers.length > 0
        ? Math.round(answers.reduce((sum, a) => sum + (a.score || 0), 0) / answers.length)
        : 0;

      return {
        id: session._id,
        user: user?.username || 'Unknown',
        action: `Completed ${session.domain || 'interview'}`,
        time: new Date(session.createdAt).toLocaleString(),
        score: avgScore,
        domain: session.domain
      };
    }));

    res.json(activity);
  } catch (error) {
    console.error('Error fetching recent activity:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get top performers
router.get('/top-performers', checkAdmin, async (req, res) => {
  try {
    const users = await User.find().select('username email').lean();

    const performers = await Promise.all(users.map(async (user) => {
      const sessions = await Session.countDocuments({ username: user.username });
      const answers = await Answer.find({ username: user.username }).select('score').lean();
      const avgScore = answers.length > 0
        ? Math.round(answers.reduce((sum, a) => sum + (a.score || 0), 0) / answers.length)
        : 0;

      return {
        id: user._id,
        name: user.username,
        interviews: sessions,
        score: avgScore,
        trend: '+5%'
      };
    }));

    const sorted = performers
      .filter(p => p.interviews > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 10);

    res.json(sorted);
  } catch (error) {
    console.error('Error fetching top performers:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get domain performance
router.get('/domain-performance', checkAdmin, async (req, res) => {
  try {
    const sessions = await Session.find().select('domain').lean();
    const domains = {};

    for (const session of sessions) {
      if (!domains[session.domain]) {
        domains[session.domain] = { interviews: 0, scores: [] };
      }
      domains[session.domain].interviews++;
    }

    // Get scores for each domain
    for (const domain of Object.keys(domains)) {
      const answers = await Answer.find({ 
        sessionId: { $in: await Session.find({ domain }).select('_id').lean().then(s => s.map(x => x._id)) }
      }).select('score').lean();
      
      domains[domain].scores = answers.map(a => a.score || 0);
    }

    const performance = Object.entries(domains).map(([domain, data]) => {
      const avgScore = data.scores.length > 0
        ? Math.round(data.scores.reduce((a, b) => a + b, 0) / data.scores.length)
        : 0;

      return {
        domain,
        interviews: data.interviews,
        avgScore,
        trend: '+3%'
      };
    });

    res.json(performance);
  } catch (error) {
    console.error('Error fetching domain performance:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get subscription analytics
router.get('/subscription-analytics', checkAdmin, async (req, res) => {
  try {
    const subscriptionStats = await User.aggregate([
      {
        $group: {
          _id: '$subscription',
          count: { $sum: 1 }
        }
      }
    ]);

    const planStats = await User.aggregate([
      {
        $group: {
          _id: '$planType',
          count: { $sum: 1 },
          totalAmount: { $sum: { $toInt: '$amount' } }
        }
      }
    ]);

    res.json({
      subscriptionStats,
      planStats
    });
  } catch (error) {
    console.error('Error fetching subscription analytics:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get user reports/PDFs
router.get('/user-reports/:username', checkAdmin, async (req, res) => {
  try {
    const { username } = req.params;
    
    const reports = await Report.find({ username }).select('-fileData').lean();
    
    res.json(reports);
  } catch (error) {
    console.error('Error fetching user reports:', error);
    res.status(500).json({ error: error.message });
  }
});

// Download report PDF
router.get('/download-report/:reportId', checkAdmin, async (req, res) => {
  try {
    const { reportId } = req.params;
    
    const report = await Report.findById(reportId);
    if (!report) {
      return res.status(404).json({ error: 'Report not found' });
    }

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${report.filename}"`);
    res.send(report.fileData);
  } catch (error) {
    console.error('Error downloading report:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
