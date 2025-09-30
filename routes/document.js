const express = require('express');
const path = require('path');
const fs = require('fs').promises;
const router = express.Router();

const logger = require('../utils/logger');
const validator = require('../utils/validator');
const aiFoundryService = require('../services/aiFoundry');
const { buildDocument } = require('../services/documentBuilder');
const { buildSimpleDocument } = require('../services/simpleDocumentBuilder');

// POST /api/document/generate
router.post('/generate', async (req, res) => {
  const startTime = Date.now();
  
  try {
    // Validate input
    const validationResult = validator.validateDocumentRequest(req.body);
    if (!validationResult.isValid) {
      return res.status(400).json({
        success: false,
        error: validationResult.error,
        code: 'VALIDATION_ERROR',
        details: validationResult.details
      });
    }

    const requestData = validationResult.data;
    logger.info('Document generation request received', {
      customerName: requestData.customerName,
      technologies: requestData.technologies,
      author: requestData.author
    });

    // Get content from Azure AI Foundry
    const aiContent = await aiFoundryService.extractContent(requestData);
    logger.info('AI content extracted successfully', {
      technologiesCount: Object.keys(aiContent.technologies || {}).length
    });

    // Generate document (using simple builder for now)
    const documentResult = await buildSimpleDocument(aiContent);
    logger.info('Document generated successfully', {
      fileName: documentResult.fileName,
      generationTimeMs: Date.now() - startTime
    });

    // Return success response
    res.json({
      success: true,
      message: 'Document generated successfully',
      fileName: documentResult.fileName,
      downloadUrl: `/api/document/download/${documentResult.fileName}`,
      generatedAt: new Date().toISOString()
    });

  } catch (error) {
    const errorCode = error.code || 'GENERATION_ERROR';
    const statusCode = error.statusCode || 500;
    
    logger.error('Document generation failed', {
      error: error.message,
      code: errorCode,
      generationTimeMs: Date.now() - startTime
    });

    res.status(statusCode).json({
      success: false,
      error: error.message,
      code: errorCode,
      timestamp: new Date().toISOString()
    });
  }
});

// GET /api/document/download/:fileName
router.get('/download/:fileName', async (req, res) => {
  try {
    const fileName = req.params.fileName;
    
    // Validate fileName to prevent directory traversal
    if (!validator.isValidFileName(fileName)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid file name',
        code: 'INVALID_FILENAME'
      });
    }

    const outputDir = process.env.OUTPUT_FOLDER || './output';
    const filePath = path.join(outputDir, fileName);

    // Check if file exists
    try {
      await fs.access(filePath);
    } catch (error) {
      return res.status(404).json({
        success: false,
        error: 'File not found',
        code: 'FILE_NOT_FOUND'
      });
    }

    // Set headers for file download
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
    res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
    
    // Stream file to client
    const fileBuffer = await fs.readFile(filePath);
    res.send(fileBuffer);

    logger.info('Document downloaded successfully', { fileName });

    // Optional: Delete file after download (uncomment if needed)
    // await fs.unlink(filePath);
    // logger.info('Document file deleted after download', { fileName });

  } catch (error) {
    logger.error('Document download failed', {
      error: error.message,
      fileName: req.params.fileName
    });

    res.status(500).json({
      success: false,
      error: 'Download failed',
      code: 'DOWNLOAD_ERROR'
    });
  }
});

// GET /api/document/list
router.get('/list', async (req, res) => {
  try {
    const outputDir = process.env.OUTPUT_FOLDER || './output';
    const files = await fs.readdir(outputDir);
    
    const documentFiles = files
      .filter(file => file.endsWith('.docx'))
      .map(file => ({
        fileName: file,
        downloadUrl: `/api/document/download/${file}`,
        createdAt: new Date().toISOString() // Note: This is simplified, you might want to get actual file stats
      }));

    res.json({
      success: true,
      documents: documentFiles,
      count: documentFiles.length
    });

  } catch (error) {
    logger.error('Failed to list documents', { error: error.message });
    
    res.status(500).json({
      success: false,
      error: 'Failed to list documents',
      code: 'LIST_ERROR'
    });
  }
});

module.exports = router;
