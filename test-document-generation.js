// Test script for document generation
// Run this after installing dependencies: npm install

const path = require('path');
const { DocumentService } = require('./src/app/documentService');

async function testDocumentGeneration() {
    try {
        console.log('🔄 Testing document generation...');
        
        // Initialize the document service with dummy values (fallback approach)
        const documentService = new DocumentService('dummy-key', 'https://dummy.openai.azure.com', 'dummy-deployment');
        
        // Process the PDF
        const pdfPath = path.join(__dirname, 'src/data/MDI Pre-requisites-Updated 1.pdf');
        console.log(`📄 Processing PDF: ${pdfPath}`);
        await documentService.initialize(pdfPath);
        
        // Generate a test document
        const result = await documentService.generateDocument(
            'Test Company',
            ['Microsoft Defender for Identity'],
            'John Doe, Technical Consultant'
        );
        
        if (result.success) {
            console.log('✅ Document generated successfully!');
            console.log(`📁 Location: ${result.outputPath}`);
            console.log(`📊 Sections: ${result.message}`);
        } else {
            console.error('❌ Error:', result.error);
        }
        
    } catch (error) {
        console.error('❌ Test failed:', error.message);
    }
}

// Only run if this file is executed directly
if (require.main === module) {
    testDocumentGeneration();
}

module.exports = { testDocumentGeneration };
