/**
 * GridFS Handler for MongoDB PDF Storage
 * Handles uploading and downloading PDFs from MongoDB
 */

const mongoose = require('mongoose');
const { GridFSBucket } = require('mongodb');
const fs = require('fs');
const path = require('path');
const PDFReport = require('../models/PDFReport');

let gridFSBucket;

// Initialize GridFS
function initGridFS(connection) {
  if (!gridFSBucket) {
    gridFSBucket = new GridFSBucket(connection.db, {
      bucketName: 'pdfs'
    });
    console.log('✅ GridFS initialized for PDF storage');
  }
  return gridFSBucket;
}

// Upload PDF to MongoDB GridFS
async function uploadPDFToMongo(filePath, filename, username, sessionId, metadata = {}) {
  try {
    if (!gridFSBucket) {
      throw new Error('GridFS not initialized');
    }

    console.log(`📤 Uploading PDF to MongoDB: ${filename}`);

    // Read file from disk
    const fileBuffer = fs.readFileSync(filePath);
    const fileSize = fileBuffer.length;

    // Upload to GridFS
    const uploadStream = gridFSBucket.openUploadStream(filename, {
      metadata: {
        username,
        sessionId,
        uploadedAt: new Date(),
        ...metadata
      }
    });

    return new Promise((resolve, reject) => {
      uploadStream.on('finish', async (file) => {
        console.log(`✅ PDF uploaded to MongoDB: ${filename} (${fileSize} bytes)`);

        // Save metadata to PDFReport collection
        try {
          const pdfReport = new PDFReport({
            username,
            sessionId,
            filename,
            gridfsId: file._id,
            fileSize,
            mimeType: 'application/pdf',
            reportType: metadata.reportType || 'Professional Report',
            domain: metadata.domain,
            summary: metadata.summary
          });

          await pdfReport.save();
          console.log(`✅ PDF metadata saved to MongoDB`);

          // Delete file from disk after uploading to MongoDB
          try {
            fs.unlinkSync(filePath);
            console.log(`🗑️  Deleted local file: ${filePath}`);
          } catch (err) {
            console.log(`⚠️  Could not delete local file: ${filePath}`);
          }

          resolve({
            success: true,
            gridfsId: file._id,
            filename,
            fileSize,
            message: 'PDF uploaded to MongoDB successfully'
          });
        } catch (error) {
          reject(error);
        }
      });

      uploadStream.on('error', (error) => {
        console.error(`❌ GridFS upload error: ${error.message}`);
        reject(error);
      });

      uploadStream.write(fileBuffer);
      uploadStream.end();
    });
  } catch (error) {
    console.error(`❌ Error uploading PDF to MongoDB: ${error.message}`);
    throw error;
  }
}

// Download PDF from MongoDB GridFS
async function downloadPDFFromMongo(gridfsId, res) {
  try {
    if (!gridFSBucket) {
      throw new Error('GridFS not initialized');
    }

    console.log(`📥 Downloading PDF from MongoDB: ${gridfsId}`);

    // Check if file exists
    const files = await gridFSBucket.find({ _id: gridfsId }).toArray();
    if (files.length === 0) {
      throw new Error('PDF not found in MongoDB');
    }

    const file = files[0];
    console.log(`✅ Found PDF: ${file.filename} (${file.length} bytes)`);

    // Set response headers
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${file.filename}"`);
    res.setHeader('Content-Length', file.length);

    // Download from GridFS
    const downloadStream = gridFSBucket.openDownloadStream(gridfsId);

    downloadStream.on('error', (error) => {
      console.error(`❌ GridFS download error: ${error.message}`);
      res.status(500).json({ error: 'Failed to download PDF' });
    });

    downloadStream.pipe(res);

    // Update download count
    try {
      await PDFReport.findOneAndUpdate(
        { gridfsId },
        {
          downloadCount: { $inc: 1 },
          lastDownloaded: new Date()
        }
      );
    } catch (err) {
      console.log(`⚠️  Could not update download count: ${err.message}`);
    }
  } catch (error) {
    console.error(`❌ Error downloading PDF from MongoDB: ${error.message}`);
    res.status(500).json({ error: error.message });
  }
}

// Get PDF metadata
async function getPDFMetadata(gridfsId) {
  try {
    const pdfReport = await PDFReport.findOne({ gridfsId });
    if (!pdfReport) {
      throw new Error('PDF metadata not found');
    }
    return pdfReport;
  } catch (error) {
    console.error(`❌ Error getting PDF metadata: ${error.message}`);
    throw error;
  }
}

// Get all PDFs for a user
async function getUserPDFs(username) {
  try {
    const pdfs = await PDFReport.find({ username })
      .sort({ generatedAt: -1 })
      .select('filename fileSize reportType domain generatedAt downloadCount');
    
    return pdfs;
  } catch (error) {
    console.error(`❌ Error getting user PDFs: ${error.message}`);
    throw error;
  }
}

// Delete PDF from MongoDB
async function deletePDFFromMongo(gridfsId) {
  try {
    if (!gridFSBucket) {
      throw new Error('GridFS not initialized');
    }

    console.log(`🗑️  Deleting PDF from MongoDB: ${gridfsId}`);

    // Delete from GridFS
    await gridFSBucket.delete(gridfsId);

    // Delete metadata
    await PDFReport.findOneAndDelete({ gridfsId });

    console.log(`✅ PDF deleted from MongoDB`);
    return { success: true, message: 'PDF deleted successfully' };
  } catch (error) {
    console.error(`❌ Error deleting PDF from MongoDB: ${error.message}`);
    throw error;
  }
}

module.exports = {
  initGridFS,
  uploadPDFToMongo,
  downloadPDFFromMongo,
  getPDFMetadata,
  getUserPDFs,
  deletePDFFromMongo
};
