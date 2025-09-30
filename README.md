# HLD Document Generator

A Node.js application that generates professionally formatted Microsoft Word (.docx) documents for High-Level Design (HLD) and Prerequisite documents. The system integrates with Azure AI Foundry for content extraction and uses programmatic document generation to create dynamic, multi-page technical documentation.

## Features

- **Professional Document Generation**: Creates perfectly formatted Word documents with tables, borders, colors, and fonts
- **Azure AI Foundry Integration**: Extracts relevant content for selected Microsoft security technologies
- **Dynamic Content**: Handles conditional sections based on technology selection
- **Multiple Technologies Support**: Supports 8+ Microsoft security technologies
- **RESTful API**: Easy integration with web applications or Copilot Studio
- **Comprehensive Validation**: Input validation and error handling
- **Structured Logging**: Winston-based logging for monitoring and debugging

## Supported Technologies

- Microsoft Defender for Identity
- Entra ID P1/P2
- Microsoft Defender for Cloud Apps
- Microsoft Defender for Endpoint
- Microsoft Sentinel
- Azure AD Connect
- Azure AD Application Proxy

## Prerequisites

- Node.js 18.0.0 or higher
- Azure AI Foundry account (for content extraction)
- Windows/macOS/Linux environment

## Installation

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd hld-document-generator
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Set up environment variables**

   ```bash
   cp env.example .env
   ```

   Edit `.env` file with your Azure AI Foundry configuration:

   ```env
   # Azure AI Foundry Configuration
   AZURE_AI_ENDPOINT=https://your-project.cognitiveservices.azure.com
   AZURE_AI_KEY=your-api-key-here
   AZURE_AI_DEPLOYMENT=hld-generator-api
   AZURE_AI_API_VERSION=2024-02-15-preview

   # Server Configuration
   PORT=3000
   NODE_ENV=development

   # Document Configuration
   OUTPUT_FOLDER=./output
   MAX_FILE_AGE_HOURS=24

   # Logging
   LOG_LEVEL=info
   ```

4. **Create output directory**
   ```bash
   mkdir output
   mkdir logs
   ```

## Usage

### Starting the Server

**Development mode (with auto-restart):**

```bash
npm run dev
```

**Production mode:**

```bash
npm start
```

The server will start on `http://localhost:3000` (or the port specified in your `.env` file).

### API Endpoints

#### Generate Document

**POST** `/api/document/generate`

Generates a new HLD document based on the provided parameters.

**Request Body:**

```json
{
  "customerName": "Contoso Corporation",
  "technologies": ["Microsoft Defender for Identity", "Entra ID P2"],
  "author": "John Smith",
  "authorRole": "Cloud Security Architect",
  "version": "1.0",
  "companyAddress": "123 Business Park, Bengaluru",
  "contactInfo": "contact@contoso.com",
  "reviewerName": "Jane Doe",
  "reviewerRole": "Security Manager",
  "approverName": "Mike Johnson",
  "approverRole": "CISO"
}
```

**Response (Success):**

```json
{
  "success": true,
  "message": "Document generated successfully",
  "fileName": "HLD_Contoso_Corp_1234567890.docx",
  "downloadUrl": "/api/document/download/HLD_Contoso_Corp_1234567890.docx",
  "generatedAt": "2025-09-30T10:30:00.000Z"
}
```

**Response (Error):**

```json
{
  "success": false,
  "error": "Missing required field: customerName",
  "code": "VALIDATION_ERROR",
  "details": [
    {
      "field": "customerName",
      "message": "Customer name is required"
    }
  ],
  "timestamp": "2025-09-30T10:30:00.000Z"
}
```

#### Download Document

**GET** `/api/document/download/:fileName`

Downloads the generated document file.

**Example:**

```
GET /api/document/download/HLD_Contoso_Corp_1234567890.docx
```

#### List Documents

**GET** `/api/document/list`

Lists all available generated documents.

**Response:**

```json
{
  "success": true,
  "documents": [
    {
      "fileName": "HLD_Contoso_Corp_1234567890.docx",
      "downloadUrl": "/api/document/download/HLD_Contoso_Corp_1234567890.docx",
      "createdAt": "2025-09-30T10:30:00.000Z"
    }
  ],
  "count": 1
}
```

#### Health Check

**GET** `/health`

Returns the health status of the API.

**Response:**

```json
{
  "status": "healthy",
  "timestamp": "2025-09-30T10:30:00.000Z",
  "uptime": 3600,
  "environment": "development"
}
```

## Document Format

The generated documents include:

### Header Section

- Document title with technology names
- Version, date, author information
- Client and company details

### Document History Table

- Version tracking with reviewer information
- Blue header row with white text
- All cell borders visible

### Contacts Table

- Author and reviewer contact information
- Professional formatting with borders

