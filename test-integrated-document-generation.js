// Test script for integrated Prereq and HLD document generation
// Run this after installing dependencies: npm install

const path = require('path');
const { EnhancedDocumentService } = require('./src/app/enhancedDocumentService');
const { IntentDetector } = require('./src/app/intentDetector');

async function testIntegratedDocumentGeneration() {
    try {
        console.log('🔄 Testing integrated document generation...');
        
        // Initialize the enhanced document service
        const documentService = new EnhancedDocumentService('dummy-key', 'https://dummy.openai.azure.com', 'dummy-deployment');
        
        // Initialize intent detector
        const intentDetector = new IntentDetector();
        
        // Test intent detection
        console.log('\n📋 Testing Intent Detection:');
        
        const testMessages = [
            'Generate document for Synergy with Microsoft Defender for Identity authored by Amal David',
            'Generate HLD for Synergy with Microsoft Defender for Identity authored by Amal David',
            'Create high level design document for Acme Corp with Entra ID P2 authored by John Smith',
            'Generate prerequisite document for TechCorp with Defender for Cloud Apps authored by Jane Doe'
        ];
        
        testMessages.forEach((message, index) => {
            const analysis = intentDetector.analyzeMessage(message);
            console.log(`\nTest ${index + 1}: "${message}"`);
            console.log(`  Document Type: ${analysis.documentType}`);
            console.log(`  Customer: ${analysis.customerName}`);
            console.log(`  Technologies: ${analysis.technologies.join(', ')}`);
            console.log(`  Author: ${analysis.authorDetails}`);
        });
        
        // Test document generation (if templates are available)
        console.log('\n📄 Testing Document Generation:');
        
        // Try to initialize with PDF template
        const pdfPath = path.join(__dirname, 'src/data/MDI Pre-requisites-Updated 1.pdf');
        if (require('fs').existsSync(pdfPath)) {
            console.log('🔄 Initializing with PDF template...');
            await documentService.initialize(pdfPath);
            console.log('✅ PDF template initialized');
        } else {
            console.log('⚠️ PDF template not found, skipping PDF initialization');
        }
        
        // Try to initialize with HLD templates
        console.log('🔄 Initializing with HLD templates...');
        try {
            await documentService.initializeHLD();
            console.log('✅ HLD templates initialized');
        } catch (error) {
            console.log('⚠️ HLD template initialization failed:', error.message);
        }
        
        // Test status
        const status = documentService.getStatus();
        console.log('\n📊 Service Status:');
        console.log(`  Prereq Service: ${status.prereqInitialized ? '✅ Ready' : '❌ Not Ready'}`);
        console.log(`  HLD Service: ${status.hldInitialized ? '✅ Ready' : '❌ Not Ready'}`);
        
        // Test document generation if services are ready
        if (status.prereqInitialized) {
            console.log('\n🔄 Testing Prereq Document Generation...');
            const prereqResult = await documentService.generatePrereqDocument(
                'Test Company',
                ['Microsoft Defender for Identity'],
                'Test Author'
            );
            
            if (prereqResult.success) {
                console.log('✅ Prereq document generated successfully!');
                console.log(`📁 Location: ${prereqResult.outputPath}`);
            } else {
                console.log('❌ Prereq document generation failed:', prereqResult.error);
            }
        }
        
        if (status.hldInitialized) {
            console.log('\n🔄 Testing HLD Document Generation...');
            const hldResult = await documentService.generateHLDDocument(
                'Test Company',
                ['Microsoft Defender for Identity'],
                'Test Author'
            );
            
            if (hldResult.success) {
                console.log('✅ HLD document generated successfully!');
                console.log(`📁 Location: ${hldResult.outputPath}`);
            } else {
                console.log('❌ HLD document generation failed:', hldResult.error);
            }
        }
        
        console.log('\n✅ Integrated document generation test completed!');
        
    } catch (error) {
        console.error('❌ Test failed:', error.message);
    }
}

// Only run if this file is executed directly
if (require.main === module) {
    testIntegratedDocumentGeneration();
}

module.exports = { testIntegratedDocumentGeneration };
