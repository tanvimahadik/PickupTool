/**
 * PDF Report Parser
 * Extracts analysis data from generated PDF reports
 */

const fs = require('fs');
const path = require('path');
const PDFParser = require('pdf-parse');

class PDFReportParser {
  constructor() {
    this.reportsDir = path.join(__dirname, 'professional_reports');
  }

  /**
   * Get user analysis summary from generated PDF reports
   */
  async getUserAnalysisSummary(username, db) {
    try {
      const Report = require('./models/Report');
      
      // Get all completed reports for this user
      const reports = await Report.find({ 
        username: username, 
        status: 'completed' 
      }).sort({ createdAt: -1 });

      if (!reports || reports.length === 0) {
        return [];
      }

      // Format reports as interview summaries
      const interviews = reports.map(report => ({
        date: report.createdAt ? report.createdAt.toISOString().split('T')[0] : 'N/A',
        score: report.overallScore || 0,
        eyeContact: report.eyeContactScore || 0,
        emotion: report.dominantEmotion || 'neutral',
        posture: report.postureScore || 0,
        domain: report.subject || 'General',
        filename: report.pdfPath ? report.pdfPath.split('/').pop() : 'report.pdf',
        status: report.status,
        sessionId: report.sessionId,
        pdfPath: report.pdfPath
      }));

      return interviews;
    } catch (error) {
      console.error('Error parsing PDF reports:', error);
      return [];
    }
  }

  /**
   * Extract text from PDF file
   */
  async extractPDFText(pdfPath) {
    try {
      if (!fs.existsSync(pdfPath)) {
        console.warn(`PDF file not found: ${pdfPath}`);
        return null;
      }

      const dataBuffer = fs.readFileSync(pdfPath);
      const data = await PDFParser(dataBuffer);
      
      return data.text;
    } catch (error) {
      console.error(`Error extracting PDF text from ${pdfPath}:`, error);
      return null;
    }
  }

  /**
   * Parse score from PDF text
   */
  parseScoreFromText(text, scoreType = 'overall') {
    try {
      if (!text) return 0;

      // Look for score patterns like "8.5/10" or "Score: 8.5"
      const patterns = [
        new RegExp(`${scoreType}.*?(\\d+\\.?\\d*)\\s*(?:/10)?`, 'i'),
        new RegExp(`(\\d+\\.?\\d*)\\s*(?:/10)?.*?${scoreType}`, 'i'),
        new RegExp(`${scoreType}\\s*(?:Score)?\\s*:?\\s*(\\d+\\.?\\d*)`, 'i')
      ];

      for (const pattern of patterns) {
        const match = text.match(pattern);
        if (match && match[1]) {
          const score = parseFloat(match[1]);
          return Math.min(10, Math.max(0, score));
        }
      }

      return 0;
    } catch (error) {
      console.error('Error parsing score:', error);
      return 0;
    }
  }

  /**
   * Get average score from all user reports
   */
  async getAverageScore(username) {
    try {
      const Report = require('./models/Report');
      
      const stats = await Report.aggregate([
        { $match: { username: username, status: 'completed' } },
        {
          $group: {
            _id: null,
            avgScore: { $avg: '$overallScore' }
          }
        }
      ]);

      return stats[0]?.avgScore || 0;
    } catch (error) {
      console.error('Error calculating average score:', error);
      return 0;
    }
  }

  /**
   * Get best score from all user reports
   */
  async getBestScore(username) {
    try {
      const Report = require('./models/Report');
      
      const bestReport = await Report.findOne({ 
        username: username, 
        status: 'completed' 
      }).sort({ overallScore: -1 }).lean();

      return bestReport?.overallScore || 0;
    } catch (error) {
      console.error('Error getting best score:', error);
      return 0;
    }
  }

  /**
   * Get report statistics
   */
  async getReportStats(username) {
    try {
      const Report = require('./models/Report');
      
      const stats = await Report.aggregate([
        { $match: { username: username, status: 'completed' } },
        {
          $group: {
            _id: null,
            totalReports: { $sum: 1 },
            avgScore: { $avg: '$overallScore' },
            maxScore: { $max: '$overallScore' },
            minScore: { $min: '$overallScore' }
          }
        }
      ]);

      const data = stats[0] || {
        totalReports: 0,
        avgScore: 0,
        maxScore: 0,
        minScore: 0
      };

      return {
        totalReports: data.totalReports,
        averageScore: Math.round(data.avgScore || 0),
        bestScore: Math.round(data.maxScore || 0),
        worstScore: Math.round(data.minScore || 0)
      };
    } catch (error) {
      console.error('Error getting report stats:', error);
      return {
        totalReports: 0,
        averageScore: 0,
        bestScore: 0,
        worstScore: 0
      };
    }
  }
}

module.exports = PDFReportParser;
