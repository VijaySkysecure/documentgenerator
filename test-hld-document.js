// Simple test to generate a single HLD document for testing
const path = require('path');
const { EnhancedDocumentService } = require('./src/app/enhancedDocumentService');

async function testHLDDocument() {
    try {
        console.log('🔄 Testing HLD document generation...');
        
        // Initialize the enhanced document service
        const documentService = new EnhancedDocumentService('dummy-key', 'https://dummy.openai.azure.com', 'dummy-deployment');
        
        // Initialize with templates
        const pdfPath = path.join(__dirname, 'src/data/MDI Pre-requisites-Updated 1.pdf');
        const docxPath = path.join(__dirname, 'src/data/HLD_Template.docx');
        
        if (require('fs').existsSync(pdfPath)) {
            await documentService.initialize(pdfPath);
            console.log('✅ PDF template initialized');
        }
        
        if (require('fs').existsSync(docxPath)) {
            await documentService.initializeHLD(docxPath);
            console.log('✅ HLD template initialized');
        }
        
        // Generate HLD document
        console.log('🔄 Generating HLD document...');
        const result = await documentService.generateHLDDocument(
            'Synergy',
            ['Microsoft Defender for Identity'],
            'Amal David'
        );
        
        if (result.success) {
            console.log('✅ HLD document generated successfully!');
            console.log(`📄 Filename: ${result.filename}`);
            console.log(`📁 Location: ${result.outputPath}`);
            console.log(`📊 Sections: ${result.message}`);
            console.log('\n📋 Try opening this file in Word to verify it works correctly.');
        } else {
            console.log('❌ HLD document generation failed:', result.error);
        }
        
    } catch (error) {
        console.error('❌ Test failed:', error.message);
    }
}

// Only run if this file is executed directly
if (require.main === module) {
    testHLDDocument();
}

module.exports = { testHLDDocument };

