const { PDFProcessor } = require('./pdfProcessor');
const { WordProcessor } = require('./wordProcessor');
const { DocumentGenerator } = require('./documentGenerator');
const { HLDDocumentGenerator } = require('./hldDocumentGenerator');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

class EnhancedDocumentService {
    constructor(azureOpenAIKey, azureOpenAIEndpoint, azureOpenAIDeploymentName) {
        // Prereq document components
        this.pdfProcessor = new PDFProcessor(azureOpenAIKey, azureOpenAIEndpoint, azureOpenAIDeploymentName);
        this.documentGenerator = new DocumentGenerator();
        
        // HLD document components
        this.wordProcessor = new WordProcessor();
        this.hldDocumentGenerator = new HLDDocumentGenerator();
        
        this.isInitialized = false;
        this.hldInitialized = false;
    }

    async initialize(pdfPath) {
        try {
            await this.pdfProcessor.processPDF(pdfPath);
            this.isInitialized = true;
            console.log('Document service initialized successfully');
        } catch (error) {
            console.error('Failed to initialize document service:', error);
            throw error;
        }
    }

    async initializeHLD() {
        try {
            // Process all HLD template files
            await this.wordProcessor.processMultipleHLDTemplates();
            this.hldInitialized = true;
            console.log('HLD document service initialized successfully with multiple templates');
        } catch (error) {
            console.error('Failed to initialize HLD document service:', error);
            throw error;
        }
    }

    async generatePrereqDocument(customerName, technologies, authorDetails) {
        if (!this.isInitialized) {
            throw new Error('Prereq document service not initialized. Please process PDF first.');
        }

        try {
            // Find relevant chunks for each technology
            const allRelevantChunks = [];
            
            for (const technology of technologies) {
                const techChunks = this.pdfProcessor.getChunksByTechnology(technology);
                allRelevantChunks.push(...techChunks);
            }

            // Remove duplicates based on content
            const uniqueChunks = this.removeDuplicateChunks(allRelevantChunks);

            // Generate the document
            const doc = await this.documentGenerator.generateDocumentWithLLM(
                customerName, 
                technologies, 
                authorDetails, 
                uniqueChunks
            );

            // Save the document
            const filename = `${customerName.replace(/\s+/g, '_')}_Prerequisites_${uuidv4().substring(0, 8)}.docx`;
            const outputPath = await this.documentGenerator.saveDocument(doc, filename);

            return {
                success: true,
                filename,
                outputPath,
                message: `Prereq document generated successfully with ${uniqueChunks.length} relevant sections`
            };

        } catch (error) {
            console.error('Error generating prereq document:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    async generateHLDDocument(customerName, technologies, authorDetails) {
        if (!this.hldInitialized) {
            throw new Error('HLD document service not initialized. Please process Word document first.');
        }

        try {
            // Find relevant chunks for each technology
            const allRelevantChunks = [];
            
            for (const technology of technologies) {
                const techChunks = this.wordProcessor.getChunksByTechnology(technology);
                allRelevantChunks.push(...techChunks);
            }

            // Remove duplicates based on content
            const uniqueChunks = this.removeDuplicateChunks(allRelevantChunks);

            // Generate the HLD document
            const doc = await this.hldDocumentGenerator.generateDocument(
                customerName, 
                technologies, 
                authorDetails, 
                uniqueChunks
            );

            // Save the document
            const filename = `${customerName.replace(/\s+/g, '_')}_HLD_${uuidv4().substring(0, 8)}.docx`;
            const outputPath = await this.hldDocumentGenerator.saveDocument(doc, filename);

            return {
                success: true,
                filename,
                outputPath,
                message: `HLD document generated successfully with ${uniqueChunks.length} relevant sections`
            };

        } catch (error) {
            console.error('Error generating HLD document:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    removeDuplicateChunks(chunks) {
        const seen = new Set();
        return chunks.filter(chunk => {
            const key = chunk.content.substring(0, 100); // Use first 100 chars as key
            if (seen.has(key)) {
                return false;
            }
            seen.add(key);
            return true;
        });
    }

    getStatus() {
        return {
            prereqInitialized: this.isInitialized,
            hldInitialized: this.hldInitialized
        };
    }
}

module.exports = { EnhancedDocumentService };
