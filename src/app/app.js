const { ManagedIdentityCredential } = require("@azure/identity");
const { App } = require("@microsoft/teams.apps");
const { ChatPrompt } = require("@microsoft/teams.ai");
const { LocalStorage } = require("@microsoft/teams.common");
const { OpenAIChatModel } = require("@microsoft/teams.openai");
const { MessageActivity } = require('@microsoft/teams.api');
const fs = require('fs');
const path = require('path');
const config = require("../config");
const { MyDataSource } = require("./myDataSource");
const { DocumentService } = require("./documentService");
const { EnhancedDocumentService } = require("./enhancedDocumentService");
const { IntentDetector } = require("./intentDetector");

// Create storage for conversation history
const storage = new LocalStorage();

// Initialize the standalone data source
const dataSource = new MyDataSource("company-knowledge");
dataSource.init();

// Initialize document services
const documentService = new DocumentService(
    config.azureOpenAIKey || 'dummy-key', 
    config.azureOpenAIEndpoint || 'https://dummy.openai.azure.com', 
    config.azureOpenAIDeploymentName || 'dummy-deployment'
);

// Initialize enhanced document service for both Prereq and HLD
const enhancedDocumentService = new EnhancedDocumentService(
    config.azureOpenAIKey || 'dummy-key', 
    config.azureOpenAIEndpoint || 'https://dummy.openai.azure.com', 
    config.azureOpenAIDeploymentName || 'dummy-deployment'
);

// Initialize intent detector
const intentDetector = new IntentDetector();

// Auto-process the PDF template on startup
async function initializeDocumentService() {
  try {
    const pdfPath = path.join(__dirname, '../data/MDI Pre-requisites-Updated 1.pdf');
    if (fs.existsSync(pdfPath)) {
      console.log('🔄 Auto-processing PDF template...');
      await documentService.initialize(pdfPath);
      await enhancedDocumentService.initialize(pdfPath);
      console.log('✅ PDF template processed successfully!');
    } else {
      console.warn('⚠️ PDF template not found at:', pdfPath);
    }
  } catch (error) {
    console.error('❌ Failed to process PDF template:', error);
  }
}

// Auto-process the HLD Word templates on startup
async function initializeHLDService() {
  try {
    console.log('🔄 Auto-processing HLD Word templates...');
    await enhancedDocumentService.initializeHLD();
    console.log('✅ HLD Word templates processed successfully!');
  } catch (error) {
    console.error('❌ Failed to process HLD Word templates:', error);
  }
}

// Initialize the document services on startup
initializeDocumentService();
initializeHLDService();

// Load instructions from file on initialization
function loadInstructions() {
  const instructionPath = path.join(__dirname, 'instructions.txt');
  return fs.readFileSync(instructionPath, 'utf-8').trim();
}

// Load instructions once at startup
const instructions = loadInstructions();

const createTokenFactory = () => {
  return async (scope, tenantId) => {
    const managedIdentityCredential = new ManagedIdentityCredential({
        clientId: process.env.CLIENT_ID
      });
    const scopes = Array.isArray(scope) ? scope : [scope];
    const tokenResponse = await managedIdentityCredential.getToken(scopes, {
      tenantId: tenantId
    });
   
    return tokenResponse.token;
  };
};

// Configure authentication using TokenCredentials
const tokenCredentials = {
  clientId: process.env.CLIENT_ID || '',
  token: createTokenFactory()
};

const credentialOptions = config.MicrosoftAppType === "UserAssignedMsi" ? { ...tokenCredentials } : undefined;

// Create the app with storage
const app = new App({
  ...credentialOptions,
  storage
});

// Handle incoming messages
app.on('message', async ({ send, activity }) => {
  //Get conversation history
  const conversationKey = `${activity.conversation.id}/${activity.from.id}`;
  const messages = storage.get(conversationKey) || [];

  try {
    // Check if this is a document generation request
    if (activity.text.toLowerCase().includes('generate document') || 
        activity.text.toLowerCase().includes('create document') ||
        activity.text.toLowerCase().includes('generate hld') ||
        activity.text.toLowerCase().includes('create hld') ||
        activity.text.toLowerCase().includes('generate prereq') ||
        activity.text.toLowerCase().includes('create prereq')) {
      
      await handleEnhancedDocumentGeneration(activity, send);
      return;
    }


    // Check for help commands
    if (activity.text.toLowerCase().includes('help') || activity.text.toLowerCase().includes('commands')) {
      const status = enhancedDocumentService.getStatus();
      await send(`🤖 **Microsoft Security Document Generator**

**Available Commands:**
• \`Generate document for [Customer Name] with [Technologies] authored by [Author]\` - Create Prereq document
• \`Generate HLD for [Customer Name] with [Technologies] authored by [Author]\` - Create HLD document
• Ask questions about Microsoft security technologies

**Supported Technologies:**
• Entra ID P1/P2
• Microsoft Defender for Identity  
• Defender for Cloud Apps
• Microsoft Sentinel
• Microsoft Defender for Endpoint

**Example Usage:**
\`Generate document for Acme Corp with Entra ID P1, Microsoft Defender for Identity authored by John Doe\`
\`Generate HLD for Acme Corp with Microsoft Defender for Identity authored by John Doe\`

**Current Status:**
• Prereq Documents: ${status.prereqInitialized ? '✅ Ready' : '🔄 Processing...'}
• HLD Documents: ${status.hldInitialized ? '✅ Ready' : '🔄 Processing...'}`);
      return;
    }

    // Regular chat functionality
    const contextData = dataSource.renderContext(activity.text);
    
    // Build enhanced instructions that include context if available
    let enhancedInstructions = instructions;
    if (contextData.content) {
      enhancedInstructions += `\n\nAdditional Context (Sources: ${contextData.sources.join(', ')}):\n${contextData.content}`;
    }

    const prompt = new ChatPrompt({
      messages,
      instructions: enhancedInstructions,
      model: new OpenAIChatModel({
        model: config.azureOpenAIDeploymentName,
        apiKey: config.azureOpenAIKey,
        endpoint: config.azureOpenAIEndpoint,
        apiVersion: "2024-10-21"
      })
    });

    const response = await prompt.send(activity.text);
    
    // For regular chat, just send the response directly
    const responseActivity = new MessageActivity(response.content).addAiGenerated();
    
    // Add citations from context sources if available
    if (contextData.sources && contextData.sources.length > 0) {
      contextData.sources.forEach((source, index) => {
        responseActivity.addCitation(index + 1, {
          name: source,
          abstract: `Information from ${source}`
        });
      });
    }
    
    await send(responseActivity);
    storage.set(conversationKey, messages);

  } catch (error) {
    console.error('Error processing message:', error);
    await send('Sorry, I encountered an error while processing your message.');
  }
});

