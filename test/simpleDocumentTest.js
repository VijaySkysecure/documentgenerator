const { Document, Packer, Paragraph, TextRun } = require('docx');
const fs = require('fs').promises;
const path = require('path');

async function createSimpleTestDocument() {
  try {
    console.log('Creating simple test document...');
    
    // Create a simple document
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
        children: [
          new Paragraph({
            children: [
              new TextRun({
                text: "Test Document",
                bold: true,
                size: 32
              })
            ]
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: "This is a simple test document to verify the docx library is working correctly."
              })
            ]
          })
        ]
      }]
    });

    // Generate buffer
    const buffer = await Packer.toBuffer(doc);
    
    // Write to file
    const fileName = 'simple-test.docx';
    const filePath = path.join('./output', fileName);
    
    await fs.writeFile(filePath, buffer);
    
    console.log(`Simple test document created: ${filePath}`);
    console.log(`File size: ${buffer.length} bytes`);
    
    return { success: true, fileName, filePath, size: buffer.length };
    
  } catch (error) {
    console.error('Error creating simple test document:', error);
    return { success: false, error: error.message };
  }
}

// Run the test
createSimpleTestDocument().then(result => {
  if (result.success) {
    console.log('✅ Simple document test passed!');
  } else {
    console.log('❌ Simple document test failed:', result.error);
  }
});
