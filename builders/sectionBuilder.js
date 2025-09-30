const { Paragraph, TextRun } = require('docx');
const { StyleHelpers } = require('./styles');
const TableBuilder = require('./tableBuilder');

class SectionBuilder {
  /**
   * Creates a section with heading and content
   * @param {string} title - Section title
   * @param {string|Array} content - Section content (string or array of paragraphs)
   * @param {number} level - Heading level (1 or 2)
   * @returns {Array} Array of paragraph objects
   */
  static createSection(title, content, level = 2) {
    const elements = [];

    // Add section heading
    elements.push(StyleHelpers.createHeading(title, level));

    // Add content
    if (typeof content === 'string') {
      elements.push(StyleHelpers.createBodyText(content));
    } else if (Array.isArray(content)) {
      content.forEach(item => {
        if (typeof item === 'string') {
          elements.push(StyleHelpers.createBodyText(item));
        } else {
          elements.push(item);
        }
      });
    }

    return elements;
  }

  /**
   * Creates a bullet list from array of items
   * @param {Array} items - Array of list items
   * @param {Object} options - Additional options
   * @returns {Array} Array of paragraph objects
   */
  static createBulletList(items, options = {}) {
    if (!Array.isArray(items)) {
      return [StyleHelpers.createBodyText('Invalid list data provided')];
    }

    return items.map(item => {
      if (typeof item === 'string') {
        return StyleHelpers.createBulletItem(item, options);
      } else if (typeof item === 'object' && item.text) {
        return StyleHelpers.createBulletItem(item.text, { ...options, ...item.options });
      }
      return StyleHelpers.createBulletItem(String(item), options);
    });
  }

  /**
   * Creates a sub-bullet list from array of items
   * @param {Array} items - Array of sub-list items
   * @param {Object} options - Additional options
   * @returns {Array} Array of paragraph objects
   */
  static createSubBulletList(items, options = {}) {
    if (!Array.isArray(items)) {
      return [StyleHelpers.createBodyText('Invalid sub-list data provided')];
    }

    return items.map(item => {
      if (typeof item === 'string') {
        return StyleHelpers.createSubBulletItem(item, options);
      } else if (typeof item === 'object' && item.text) {
        return StyleHelpers.createSubBulletItem(item.text, { ...options, ...item.options });
      }
      return StyleHelpers.createSubBulletItem(String(item), options);
    });
  }

  /**
   * Creates Operating System Compatibility section with table
   * @param {Array} osData - Array of OS compatibility data
   * @returns {Array} Array of document elements
   */
  static createOSCompatibilitySection(osData) {
    const elements = [];

    // Add section heading
    elements.push(StyleHelpers.createHeading('Operating System Compatibility', 2));

    // Add introductory text
    elements.push(StyleHelpers.createBodyText(
      'The following table outlines the supported operating systems and their compatibility with the solution:'
    ));

    // Add OS compatibility table
    if (osData && Array.isArray(osData) && osData.length > 0) {
      const table = TableBuilder.createOSCompatibilityTable(osData);
      elements.push(table);
    } else {
      elements.push(StyleHelpers.createBodyText('No operating system compatibility data available.'));
    }

    return elements;
  }

  /**
   * Creates Network Ports section with table
   * @param {Array} portsData - Array of network port data
   * @returns {Array} Array of document elements
   */
  static createNetworkPortsSection(portsData) {
    const elements = [];

    // Add section heading
    elements.push(StyleHelpers.createHeading('Network Ports and Protocols', 2));

    // Add introductory text
    elements.push(StyleHelpers.createBodyText(
      'The following ports and protocols are required for proper communication:'
    ));

    // Add ports table
    if (portsData && Array.isArray(portsData) && portsData.length > 0) {
      const table = TableBuilder.createPortsTable(portsData);
      elements.push(table);
    } else {
      elements.push(StyleHelpers.createBodyText('No network port information available.'));
    }

    return elements;
  }

  /**
   * Creates Technical Requirements section
   * @param {Object} techRequirements - Technical requirements data
   * @returns {Array} Array of document elements
   */
  static createTechnicalRequirementsSection(techRequirements) {
    const elements = [];

    // Add section heading
    elements.push(StyleHelpers.createHeading('Technical Requirements', 2));

    // Add .NET Framework requirements
    if (techRequirements.framework) {
      elements.push(StyleHelpers.createBodyText(
        `.NET Framework Requirements: ${techRequirements.framework}`
      ));
    }

    // Add hardware requirements
    if (techRequirements.hardware) {
      elements.push(StyleHelpers.createBodyText(
        `Hardware Requirements: ${techRequirements.hardware}`
      ));
    }

    // Add browser compatibility
    if (techRequirements.browsers) {
      elements.push(StyleHelpers.createBodyText(
        `Browser Compatibility: ${techRequirements.browsers}`
      ));
    }

    // Add OS compatibility table if available
    if (techRequirements.operatingSystems && Array.isArray(techRequirements.operatingSystems)) {
      const osSection = this.createOSCompatibilitySection(techRequirements.operatingSystems);
      elements.push(...osSection.slice(1)); // Skip the heading as we already have one
    }

    return elements;
  }

