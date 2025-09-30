const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell } = require('docx');
const fs = require('fs').promises;
const path = require('path');
const logger = require('../utils/logger');
const { DocumentGenerationError } = require('../utils/validator');

class SimpleDocumentBuilder {
  constructor(jsonData) {
    this.data = jsonData;
    this.outputDir = process.env.OUTPUT_FOLDER || './output';
  }

  async build() {
    try {
      logger.info('Starting simple document generation', {
        customerName: this.data.metadata?.customerName,
        technologies: this.data.metadata?.technologies
      });

      // Create a simple document structure
      const children = [];

      // Document title
      const technologyNames = this.data.metadata.technologies ? 
        this.data.metadata.technologies.join(', ') : 'Selected Technologies';
      const title = `Prerequisite Document – ${technologyNames}`;
      
      children.push(new Paragraph({
        children: [
          new TextRun({
            text: title,
            bold: true,
            size: 32,
            color: "305496"
          })
        ]
      }));

      // Version and date
      children.push(new Paragraph({
        children: [
          new TextRun({
            text: `Version: ${this.data.metadata.version || '1.0'}`,
            size: 22
          })
        ]
      }));

      children.push(new Paragraph({
        children: [
          new TextRun({
            text: `Date: ${this.data.metadata.date || new Date().toLocaleDateString('en-GB')}`,
            size: 22
          })
        ]
      }));

      // Author information
      children.push(new Paragraph({
        children: [
          new TextRun({
            text: `Prepared by (Author): ${this.data.metadata.author || 'Not specified'}, ${this.data.metadata.authorRole || 'Not specified'}`,
            size: 22
          })
        ]
      }));

      // Client information
      children.push(new Paragraph({
        children: [
          new TextRun({
            text: `Prepared for (Client Name): ${this.data.metadata.customerName || 'Not specified'}`,
            size: 22
          })
        ]
      }));

      // Add some spacing
      children.push(new Paragraph({ children: [new TextRun({ text: "" })] }));

      // Document History section
      children.push(new Paragraph({
        children: [
          new TextRun({
            text: "Document History",
            bold: true,
            size: 24,
            color: "305496"
          })
        ]
      }));

      // Simple table for document history
      if (this.data.documentHistory && this.data.documentHistory.length > 0) {
        const tableRows = [
          new TableRow({
            children: [
              new TableCell({
                children: [new Paragraph({ children: [new TextRun({ text: "Version", bold: true, color: "FFFFFF" })] })],
                shading: { fill: "305496" }
              }),
              new TableCell({
                children: [new Paragraph({ children: [new TextRun({ text: "Name", bold: true, color: "FFFFFF" })] })],
                shading: { fill: "305496" }
              }),
              new TableCell({
                children: [new Paragraph({ children: [new TextRun({ text: "Role", bold: true, color: "FFFFFF" })] })],
                shading: { fill: "305496" }
              }),
              new TableCell({
                children: [new Paragraph({ children: [new TextRun({ text: "Review Date", bold: true, color: "FFFFFF" })] })],
                shading: { fill: "305496" }
              })
            ]
          })
        ];

        // Add data rows
        this.data.documentHistory.forEach(entry => {
          tableRows.push(new TableRow({
            children: [
              new TableCell({
                children: [new Paragraph({ children: [new TextRun({ text: entry.version || '' })] })]
              }),
              new TableCell({
                children: [new Paragraph({ children: [new TextRun({ text: entry.name || '' })] })]
              }),
              new TableCell({
                children: [new Paragraph({ children: [new TextRun({ text: entry.role || '' })] })]
              }),
              new TableCell({
                children: [new Paragraph({ children: [new TextRun({ text: entry.reviewDate || '' })] })]
              })
            ]
          }));
        });

        const table = new Table({
          rows: tableRows,
          width: { size: 100, type: "PERCENTAGE" }
        });

        children.push(table);
      }

      // Add some spacing
      children.push(new Paragraph({ children: [new TextRun({ text: "" })] }));

      // Technology sections
      if (this.data.metadata.technologies && this.data.technologies) {
        this.data.metadata.technologies.forEach(techName => {
          const techData = this.data.technologies[techName];
          if (techData) {
            // Technology heading
            children.push(new Paragraph({
              children: [
                new TextRun({
                  text: `${techName} Prerequisites`,
                  bold: true,
                  size: 28,
                  color: "305496"
                })
              ]
            }));

            // Introduction
            if (techData.introduction) {
              children.push(new Paragraph({
                children: [
                  new TextRun({
                    text: "Introduction",
                    bold: true,
                    size: 24,
                    color: "305496"
                  })
                ]
              }));

              children.push(new Paragraph({
                children: [
                  new TextRun({
                    text: techData.introduction,
                    size: 22
                  })
                ]
              }));
            }

            // Add some spacing
            children.push(new Paragraph({ children: [new TextRun({ text: "" })] }));
          }
        });
      }

      // Create the document
      const doc = new Document({
        sections: [{
          properties: {
            page: {
              margin: {
                top: 1440,
                right: 1440,
                bottom: 1440,
                left: 1440
              }
            }
          },
          children: children
        }]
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

      logger.info('Simple document generated successfully', {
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
      logger.error('Simple document generation failed', {
        error: error.message,
        stack: error.stack
      });

      throw new DocumentGenerationError(
        `Failed to generate simple document: ${error.message}`,
        { originalError: error.message }
      );
    }
  }

  generateFileName() {
    const timestamp = Date.now();
    const customerName = this.data.metadata.customerName
      .replace(/[^a-zA-Z0-9]/g, '_')
      .substring(0, 20);
    
    return `HLD_Simple_${customerName}_${timestamp}.docx`;
  }

  async ensureOutputDirectory() {
    try {
      await fs.access(this.outputDir);
    } catch (error) {
      if (error.code === 'ENOENT') {
        await fs.mkdir(this.outputDir, { recursive: true });
        logger.info('Created output directory', { outputDir: this.outputDir });
      } else {
        throw error;
      }
    }
  }
}

async function buildSimpleDocument(jsonData) {
  const builder = new SimpleDocumentBuilder(jsonData);
  return await builder.build();
}

module.exports = {
  SimpleDocumentBuilder,
  buildSimpleDocument
};
