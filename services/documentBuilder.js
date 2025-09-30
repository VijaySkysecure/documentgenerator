const { Document, Packer, Paragraph, TextRun } = require('docx');
const fs = require('fs').promises;
const path = require('path');
const logger = require('../utils/logger');
const { DocumentGenerationError, FileSystemError } = require('../utils/validator');
const HeaderBuilder = require('../builders/headerBuilder');
const SectionBuilder = require('../builders/sectionBuilder');

class DocumentBuilder {
  constructor(jsonData) {
    this.data = jsonData;
    this.outputDir = process.env.OUTPUT_FOLDER || './output';
  }

  /**
   * Main method to build the complete document
   * @returns {Object} Document generation result
   */
  async build() {
    try {
      logger.info('Starting document generation', {
        customerName: this.data.metadata?.customerName,
        technologies: this.data.metadata?.technologies
      });

      // Validate input data
      this.validateData();

      // Create document sections
      const documentSections = this.createDocumentSections();

      // Create Word document
      const doc = new Document({
        sections: documentSections
      });

      // Generate file name
      const fileName = this.generateFileName();
      const filePath = path.join(this.outputDir, fileName);

      // Ensure output directory exists
      await this.ensureOutputDirectory();

      // Generate document buffer
      const buffer = await Packer.toBuffer(doc);

      // Write file to disk
      await fs.writeFile(filePath, buffer);

      logger.info('Document generated successfully', {
        fileName: fileName,
        fileSize: buffer.length,
        filePath: filePath
      });

      return {
        fileName: fileName,
        filePath: filePath,
        buffer: buffer,
        size: buffer.length
      };

    } catch (error) {
      logger.error('Document generation failed', {
        error: error.message,
        stack: error.stack
      });

      if (error instanceof DocumentGenerationError || error instanceof FileSystemError) {
        throw error;
      }

      throw new DocumentGenerationError(
        `Failed to generate document: ${error.message}`,
        { originalError: error.message }
      );
    }
  }

  /**
   * Validates the input data structure
   */
  validateData() {
    if (!this.data) {
      throw new DocumentGenerationError('No data provided for document generation');
    }

    if (!this.data.metadata) {
      throw new DocumentGenerationError('Missing metadata in document data');
    }

    if (!this.data.metadata.customerName) {
      throw new DocumentGenerationError('Missing customer name in metadata');
    }

    if (!this.data.metadata.technologies || !Array.isArray(this.data.metadata.technologies)) {
      throw new DocumentGenerationError('Missing or invalid technologies in metadata');
    }

    if (!this.data.technologies || typeof this.data.technologies !== 'object') {
      throw new DocumentGenerationError('Missing or invalid technologies data');
    }

    // Validate each technology has required data
    for (const techName of this.data.metadata.technologies) {
      if (!this.data.technologies[techName]) {
        throw new DocumentGenerationError(`Missing data for technology: ${techName}`);
      }

      const techData = this.data.technologies[techName];
      if (!techData.introduction) {
        throw new DocumentGenerationError(`Missing introduction for technology: ${techName}`);
      }
    }
  }

  /**
   * Creates all document sections
   * @returns {Array} Array of document sections
   */
  createDocumentSections() {
    const { SectionType } = require('docx');
    
    const children = [];

    // Create header sections
    children.push(...this.createHeaderSections());

    // Create technology sections
    children.push(...this.createTechnologySections());

    // Create document section with proper structure
    const section = {
      properties: {
        page: {
          margin: {
            top: 1440,    // 1 inch
            right: 1440,  // 1 inch
            bottom: 1440, // 1 inch
            left: 1440    // 1 inch
          }
        }
      },
      children: children
    };

    return [section];
  }

  /**
   * Creates header sections (document header, history, contacts)
   * @returns {Array} Array of header elements
   */
  createHeaderSections() {
    const elements = [];

    // Document header
    if (this.data.metadata) {
      elements.push(...HeaderBuilder.createDocumentHeader(this.data.metadata));
    }

    // Document history
    if (this.data.documentHistory) {
      elements.push(...HeaderBuilder.createDocumentHistorySection(this.data.documentHistory));
    }

    // Contacts
    if (this.data.contacts) {
      elements.push(...HeaderBuilder.createContactsSection(this.data.contacts));
    }

    return elements;
  }