  /**
   * Creates Network Requirements section
   * @param {Object} networkRequirements - Network requirements data
   * @returns {Array} Array of document elements
   */
  static createNetworkRequirementsSection(networkRequirements) {
    const elements = [];

    // Add section heading
    elements.push(StyleHelpers.createHeading('Network and Firewall Requirements', 2));

    // Add ports table if available
    if (networkRequirements.ports && Array.isArray(networkRequirements.ports)) {
      const portsSection = this.createNetworkPortsSection(networkRequirements.ports);
      elements.push(...portsSection.slice(1)); // Skip the heading as we already have one
    }

    // Add cloud endpoints
    if (networkRequirements.endpoints && Array.isArray(networkRequirements.endpoints)) {
      elements.push(StyleHelpers.createBodyText('Cloud Endpoints:'));
      const endpointList = networkRequirements.endpoints.map(endpoint => 
        StyleHelpers.createBulletItem(endpoint)
      );
      elements.push(...endpointList);
    }

    // Add Network Name Resolution information
    if (networkRequirements.nnr) {
      elements.push(StyleHelpers.createBodyText(
        `Network Name Resolution: ${networkRequirements.nnr}`
      ));
    }

    return elements;
  }

  /**
   * Creates Additional Considerations section
   * @param {Array} considerations - Array of consideration items
   * @returns {Array} Array of document elements
   */
  static createAdditionalConsiderationsSection(considerations) {
    const elements = [];

    // Add section heading
    elements.push(StyleHelpers.createHeading('Additional Considerations', 2));

    // Add considerations as bullet list
    if (considerations && Array.isArray(considerations) && considerations.length > 0) {
      const bulletList = this.createBulletList(considerations);
      elements.push(...bulletList);
    } else {
      elements.push(StyleHelpers.createBodyText('No additional considerations specified.'));
    }

    return elements;
  }

  /**
   * Creates technology-specific sections based on technology type
   * @param {string} technologyName - Name of the technology
   * @param {Object} techData - Technology-specific data
   * @returns {Array} Array of document elements
   */
  static createTechnologySpecificSections(technologyName, techData) {
    const elements = [];

    // Common sections for all technologies
    elements.push(...this.createSection('Introduction', techData.introduction || 'No introduction available.'));
    elements.push(...this.createSection('Licensing Requirements', techData.licensing || 'No licensing information available.'));
    elements.push(...this.createSection('Accounts and Permissions', techData.accounts || 'No account information available.'));

    // Technical Requirements section
    if (techData.technicalRequirements) {
      elements.push(...this.createTechnicalRequirementsSection(techData.technicalRequirements));
    }

    // Network Requirements section
    if (techData.networkRequirements) {
      elements.push(...this.createNetworkRequirementsSection(techData.networkRequirements));
    }

    // Technology-specific sections
    switch (technologyName) {
      case 'Entra ID P2':
        if (techData.identityProtection) {
          elements.push(...this.createSection('Identity Protection', techData.identityProtection));
        }
        if (techData.pim) {
          elements.push(...this.createSection('Privileged Identity Management', techData.pim));
        }
        break;

      case 'Microsoft Defender for Identity':
        if (techData.sensorRequirements) {
          elements.push(...this.createSection('Sensor Requirements', techData.sensorRequirements));
        }
        if (techData.nnr) {
          elements.push(...this.createSection('Network Name Resolution', techData.nnr));
        }
        break;

      case 'Microsoft Defender for Cloud Apps':
        if (techData.casbConfiguration) {
          elements.push(...this.createSection('CASB Configuration', techData.casbConfiguration));
        }
        break;

      default:
        // Add any custom sections if they exist
        if (techData.customSections) {
          techData.customSections.forEach(section => {
            elements.push(...this.createSection(section.title, section.content));
          });
        }
    }

    // Additional Considerations section
    if (techData.additionalConsiderations) {
      elements.push(...this.createAdditionalConsiderationsSection(techData.additionalConsiderations));
    }

    // Conclusion section
    elements.push(...this.createSection('Conclusion', techData.conclusion || 'Deployment readiness assessment completed.'));

    return elements;
  }

  /**
   * Creates a multi-column layout section (for future enhancement)
   * @param {Array} columns - Array of column content
   * @param {Object} options - Layout options
   * @returns {Array} Array of document elements
   */
  static createMultiColumnSection(columns, options = {}) {
    // This is a placeholder for future multi-column layout implementation
    // For now, we'll just concatenate the columns
    const elements = [];
    
    columns.forEach((column, index) => {
      if (column.title) {
        elements.push(StyleHelpers.createHeading(column.title, 3));
      }
      if (column.content) {
        if (typeof column.content === 'string') {
          elements.push(StyleHelpers.createBodyText(column.content));
        } else if (Array.isArray(column.content)) {
          elements.push(...column.content);
        }
      }
    });

    return elements;
  }

  /**
   * Creates a page break
   * @returns {Object} Page break element
   */
  static createPageBreak() {
    const { PageBreak } = require('docx');
    return new PageBreak();
  }

  /**
   * Creates a line break
   * @returns {Object} Line break element
   */
  static createLineBreak() {
    const { LineBreak } = require('docx');
    return new LineBreak();
  }
}

module.exports = SectionBuilder;
