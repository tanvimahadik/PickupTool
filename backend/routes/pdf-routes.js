/**
 * PDF Routes for MongoDB GridFS
 * Handles PDF upload, download, and management
 */

const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');
const {
  uploadPDFToMongo,
  downloadPDFFromMongo,
  getPDFMetadata,
  getUserPDFs,
  deletePDFFromMongo
} = require('../utils/gridfs-handler');

// Get all PDFs for logged-in user
router.get('/api/user-pdfs', async (req, res) => {
  try {
    if (!req.session.loggedIn) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const username = req.session.username;
    console.log(`📋 Fetching PDFs for user: ${username}`);

    const pdfs = await getUserPDFs(username);

    res.json({
      success: true,
      pdfs: pdfs.map(pdf => ({
        id: pdf._id,
        gridfsId: pdf.gridfsId,
        filename: pdf.filename,
        fileSize: pdf.formattedSize,
        reportType: pdf.reportType,
        domain: pdf.domain,
        generatedAt: pdf.generatedAt,
        downloadCount: pdf.downloadCount
      }))
    });
  } catch (error) {
    console.error('❌ Error fetching user PDFs:', error.message);
    res.status(500).json({ error: error.message });
  }
});

// Download PDF from MongoDB
router.get('/api/download-pdf/:gridfsId', async (req, res) => {
  try {
    const { gridfsId } = req.params;

    if (!req.session.loggedIn) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    console.log(`📥 Download request for PDF: ${gridfsId}`);

    // Verify user owns this PDF
    const pdfMetadata = await getPDFMetadata(gridfsId);
    if (pdfMetadata.username !== req.session.username) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Download from MongoDB
    await downloadPDFFromMongo(gridfsId, res);
  } catch (error) {
    console.error('❌ Error downloading PDF:', error.message);
    res.status(500).json({ error: error.message });
  }
});

// Upload PDF to MongoDB (called after PDF generation)
router.post('/api/upload-pdf', async (req, res) => {
  try {
    if (!req.session.loggedIn) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { filePath, filename, sessionId, metadata } = req.body;
    const username = req.session.username;

    if (!filePath || !filename) {
      return res.status(400).json({ error: 'Missing filePath or filename' });
    }

    console.log(`📤 Upload request for PDF: ${filename}`);

    // Check if file exists
    if (!fs.existsSync(filePath)) {
      return res.status(400).json({ error: 'File not found' });
    }

    // Upload to MongoDB
    const result = await uploadPDFToMongo(filePath, filename, username, sessionId, metadata);

    res.json({
      success: true,
      ...result
    });
  } catch (error) {
    console.error('❌ Error uploading PDF:', error.message);
    res.status(500).json({ error: error.message });
  }
});

// Delete PDF from MongoDB
router.delete('/api/delete-pdf/:gridfsId', async (req, res) => {
  try {
    if (!req.session.loggedIn) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { gridfsId } = req.params;

    // Verify user owns this PDF
    const pdfMetadata = await getPDFMetadata(gridfsId);
    if (pdfMetadata.username !== req.session.username) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Delete from MongoDB
    const result = await deletePDFFromMongo(gridfsId);

    res.json(result);
  } catch (error) {
    console.error('❌ Error deleting PDF:', error.message);
    res.status(500).json({ error: error.message });
  }
});

// Get PDF metadata
router.get('/api/pdf-metadata/:gridfsId', async (req, res) => {
  try {
    const { gridfsId } = req.params;

    const metadata = await getPDFMetadata(gridfsId);

    res.json({
      success: true,
      metadata
    });
  } catch (error) {
    console.error('❌ Error getting PDF metadata:', error.message);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