### Technology-Specific Sections

Each selected technology includes:

1. **Introduction** - Overview and purpose
2. **Licensing Requirements** - License types and options
3. **Accounts and Permissions** - Required service accounts and roles
4. **Technical Requirements**
   - Operating System Compatibility Table (with checkmarks ✓/✗)
   - .NET Framework requirements
   - Hardware specifications
   - Browser compatibility
5. **Network and Firewall Requirements**
   - Ports and Protocols Table
   - Cloud endpoints
   - Network Name Resolution
6. **Additional Considerations** - Bullet list of important notes
7. **Conclusion** - Deployment readiness summary

### Conditional Sections

- **Entra ID P2**: Includes Identity Protection and PIM sections
- **Microsoft Defender for Identity**: Includes Sensor Requirements
- **Defender for Cloud Apps**: Includes CASB Configuration

## Document Styling

All documents follow Microsoft's professional formatting standards:

- **Font**: Calibri throughout
- **Headings**: Blue color (#305496), Bold
- **Tables**: All borders visible (1px solid black)
- **Header Rows**: Blue background (#305496) with white text
- **Line Spacing**: 1.5 for body text
- **Margins**: 1 inch on all sides

## Error Handling

The application includes comprehensive error handling:

- **ValidationError**: Input validation failures (400 status)
- **AzureAIError**: Azure AI Foundry communication errors (502 status)
- **DocumentGenerationError**: Word document creation errors (500 status)
- **FileSystemError**: File read/write errors (500 status)

All errors return structured JSON responses with error codes and details.

## Logging

The application uses Winston for structured logging:

- **Console**: Colored output for development
- **Files**: Separate error and combined logs
- **Log Levels**: error, warn, info, debug
- **JSON Format**: Structured logging for production

Log files are stored in the `logs/` directory with rotation.

## Testing

### Manual Testing

1. **Start the server:**

   ```bash
   npm run dev
   ```

2. **Test document generation:**

   ```bash
   curl -X POST http://localhost:3000/api/document/generate \
     -H "Content-Type: application/json" \
     -d '{
       "customerName": "Test Company",
       "technologies": ["Microsoft Defender for Identity"],
       "author": "Test Author",
       "authorRole": "Security Architect",
       "version": "1.0"
     }'
   ```

3. **Download the generated document:**
   ```bash
   curl -O http://localhost:3000/api/document/download/[filename]
   ```

### Sample Data

The application includes sample data for testing without Azure AI Foundry. If Azure AI Foundry is not configured, the system will use predefined sample data for all supported technologies.

## Deployment

### Azure App Service

1. **Create Azure App Service** with Node.js 18 LTS runtime
2. **Set environment variables** in Application Settings
3. **Deploy the application** using Git or ZIP deployment
4. **Configure Azure AI Foundry** endpoint and credentials

### Docker (Optional)

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 3000
CMD ["npm", "start"]
```

### Environment Variables for Production

```env
NODE_ENV=production
PORT=3000
AZURE_AI_ENDPOINT=https://your-project.cognitiveservices.azure.com
AZURE_AI_KEY=your-production-api-key
AZURE_AI_DEPLOYMENT=hld-generator-api
OUTPUT_FOLDER=/tmp/output
LOG_LEVEL=info
```

## Troubleshooting

### Common Issues

1. **Azure AI Foundry Connection Failed**

   - Verify endpoint URL and API key
   - Check network connectivity
   - Ensure deployment name is correct

2. **Document Generation Fails**

   - Check output directory permissions
   - Verify input data format
   - Review application logs

3. **Tables Missing Borders**

   - Ensure using the correct `docx` library version
   - Check table builder implementation
   - Verify style configurations

4. **File Download Issues**
   - Check file permissions
   - Verify file exists in output directory
   - Review server logs for errors

### Log Analysis

Check the following log files for debugging:

- `logs/error.log` - Error-level logs
- `logs/combined.log` - All logs
- Console output - Development logs

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT License - see LICENSE file for details.

## Support

For issues and questions:

1. Check the troubleshooting section
2. Review application logs
3. Create an issue in the repository
4. Contact the development team

## Architecture

```
User Request (Web/API)
    ↓
Express Server (server.js)
    ↓
Document Routes (routes/document.js)
    ↓
Validation (utils/validator.js)
    ↓
Azure AI Foundry (services/aiFoundry.js)
    ↓
Document Builder (services/documentBuilder.js)
    ↓
Builders (builders/*.js)
    ↓
Word Document (.docx)
    ↓
File Download
```

## Technology Stack

- **Runtime**: Node.js 18+
- **Framework**: Express.js
- **Document Generation**: docx library
- **AI Integration**: Azure AI Foundry
- **Validation**: Joi
- **Logging**: Winston
- **HTTP Client**: Axios
- **Environment**: dotenv
