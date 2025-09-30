const Joi = require('joi');
const moment = require('moment-timezone');

// Custom error classes
class ValidationError extends Error {
  constructor(message, details = null) {
    super(message);
    this.name = 'ValidationError';
    this.code = 'VALIDATION_ERROR';
    this.statusCode = 400;
    this.details = details;
  }
}

class AzureAIError extends Error {
  constructor(message, details = null) {
    super(message);
    this.name = 'AzureAIError';
    this.code = 'AZURE_AI_ERROR';
    this.statusCode = 502;
    this.details = details;
  }
}

class DocumentGenerationError extends Error {
  constructor(message, details = null) {
    super(message);
    this.name = 'DocumentGenerationError';
    this.code = 'DOCUMENT_GENERATION_ERROR';
    this.statusCode = 500;
    this.details = details;
  }
}

class FileSystemError extends Error {
  constructor(message, details = null) {
    super(message);
    this.name = 'FileSystemError';
    this.code = 'FILE_SYSTEM_ERROR';
    this.statusCode = 500;
    this.details = details;
  }
}

// Validation schemas
const documentRequestSchema = Joi.object({
  customerName: Joi.string()
    .min(2)
    .max(100)
    .required()
    .messages({
      'string.empty': 'Customer name is required',
      'string.min': 'Customer name must be at least 2 characters long',
      'string.max': 'Customer name must not exceed 100 characters'
    }),
    
  technologies: Joi.array()
    .items(Joi.string().valid(
      'Microsoft Defender for Identity',
      'Entra ID P1',
      'Entra ID P2',
      'Microsoft Defender for Cloud Apps',
      'Microsoft Defender for Endpoint',
      'Microsoft Sentinel',
      'Azure AD Connect',
      'Azure AD Application Proxy'
    ))
    .min(1)
    .max(5)
    .required()
    .messages({
      'array.min': 'At least one technology must be selected',
      'array.max': 'Maximum 5 technologies can be selected',
      'any.required': 'Technologies selection is required'
    }),
    
  author: Joi.string()
    .min(2)
    .max(100)
    .required()
    .messages({
      'string.empty': 'Author name is required',
      'string.min': 'Author name must be at least 2 characters long'
    }),
    
  authorRole: Joi.string()
    .min(2)
    .max(100)
    .required()
    .messages({
      'string.empty': 'Author role is required'
    }),
    
  version: Joi.string()
    .pattern(/^\d+\.\d+$/)
    .required()
    .messages({
      'string.pattern.base': 'Version must be in format X.Y (e.g., 1.0)',
      'any.required': 'Version is required'
    }),
    
  companyAddress: Joi.string()
    .max(200)
    .optional()
    .allow(''),
    
  contactInfo: Joi.string()
    .max(100)
    .optional()
    .allow(''),
    
  reviewerName: Joi.string()
    .max(100)
    .optional()
    .allow(''),
    
  reviewerRole: Joi.string()
    .max(100)
    .optional()
    .allow(''),
    
  approverName: Joi.string()
    .max(100)
    .optional()
    .allow(''),
    
  approverRole: Joi.string()
    .max(100)
    .optional()
    .allow('')
});

// Validation functions
function validateDocumentRequest(data) {
  const { error, value } = documentRequestSchema.validate(data, {
    abortEarly: false,
    stripUnknown: true
  });

  if (error) {
    const details = error.details.map(detail => ({
      field: detail.path.join('.'),
      message: detail.message
    }));

    return {
      isValid: false,
      error: 'Validation failed',
      details: details
    };
  }

  // Add default values
  const validatedData = {
    ...value,
    date: moment().tz('Asia/Kolkata').format('DD/MM/YYYY'),
    timestamp: new Date().toISOString()
  };

  return {
    isValid: true,
    data: validatedData
  };
}

function isValidFileName(fileName) {
  // Check for valid file name (alphanumeric, hyphens, underscores, dots)
  const validFileNamePattern = /^[a-zA-Z0-9._-]+\.docx$/;
  return validFileNamePattern.test(fileName);
}

function validateAzureAIResponse(data) {
  if (!data || typeof data !== 'object') {
    throw new AzureAIError('Invalid response format from Azure AI Foundry');
  }

  if (!data.metadata) {
    throw new AzureAIError('Missing metadata in AI response');
  }

  if (!data.technologies || typeof data.technologies !== 'object') {
    throw new AzureAIError('Missing or invalid technologies data');
  }

  // Validate each technology has required sections
  for (const [techName, techData] of Object.entries(data.technologies)) {
    if (!techData.introduction) {
      throw new AzureAIError(`Missing introduction for technology: ${techName}`);
    }
    if (!techData.licensing) {
      throw new AzureAIError(`Missing licensing information for technology: ${techName}`);
    }
  }

  return true;
}

function validateEnvironmentVariables() {
  const requiredVars = [
    'AZURE_AI_ENDPOINT',
    'AZURE_AI_KEY',
    'AZURE_AI_DEPLOYMENT'
  ];

  const missing = requiredVars.filter(varName => !process.env[varName]);
  
  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  }

  return true;
}

module.exports = {
  ValidationError,
  AzureAIError,
  DocumentGenerationError,
  FileSystemError,
  validateDocumentRequest,
  isValidFileName,
  validateAzureAIResponse,
  validateEnvironmentVariables
};
