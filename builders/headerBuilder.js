const { Paragraph, TextRun } = require('docx');
const { StyleHelpers } = require('./styles');

class HeaderBuilder {
  /**
   * Creates document header with metadata
   * @param {Object} metadata - Document metadata
   * @returns {Array} Array of header paragraph objects
   */
  static createDocumentHeader(metadata) {
    const elements = [];

    // Document title
    const technologyNames = metadata.technologies ? metadata.technologies.join(', ') : 'Selected Technologies';
    const title = `Prerequisite Document – ${technologyNames}`;
    
    elements.push(StyleHelpers.createHeading(title, 1));

    // Version and date
    elements.push(StyleHelpers.createHeaderText(`Version: ${metadata.version || '1.0'}`));
    elements.push(StyleHelpers.createHeaderText(`Date: ${metadata.date || new Date().toLocaleDateString('en-GB')}`));

    // Author information
    elements.push(StyleHelpers.createHeaderText(`Prepared by (Author): ${metadata.author || 'Not specified'}, ${metadata.authorRole || 'Not specified'}`));

    // Client information
    elements.push(StyleHelpers.createHeaderText(`Prepared for (Client Name): ${metadata.customerName || 'Not specified'}`));

    // Company information
    if (metadata.companyAddress) {
      elements.push(StyleHelpers.createHeaderText(`Company Address: ${metadata.companyAddress}`));
    }

    if (metadata.contactInfo) {
      elements.push(StyleHelpers.createHeaderText(`Contact Info: ${metadata.contactInfo}`));
    }

    // Add spacing after header
    elements.push(new Paragraph({ children: [new TextRun({ text: '' })] }));

    return elements;
  }

  /**
   * Creates document history section
   * @param {Array} historyData - Array of document history entries
   * @returns {Array} Array of document elements
   */
  static createDocumentHistorySection(historyData) {
    const elements = [];

    // Section heading
    elements.push(StyleHelpers.createHeading('Document History', 2));

    // Add document history table
    if (historyData && Array.isArray(historyData) && historyData.length > 0) {
      const TableBuilder = require('./tableBuilder');
      const table = TableBuilder.createDocumentHistoryTable(historyData);
      elements.push(table);
    } else {
      elements.push(StyleHelpers.createBodyText('No document history available.'));
    }

    // Add spacing after section
    elements.push(new Paragraph({ children: [new TextRun({ text: '' })] }));

    return elements;
  }

  /**
   * Creates contacts section
   * @param {Array} contactsData - Array of contact entries
   * @returns {Array} Array of document elements
   */
  static createContactsSection(contactsData) {
    const elements = [];

    // Section heading
    elements.push(StyleHelpers.createHeading('Contacts', 2));

    // Add contacts table
    if (contactsData && Array.isArray(contactsData) && contactsData.length > 0) {
      const TableBuilder = require('./tableBuilder');
      const table = TableBuilder.createContactsTable(contactsData);
      elements.push(table);
    } else {
      elements.push(StyleHelpers.createBodyText('No contact information available.'));
    }

    // Add spacing after section
    elements.push(new Paragraph({ children: [new TextRun({ text: '' })] }));

    return elements;
  }

  /**
   * Creates table of contents (placeholder for future enhancement)
   * @param {Array} sections - Array of section titles
   * @returns {Array} Array of document elements
   */
  static createTableOfContents(sections) {
    const elements = [];

    // Section heading
    elements.push(StyleHelpers.createHeading('Table of Contents', 2));

    // Add section list
    if (sections && Array.isArray(sections) && sections.length > 0) {
      const bulletList = sections.map((section, index) => 
        StyleHelpers.createBulletItem(`${index + 1}. ${section}`)
      );
      elements.push(...bulletList);
    } else {
      elements.push(StyleHelpers.createBodyText('No sections available.'));
    }

    // Add spacing after section
    elements.push(new Paragraph({ children: [new TextRun({ text: '' })] }));

    return elements;
  }

  /**
   * Creates executive summary section
   * @param {Object} summaryData - Summary data
   * @returns {Array} Array of document elements
   */
  static createExecutiveSummary(summaryData) {
    const elements = [];

    // Section heading
    elements.push(StyleHelpers.createHeading('Executive Summary', 2));

    // Add summary content
    if (summaryData && summaryData.content) {
      elements.push(StyleHelpers.createBodyText(summaryData.content));
    } else {
      elements.push(StyleHelpers.createBodyText(
        'This document outlines the prerequisites and requirements for deploying the selected Microsoft security technologies. ' +
        'All requirements must be met before proceeding with the implementation to ensure successful deployment and optimal performance.'
      ));
    }

    // Add key points if available
    if (summaryData && summaryData.keyPoints && Array.isArray(summaryData.keyPoints)) {
      elements.push(StyleHelpers.createBodyText('Key Points:'));
      const bulletList = summaryData.keyPoints.map(point => 
        StyleHelpers.createBulletItem(point)
      );
      elements.push(...bulletList);
    }

    // Add spacing after section
    elements.push(new Paragraph({ children: [new TextRun({ text: '' })] }));

    return elements;
  }

  /**
   * Creates document footer information (for future enhancement)
   * @param {Object} footerData - Footer data
   * @returns {Array} Array of document elements
   */
  static createDocumentFooter(footerData) {
    const elements = [];

    // Add page break before footer
    const { PageBreak } = require('docx');
    elements.push(new PageBreak());

    // Footer content
    elements.push(StyleHelpers.createHeading('Document Information', 2));

    if (footerData && footerData.generatedAt) {
      elements.push(StyleHelpers.createBodyText(`Generated: ${footerData.generatedAt}`));
    }

    if (footerData && footerData.generator) {
      elements.push(StyleHelpers.createBodyText(`Generated by: ${footerData.generator}`));
    }

    if (footerData && footerData.version) {
      elements.push(StyleHelpers.createBodyText(`Generator Version: ${footerData.version}`));
    }

    return elements;
  }

  /**
   * Creates a complete document header with all sections
   * @param {Object} data - Complete document data
   * @returns {Array} Array of all header elements
   */
  static createCompleteHeader(data) {
    const elements = [];

    // Document header
    if (data.metadata) {
      elements.push(...this.createDocumentHeader(data.metadata));
    }

    // Document history
    if (data.documentHistory) {
      elements.push(...this.createDocumentHistorySection(data.documentHistory));
    }

    // Contacts
    if (data.contacts) {
      elements.push(...this.createContactsSection(data.contacts));
    }

    // Executive summary (optional)
    if (data.executiveSummary) {
      elements.push(...this.createExecutiveSummary(data.executiveSummary));
    }

    return elements;
  }

  /**
   * Validates header data
   * @param {Object} data - Header data to validate
   * @returns {Object} Validation result
   */
  static validateHeaderData(data) {
    const errors = [];

    if (!data.metadata) {
      errors.push('Missing metadata');
    } else {
      if (!data.metadata.customerName) {
        errors.push('Missing customer name in metadata');
      }
      if (!data.metadata.technologies || !Array.isArray(data.metadata.technologies)) {
        errors.push('Missing or invalid technologies in metadata');
      }
      if (!data.metadata.author) {
        errors.push('Missing author in metadata');
      }
    }

    return {
      isValid: errors.length === 0,
      errors: errors
    };
  }
}

module.exports = HeaderBuilder;
