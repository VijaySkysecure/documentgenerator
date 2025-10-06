const { PDFProcessor } = require('./pdfProcessor');
const { DocumentGenerator } = require('./documentGenerator');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

class DocumentService {
    constructor(azureOpenAIKey, azureOpenAIEndpoint, azureOpenAIDeploymentName) {
        this.pdfProcessor = new PDFProcessor(azureOpenAIKey, azureOpenAIEndpoint, azureOpenAIDeploymentName);
        this.documentGenerator = new DocumentGenerator();
        this.isInitialized = false;
    }

    async initialize(pdfPath) {
        if (this.isInitialized) return;
        
        try {
            await this.pdfProcessor.processPDF(pdfPath);
            this.isInitialized = true;
            console.log('Document service initialized successfully');
        } catch (error) {
            console.error('Failed to initialize document service:', error);
            throw error;
        }
    }

    async generateDocument(customerName, technologies, authorDetails) {
        if (!this.isInitialized) {
            throw new Error('Document service not initialized. Please process PDF first.');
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

            // Generate the document with LLM-based content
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
                message: `Document generated successfully with ${uniqueChunks.length} relevant sections`
            };

        } catch (error) {
            console.error('Error generating document:', error);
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

    async searchRelevantContent(query) {
        if (!this.isInitialized) {
            throw new Error('Document service not initialized');
        }

        try {
            const relevantChunks = await this.pdfProcessor.findRelevantChunks(query, 5);
            return relevantChunks.map(chunk => ({
                content: chunk.content,
                similarity: chunk.similarity,
                metadata: chunk.metadata
            }));
        } catch (error) {
            console.error('Error searching content:', error);
            throw error;
        }
    }
}

module.exports = { DocumentService };