async function handleEnhancedDocumentGeneration(activity, send) {
  try {
    // Analyze the user message to detect intent
    const analysis = intentDetector.analyzeMessage(activity.text);
    
    // Validate the analysis
    const validation = intentDetector.validateAnalysis(analysis);
    if (!validation.isValid) {
      await send(`Please provide: ${validation.missingFields.join(', ')}. Example: "Generate document for Acme Corp with Entra ID P1, Microsoft Defender for Identity, authored by John Doe"`);
      return;
    }

    // Check service availability based on document type
    const status = enhancedDocumentService.getStatus();
    if (analysis.documentType === 'PREREQ' && !status.prereqInitialized) {
      await send('🔄 Prereq template is still being processed. Please wait a moment and try again.');
      return;
    }
    
    if (analysis.documentType === 'HLD' && !status.hldInitialized) {
      await send('🔄 HLD template is still being processed. Please wait a moment and try again.');
      return;
    }

    // Generate the appropriate document
    const docType = analysis.documentType === 'HLD' ? 'HLD' : 'Prereq';
    await send(`🔄 Generating your ${docType} document... This may take a few moments.`);
    
    let result;
    if (analysis.documentType === 'HLD') {
      result = await enhancedDocumentService.generateHLDDocument(
        analysis.customerName,
        analysis.technologies,
        analysis.authorDetails
      );
    } else {
      result = await enhancedDocumentService.generatePrereqDocument(
        analysis.customerName,
        analysis.technologies,
        analysis.authorDetails
      );
    }

    if (result.success) {
      await send(`✅ ${docType} document generated successfully!\n\n📄 Filename: ${result.filename}\n📁 Location: ${result.outputPath}\n📊 Sections: ${result.message}`);
    } else {
      await send(`❌ Error generating ${docType} document: ${result.error}`);
    }

  } catch (error) {
    console.error('Error in enhanced document generation:', error);
    await send('❌ Sorry, I encountered an error while generating the document.');
  }
}

// Keep the original function for backward compatibility
async function handleDocumentGeneration(activity, send) {
  try {
    // Parse the document generation request
    const requestData = parseDocumentRequest(activity.text);
    
    if (!requestData.customerName || !requestData.technologies || requestData.technologies.length === 0) {
      await send('Please provide: Customer Name, Technologies (1-3 selections), and Author Details. Example: "Generate document for Acme Corp with Entra ID P1, Microsoft Defender for Identity, authored by John Doe"');
      return;
    }

    // Check if PDF template has been processed
    if (!documentService.isInitialized) {
      await send('🔄 PDF template is still being processed. Please wait a moment and try again.');
      return;
    }

    // Generate the document
    await send('🔄 Generating your Word document... This may take a few moments.');
    
    const result = await documentService.generateDocument(
      requestData.customerName,
      requestData.technologies,
      requestData.authorDetails
    );

    if (result.success) {
      await send(`✅ Document generated successfully!\n\n📄 Filename: ${result.filename}\n📁 Location: ${result.outputPath}\n📊 Sections: ${result.message}`);
    } else {
      await send(`❌ Error generating document: ${result.error}`);
    }

  } catch (error) {
    console.error('Error in document generation:', error);
    await send('❌ Sorry, I encountered an error while generating the document.');
  }
}


function parseDocumentRequest(text) {
  // Simple parsing - in a real implementation, you'd want more robust parsing
  const customerMatch = text.match(/for\s+([^,]+?)(?:\s+with|\s+authored|$)/i);
  const techMatch = text.match(/with\s+([^,]+?)(?:\s+authored|$)/i);
  const authorMatch = text.match(/authored\s+by\s+([^,]+?)$/i);

  const customerName = customerMatch ? customerMatch[1].trim() : null;
  let technologies = techMatch ? 
    techMatch[1].split(',').map(t => t.trim()).filter(t => t.length > 0) : [];
  
  // Normalize technology names
  technologies = technologies.map(tech => {
    const normalized = tech.toLowerCase();
    if (normalized.includes('entra p1')) return 'Entra ID P1';
    if (normalized.includes('entra p2')) return 'Entra ID P2';
    if (normalized.includes('defender for identity') || normalized.includes('mdi')) return 'Microsoft Defender for Identity';
    if (normalized.includes('defender for cloud apps') || normalized.includes('casb')) return 'Defender for Cloud Apps';
    if (normalized.includes('sentinel')) return 'Microsoft Sentinel';
    if (normalized.includes('defender for endpoint') || normalized.includes('mde')) return 'Microsoft Defender for Endpoint';
    return tech; // Return original if no match
  });
  
  const authorDetails = authorMatch ? authorMatch[1].trim() : 'System Generated';

  return { customerName, technologies, authorDetails };
}


module.exports = app;