  /**
   * Creates technology-specific sections
   * @returns {Array} Array of technology section elements
   */
  createTechnologySections() {
    const elements = [];

    if (!this.data.metadata.technologies || !this.data.technologies) {
      return elements;
    }

    // Create sections for each technology
    this.data.metadata.technologies.forEach((techName, index) => {
      const techData = this.data.technologies[techName];
      
      if (!techData) {
        logger.warn(`No data found for technology: ${techName}`);
        return;
      }

      // Add technology heading
      elements.push(SectionBuilder.createSection(
        `${techName} Prerequisites`,
        `This section outlines the prerequisites and requirements for deploying ${techName}.`,
        1
      ));

      // Add technology-specific sections
      const techSections = SectionBuilder.createTechnologySpecificSections(techName, techData);
      elements.push(...techSections);

      // Add page break between technologies (except for the last one)
      if (index < this.data.metadata.technologies.length - 1) {
        elements.push(SectionBuilder.createPageBreak());
      }
    });

    return elements;
  }

  /**
   * Generates a unique file name for the document
   * @returns {string} Generated file name
   */
  generateFileName() {
    const timestamp = Date.now();
    const customerName = this.data.metadata.customerName
      .replace(/[^a-zA-Z0-9]/g, '_')
      .substring(0, 20);
    
    const techCount = this.data.metadata.technologies.length;
    const techSuffix = techCount > 1 ? `_${techCount}Techs` : '';
    
    return `HLD_${customerName}${techSuffix}_${timestamp}.docx`;
  }

  /**
   * Ensures the output directory exists
   */
  async ensureOutputDirectory() {
    try {
      await fs.access(this.outputDir);
    } catch (error) {
      if (error.code === 'ENOENT') {
        await fs.mkdir(this.outputDir, { recursive: true });
        logger.info('Created output directory', { outputDir: this.outputDir });
      } else {
        throw new FileSystemError(
          `Failed to access output directory: ${error.message}`,
          { outputDir: this.outputDir }
        );
      }
    }
  }

  /**
   * Cleans up old files (optional utility method)
   * @param {number} maxAgeHours - Maximum age of files in hours
   */
  async cleanupOldFiles(maxAgeHours = 24) {
    try {
      const files = await fs.readdir(this.outputDir);
      const now = Date.now();
      const maxAge = maxAgeHours * 60 * 60 * 1000; // Convert to milliseconds

      for (const file of files) {
        if (file.endsWith('.docx')) {
          const filePath = path.join(this.outputDir, file);
          const stats = await fs.stat(filePath);
          
          if (now - stats.mtime.getTime() > maxAge) {
            await fs.unlink(filePath);
            logger.info('Deleted old file', { fileName: file });
          }
        }
      }
    } catch (error) {
      logger.warn('Failed to cleanup old files', { error: error.message });
    }
  }

  /**
   * Gets document statistics
   * @returns {Object} Document statistics
   */
  getDocumentStats() {
    const stats = {
      technologies: this.data.metadata?.technologies?.length || 0,
      totalSections: 0,
      totalTables: 0,
      estimatedPages: 0
    };

    // Count sections and tables
    if (this.data.technologies) {
      Object.values(this.data.technologies).forEach(techData => {
        // Count sections (introduction, licensing, accounts, technical, network, additional, conclusion)
        stats.totalSections += 7;
        
        // Count tables (OS compatibility, network ports)
        if (techData.technicalRequirements?.operatingSystems) {
          stats.totalTables++;
        }
        if (techData.networkRequirements?.ports) {
          stats.totalTables++;
        }
      });
    }

    // Add header sections and tables
    stats.totalSections += 3; // Document header, history, contacts
    stats.totalTables += 2;   // Document history, contacts

    // Estimate pages (rough calculation: 1 page per 2-3 sections)
    stats.estimatedPages = Math.ceil(stats.totalSections / 2.5);

    return stats;
  }
}

/**
 * Factory function to create and build a document
 * @param {Object} jsonData - Document data from Azure AI Foundry
 * @returns {Object} Document generation result
 */
async function buildDocument(jsonData) {
  const builder = new DocumentBuilder(jsonData);
  return await builder.build();
}

module.exports = {
  DocumentBuilder,
  buildDocument
};
