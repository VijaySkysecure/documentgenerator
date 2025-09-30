const axios = require('axios');
const logger = require('../utils/logger');
const { AzureAIError, validateAzureAIResponse } = require('../utils/validator');

class AzureAIFoundryService {
  constructor() {
    this.endpoint = process.env.AZURE_AI_ENDPOINT;
    this.apiKey = process.env.AZURE_AI_KEY;
    this.deployment = process.env.AZURE_AI_DEPLOYMENT;
    this.apiVersion = process.env.AZURE_AI_API_VERSION || '2024-02-15-preview';
    
    if (!this.endpoint || !this.apiKey || !this.deployment) {
      throw new Error('Azure AI Foundry configuration is incomplete. Please check environment variables.');
    }

    this.client = axios.create({
      baseURL: this.endpoint,
      headers: {
        'Content-Type': 'application/json',
        'api-key': this.apiKey
      },
      timeout: 30000 // 30 seconds timeout
    });
  }

  async extractContent(requestData) {
    const maxRetries = 3;
    let lastError;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        logger.info(`Azure AI Foundry request attempt ${attempt}`, {
          customerName: requestData.customerName,
          technologies: requestData.technologies
        });

        const response = await this.makeAIRequest(requestData);
        
        // Validate response structure
        validateAzureAIResponse(response);
        
        logger.info('Azure AI Foundry response validated successfully');
        return response;

      } catch (error) {
        lastError = error;
        logger.warn(`Azure AI Foundry attempt ${attempt} failed`, {
          error: error.message,
          attempt: attempt,
          maxRetries: maxRetries
        });

        if (attempt < maxRetries) {
          // Exponential backoff: wait 1s, 2s, 4s
          const delay = Math.pow(2, attempt - 1) * 1000;
          await new Promise(resolve => setTimeout(resolve, delay));
        }
      }
    }

    // All retries failed
    throw new AzureAIError(
      `Failed to extract content after ${maxRetries} attempts: ${lastError.message}`,
      { originalError: lastError.message }
    );
  }

  async makeAIRequest(requestData) {
    const prompt = this.buildPrompt(requestData);
    
    const requestBody = {
      messages: [
        {
          role: 'system',
          content: this.getSystemPrompt()
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      max_tokens: 4000,
      temperature: 0.1,
      top_p: 0.9,
      frequency_penalty: 0,
      presence_penalty: 0
    };

    const response = await this.client.post(
      `/openai/deployments/${this.deployment}/chat/completions?api-version=${this.apiVersion}`,
      requestBody
    );

    if (!response.data || !response.data.choices || !response.data.choices[0]) {
      throw new AzureAIError('Invalid response structure from Azure AI Foundry');
    }

    const content = response.data.choices[0].message.content;
    
    try {
      // Clean the content by removing markdown code blocks if present
      let cleanContent = content.trim();
      
      // Remove markdown code blocks (```json and ```)
      if (cleanContent.startsWith('```json')) {
        cleanContent = cleanContent.replace(/^```json\s*/, '').replace(/\s*```$/, '');
      } else if (cleanContent.startsWith('```')) {
        cleanContent = cleanContent.replace(/^```\s*/, '').replace(/\s*```$/, '');
      }
      
      // Remove any leading/trailing whitespace
      cleanContent = cleanContent.trim();
      
      return JSON.parse(cleanContent);
    } catch (parseError) {
      logger.error('Failed to parse AI response as JSON', {
        content: content.substring(0, 500) + '...',
        parseError: parseError.message
      });
      throw new AzureAIError('AI response is not valid JSON');
    }
  }

  buildPrompt(requestData) {
    const technologiesList = requestData.technologies.join(', ');
    
    return `Generate a comprehensive prerequisite document for the following request:

Customer: ${requestData.customerName}
Technologies: ${technologiesList}
Author: ${requestData.author} (${requestData.authorRole})
Version: ${requestData.version}
Company Address: ${requestData.companyAddress || 'Not specified'}
Contact Info: ${requestData.contactInfo || 'Not specified'}

Please provide detailed prerequisite information for each technology including:
1. Introduction and overview
2. Licensing requirements (EMS E5, M365 E5/A5, standalone options)
3. Accounts and permissions needed
4. Technical requirements (OS compatibility, .NET Framework, hardware specs, browser compatibility)
5. Network and firewall requirements (ports, protocols, endpoints, DNS)
6. Additional considerations (time sync, power options, NIC teaming, event logging, limitations)
7. Conclusion

For each technology, provide specific technical details that would be found in official Microsoft documentation. Include operating system compatibility tables with checkmarks (✓) for supported and X marks (✗) for not supported. Include network ports tables with port numbers, protocols, direction, and purpose.

Return the response as a valid JSON object matching the expected format.`;
  }

  getSystemPrompt() {
    return `You are a Microsoft security technology expert specializing in High-Level Design (HLD) and prerequisite documentation. 

Your task is to generate comprehensive, accurate prerequisite documents for Microsoft security technologies including:
- Microsoft Defender for Identity
- Entra ID P1/P2
- Microsoft Defender for Cloud Apps
- Microsoft Defender for Endpoint
- Microsoft Sentinel
- Azure AD Connect
- Azure AD Application Proxy

You must provide detailed, technically accurate information that matches official Microsoft documentation. Include specific version numbers, port requirements, licensing details, and technical specifications.

Always structure your response as a valid JSON object (without markdown code blocks) with the following format:
{
  "metadata": {
    "customerName": "string",
    "technologies": ["array of technology names"],
    "author": "string",
    "authorRole": "string", 
    "version": "string",
    "date": "DD/MM/YYYY",
    "companyAddress": "string",
    "contactInfo": "string"
  },
  "documentHistory": [
    {
      "version": "string",
      "name": "string", 
      "role": "string",
      "reviewDate": "DD/MM/YYYY"
    }
  ],
  "contacts": [
    {
      "name": "string",
      "position": "string",
      "contact": "string"
    }
  ],
  "technologies": {
    "Technology Name": {
      "introduction": "string",
      "licensing": "string",
      "accounts": "string",
      "technicalRequirements": {
        "operatingSystems": [
          {
            "version": "string",
            "desktop": boolean,
            "core": boolean,
            "nano": boolean,
            "installations": "string"
          }
        ],
        "framework": "string",
        "hardware": "string", 
        "browsers": "string"
      },
      "networkRequirements": {
        "ports": [
          {
            "port": "string",
            "protocol": "string",
            "direction": "string",
            "purpose": "string"
          }
        ],
        "endpoints": ["array of endpoint strings"],
        "nnr": "string"
      },
      "additionalConsiderations": ["array of consideration strings"],
      "conclusion": "string"
    }
  }
}

Ensure all information is accurate and up-to-date with current Microsoft documentation.

IMPORTANT: Return ONLY the JSON object without any markdown formatting, code blocks, or additional text.`;
  }

  // Fallback method for testing without Azure AI Foundry
  async getSampleData(requestData) {
    logger.info('Using sample data for testing (Azure AI Foundry not configured)');
    
    return {
      metadata: {
        customerName: requestData.customerName,
        technologies: requestData.technologies,
        author: requestData.author,
        authorRole: requestData.authorRole,
        version: requestData.version,
        date: requestData.date,
        companyAddress: requestData.companyAddress || '123 Business Park, Bengaluru',
        contactInfo: requestData.contactInfo || 'contact@company.com'
      },
      documentHistory: [
        {
          version: requestData.version,
          name: requestData.author,
          role: requestData.authorRole,
          reviewDate: requestData.date
        }
      ],
      contacts: [
        {
          name: requestData.author,
          position: requestData.authorRole,
          contact: requestData.contactInfo || 'contact@company.com'
        }
      ],
      technologies: this.generateSampleTechnologies(requestData.technologies)
    };
  }

  generateSampleTechnologies(technologies) {
    const result = {};
    
    technologies.forEach(tech => {
      switch (tech) {
        case 'Microsoft Defender for Identity':
          result[tech] = this.getMDISampleData();
          break;
        case 'Entra ID P2':
          result[tech] = this.getEntraIDP2SampleData();
          break;
        case 'Entra ID P1':
          result[tech] = this.getEntraIDP1SampleData();
          break;
        case 'Microsoft Defender for Cloud Apps':
          result[tech] = this.getMDCASampleData();
          break;
        default:
          result[tech] = this.getGenericSampleData(tech);
      }
    });
    
    return result;
  }

  getMDISampleData() {
    return {
      introduction: "Microsoft Defender for Identity is a cloud-based security solution that leverages your on-premises Active Directory signals to identify, detect, and investigate advanced threats, compromised identities, and malicious insider actions directed at your organization.",
      licensing: "Requires EMS E5 or Microsoft 365 E5/A5 license. Can also be purchased as a standalone license.",
      accounts: "At least one Directory Service account with read permissions to all domain controllers. Service account requires 'Log on as a service' right.",
      technicalRequirements: {
        operatingSystems: [
          {
            version: "Windows Server 2016",
            desktop: true,
            core: true,
            nano: false,
            installations: "Domain Controller, AD FS"
          },
          {
            version: "Windows Server 2019",
            desktop: true,
            core: true,
            nano: false,
            installations: "Domain Controller, AD FS"
          },
          {
            version: "Windows Server 2022",
            desktop: true,
            core: true,
            nano: false,
            installations: "Domain Controller, AD FS"
          }
        ],
        framework: ".NET Framework 4.7 or later required",
        hardware: "Minimum: 2 CPU cores, 6 GB RAM, 6 GB disk space. Recommended: 4 CPU cores, 8 GB RAM, 10 GB disk space",
        browsers: "Microsoft Edge, Chrome, Firefox (latest versions supported)"
      },
      networkRequirements: {
        ports: [
          {
            port: "443",
            protocol: "TCP",
            direction: "Outbound",
            purpose: "HTTPS to cloud services"
          },
          {
            port: "53",
            protocol: "UDP",
            direction: "Outbound",
            purpose: "DNS resolution"
          },
          {
            port: "88",
            protocol: "TCP/UDP",
            direction: "Inbound/Outbound",
            purpose: "Kerberos authentication"
          }
        ],
        endpoints: ["*.atp.azure.com", "*.protection.outlook.com", "*.security.microsoft.com"],
        nnr: "Network Name Resolution required via NTLM over RPC, NetBIOS, or DNS"
      },
      additionalConsiderations: [
        "Set Power Option to High Performance on all domain controllers",
        "Time synchronization: Within 5 minutes between all servers",
        "Sensor monitors all network adapters - configure accordingly",
        "Use Npcap instead of Winpcap for NIC teaming scenarios",
        "Configure Advanced Audit Policy settings for comprehensive logging",
        "Ensure proper firewall rules for sensor communication"
      ],
      conclusion: "Proper preparation of the environment ensures secure and efficient deployment of Microsoft Defender for Identity. All prerequisites must be met before installation to avoid configuration issues and ensure optimal performance."
    };
  }

  getEntraIDP2SampleData() {
    return {
      introduction: "Azure Active Directory Premium P2 (Entra ID P2) provides advanced identity protection and access management capabilities including Identity Protection, Privileged Identity Management, and advanced security features.",
      licensing: "Requires Azure AD Premium P2 license or Microsoft 365 E5/A5 license. Can be purchased as standalone or part of EMS E5.",
      accounts: "Global Administrator role required for initial setup. Additional roles: Identity Protection Administrator, Privileged Role Administrator, Security Administrator.",
      technicalRequirements: {
        operatingSystems: [
          {
            version: "Windows 10/11",
            desktop: true,
            core: false,
            nano: false,
            installations: "Client access, PowerShell modules"
          },
          {
            version: "Windows Server 2016+",
            desktop: true,
            core: true,
            nano: false,
            installations: "Azure AD Connect, PowerShell administration"
          }
        ],
        framework: ".NET Framework 4.7.2 or later for PowerShell modules",
        hardware: "Standard client/server hardware requirements apply",
        browsers: "Microsoft Edge, Chrome, Firefox, Safari (latest versions)"
      },
      networkRequirements: {
        ports: [
          {
            port: "443",
            protocol: "TCP",
            direction: "Outbound",
            purpose: "HTTPS to Azure AD services"
          },
          {
            port: "80",
            protocol: "TCP",
            direction: "Outbound",
            purpose: "HTTP for certificate validation"
          }
        ],
        endpoints: ["*.login.microsoftonline.com", "*.graph.microsoft.com", "*.aadrm.com"],
        nnr: "Internet connectivity required for cloud services"
      },
      additionalConsiderations: [
        "Configure Multi-Factor Authentication policies",
        "Set up Conditional Access policies",
        "Enable Identity Protection risk policies",
        "Configure Privileged Identity Management settings",
        "Review and configure security defaults"
      ],
      conclusion: "Entra ID P2 provides comprehensive identity protection and access management. Proper configuration of all features ensures maximum security for your organization's identity infrastructure."
    };
  }

  getEntraIDP1SampleData() {
    return {
      introduction: "Azure Active Directory Premium P1 (Entra ID P1) provides core identity and access management capabilities including Conditional Access, Self-Service Password Reset, and basic security features.",
      licensing: "Requires Azure AD Premium P1 license or Microsoft 365 E3/E5 license. Can be purchased as standalone or part of EMS E3/E5.",
      accounts: "Global Administrator role required for initial setup. Additional roles: Security Administrator, Conditional Access Administrator.",
      technicalRequirements: {
        operatingSystems: [
          {
            version: "Windows 10/11",
            desktop: true,
            core: false,
            nano: false,
            installations: "Client access, PowerShell modules"
          },
          {
            version: "Windows Server 2016+",
            desktop: true,
            core: true,
            nano: false,
            installations: "Azure AD Connect, PowerShell administration"
          }
        ],
        framework: ".NET Framework 4.7.2 or later for PowerShell modules",
        hardware: "Standard client/server hardware requirements apply",
        browsers: "Microsoft Edge, Chrome, Firefox, Safari (latest versions)"
      },
      networkRequirements: {
        ports: [
          {
            port: "443",
            protocol: "TCP",
            direction: "Outbound",
            purpose: "HTTPS to Azure AD services"
          }
        ],
        endpoints: ["*.login.microsoftonline.com", "*.graph.microsoft.com"],
        nnr: "Internet connectivity required for cloud services"
      },
      additionalConsiderations: [
        "Configure Conditional Access policies",
        "Enable Self-Service Password Reset",
        "Set up group-based licensing",
        "Configure application access policies"
      ],
      conclusion: "Entra ID P1 provides essential identity and access management capabilities. Proper configuration ensures secure access to your organization's resources."
    };
  }

  getMDCASampleData() {
    return {
      introduction: "Microsoft Defender for Cloud Apps is a comprehensive Cloud Access Security Broker (CASB) that provides deep visibility, strong data controls, and enhanced threat protection for your cloud applications.",
      licensing: "Requires Microsoft Defender for Cloud Apps license or Microsoft 365 E5/A5 license. Can be purchased as standalone license.",
      accounts: "Global Administrator or Cloud App Security Administrator role required. Additional roles: Cloud App Security Reader, Cloud App Security Admin.",
      technicalRequirements: {
        operatingSystems: [
          {
            version: "Windows 10/11",
            desktop: true,
            core: false,
            nano: false,
            installations: "Client access, browser extensions"
          },
          {
            version: "macOS 10.14+",
            desktop: true,
            core: false,
            nano: false,
            installations: "Client access, browser extensions"
          }
        ],
        framework: "Modern browser with JavaScript enabled",
        hardware: "Standard client hardware requirements",
        browsers: "Microsoft Edge, Chrome, Firefox, Safari (latest versions with extensions support)"
      },
      networkRequirements: {
        ports: [
          {
            port: "443",
            protocol: "TCP",
            direction: "Outbound",
            purpose: "HTTPS to Cloud App Security portal"
          }
        ],
        endpoints: ["*.portal.cloudappsecurity.com", "*.us.cloudappsecurity.com"],
        nnr: "Internet connectivity required for cloud services"
      },
      additionalConsiderations: [
        "Configure app connectors for third-party applications",
        "Set up Cloud Discovery for shadow IT detection",
        "Configure data loss prevention policies",
        "Enable threat protection policies",
        "Configure session controls for real-time protection"
      ],
      conclusion: "Microsoft Defender for Cloud Apps provides comprehensive cloud security. Proper configuration ensures protection of your organization's cloud applications and data."
    };
  }

  getGenericSampleData(technologyName) {
    return {
      introduction: `${technologyName} is a Microsoft security solution that provides comprehensive protection and management capabilities for your organization's infrastructure.`,
      licensing: "Requires appropriate Microsoft license. Please consult Microsoft licensing documentation for specific requirements.",
      accounts: "Administrative accounts with appropriate permissions required for deployment and management.",
      technicalRequirements: {
        operatingSystems: [
          {
            version: "Windows 10/11",
            desktop: true,
            core: false,
            nano: false,
            installations: "Client access"
          },
          {
            version: "Windows Server 2016+",
            desktop: true,
            core: true,
            nano: false,
            installations: "Server deployment"
          }
        ],
        framework: ".NET Framework 4.7.2 or later",
        hardware: "Standard hardware requirements apply",
        browsers: "Modern browsers with latest versions"
      },
      networkRequirements: {
        ports: [
          {
            port: "443",
            protocol: "TCP",
            direction: "Outbound",
            purpose: "HTTPS to Microsoft services"
          }
        ],
        endpoints: ["*.microsoft.com", "*.azure.com"],
        nnr: "Internet connectivity required"
      },
      additionalConsiderations: [
        "Review Microsoft documentation for specific requirements",
        "Ensure proper network connectivity",
        "Configure appropriate security policies",
        "Plan for monitoring and maintenance"
      ],
      conclusion: `Proper preparation and configuration of ${technologyName} ensures successful deployment and optimal security for your organization.`
    };
  }
}

module.exports = new AzureAIFoundryService();
