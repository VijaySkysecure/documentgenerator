const { 
  AlignmentType, 
  BorderStyle, 
  WidthType,
  HeightType,
  TableCellMargin,
  VerticalAlign,
  ShadingType
} = require('docx');

// Document Styles Configuration
const DocumentStyles = {
  // Font configurations
  fonts: {
    calibri: 'Calibri',
    calibriLight: 'Calibri Light'
  },

  // Font sizes (in half-points)
  sizes: {
    heading1: 28, // 14pt
    heading2: 24, // 12pt
    body: 22,     // 11pt
    small: 20     // 10pt
  },

  // Colors (hex without #)
  colors: {
    blueAccent: '305496', // Blue, Accent 1, Darker 25%
    white: 'FFFFFF',
    black: '000000',
    lightGray: 'F2F2F2'
  },

  // Heading styles
  heading1: {
    font: 'Calibri',
    size: 28, // 14pt
    color: '305496',
    bold: true,
    alignment: AlignmentType.LEFT,
    spacing: {
      before: 240, // 12pt
      after: 120   // 6pt
    }
  },

  heading2: {
    font: 'Calibri',
    size: 24, // 12pt
    color: '305496',
    bold: true,
    alignment: AlignmentType.LEFT,
    spacing: {
      before: 200, // 10pt
      after: 100   // 5pt
    }
  },

  // Body text styles
  bodyText: {
    font: 'Calibri',
    size: 22, // 11pt
    color: '000000',
    alignment: AlignmentType.LEFT,
    spacing: {
      line: 360, // 1.5 line spacing (22 * 1.5 * 10)
      after: 120 // 6pt
    }
  },

  // Table styles
  tableHeader: {
    font: 'Calibri',
    size: 22, // 11pt
    color: 'FFFFFF',
    bold: true,
    alignment: AlignmentType.CENTER,
    shading: {
      type: ShadingType.SOLID,
      color: '305496'
    }
  },

  tableCell: {
    font: 'Calibri',
    size: 22, // 11pt
    color: '000000',
    alignment: AlignmentType.LEFT,
    verticalAlign: VerticalAlign.TOP
  },

  // Border configurations
  borders: {
    all: {
      top: { style: BorderStyle.SINGLE, size: 1, color: '000000' },
      bottom: { style: BorderStyle.SINGLE, size: 1, color: '000000' },
      left: { style: BorderStyle.SINGLE, size: 1, color: '000000' },
      right: { style: BorderStyle.SINGLE, size: 1, color: '000000' }
    },
    table: {
      top: { style: BorderStyle.SINGLE, size: 1, color: '000000' },
      bottom: { style: BorderStyle.SINGLE, size: 1, color: '000000' },
      left: { style: BorderStyle.SINGLE, size: 1, color: '000000' },
      right: { style: BorderStyle.SINGLE, size: 1, color: '000000' },
      insideHorizontal: { style: BorderStyle.SINGLE, size: 1, color: '000000' },
      insideVertical: { style: BorderStyle.SINGLE, size: 1, color: '000000' }
    }
  },

  // Table configurations
  table: {
    width: {
      size: 100,
      type: WidthType.PERCENTAGE
    },
    margins: {
      top: 100,    // 5pt
      bottom: 100, // 5pt
      left: 100,   // 5pt
      right: 100   // 5pt
    },
    cellMargins: {
      top: 100,    // 5pt
      bottom: 100, // 5pt
      left: 100,   // 5pt
      right: 100   // 5pt
    }
  },

  // List styles
  bulletList: {
    font: 'Calibri',
    size: 22, // 11pt
    color: '000000',
    alignment: AlignmentType.LEFT,
    spacing: {
      line: 360, // 1.5 line spacing
      after: 60  // 3pt
    }
  },

  // Header styles
  documentHeader: {
    font: 'Calibri',
    size: 22, // 11pt
    color: '000000',
    alignment: AlignmentType.LEFT,
    spacing: {
      after: 120 // 6pt
    }
  }
};

// Helper functions for creating styled elements
const StyleHelpers = {
  // Create paragraph with specific style
  createStyledParagraph(text, style, options = {}) {
    const { Paragraph, TextRun } = require('docx');
    
    return new Paragraph({
      children: [
        new TextRun({
          text: text,
          font: style.font,
          size: style.size,
          color: style.color,
          bold: style.bold || false,
          italics: style.italics || false
        })
      ],
      alignment: style.alignment,
      spacing: style.spacing,
      ...options
    });
  },

  // Create heading paragraph
  createHeading(text, level = 1) {
    const style = level === 1 ? DocumentStyles.heading1 : DocumentStyles.heading2;
    return StyleHelpers.createStyledParagraph(text, style);
  },

  // Create body text paragraph
  createBodyText(text, options = {}) {
    return StyleHelpers.createStyledParagraph(text, DocumentStyles.bodyText, options);
  },

  // Create header text paragraph
  createHeaderText(text, options = {}) {
    return StyleHelpers.createStyledParagraph(text, DocumentStyles.documentHeader, options);
  },

  // Create bullet list item
  createBulletItem(text, options = {}) {
    const { Paragraph, TextRun } = require('docx');
    
    return new Paragraph({
      children: [
        new TextRun({
          text: `• ${text}`,
          font: DocumentStyles.bulletList.font,
          size: DocumentStyles.bulletList.size,
          color: DocumentStyles.bulletList.color
        })
      ],
      alignment: DocumentStyles.bulletList.alignment,
      spacing: DocumentStyles.bulletList.spacing,
      indent: {
        left: 360 // 18pt indent
      },
      ...options
    });
  },

  // Create sub-bullet item
  createSubBulletItem(text, options = {}) {
    const { Paragraph, TextRun } = require('docx');
    
    return new Paragraph({
      children: [
        new TextRun({
          text: `  - ${text}`,
          font: DocumentStyles.bulletList.font,
          size: DocumentStyles.bulletList.size,
          color: DocumentStyles.bulletList.color
        })
      ],
      alignment: DocumentStyles.bulletList.alignment,
      spacing: DocumentStyles.bulletList.spacing,
      indent: {
        left: 720 // 36pt indent
      },
      ...options
    });
  },

  // Create checkmark or X mark
  createStatusMark(isSupported) {
    return isSupported ? '✓' : '✗';
  },

  // Get table border configuration
  getTableBorders() {
    return DocumentStyles.borders.table;
  },

  // Get table width configuration
  getTableWidth() {
    return DocumentStyles.table.width;
  },

  // Get table margins
  getTableMargins() {
    return DocumentStyles.table.margins;
  },

  // Get cell margins
  getCellMargins() {
    return DocumentStyles.table.cellMargins;
  }
};

module.exports = {
  DocumentStyles,
  StyleHelpers
};
