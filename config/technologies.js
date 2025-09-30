// Technology configuration and metadata
const Technologies = {
  'Microsoft Defender for Identity': {
    displayName: 'Microsoft Defender for Identity',
    shortName: 'MDI',
    category: 'Identity Security',
    description: 'Cloud-based security solution that leverages on-premises Active Directory signals to identify, detect, and investigate advanced threats.',
    requiredSections: [
      'introduction',
      'licensing',
      'accounts',
      'technicalRequirements',
      'networkRequirements',
      'additionalConsiderations',
      'conclusion'
    ],
    optionalSections: [
      'sensorRequirements',
      'nnr'
    ],
    defaultOSCompatibility: [
      {
        version: 'Windows Server 2016',
        desktop: true,
        core: true,
        nano: false,
        installations: 'Domain Controller, AD FS'
      },
      {
        version: 'Windows Server 2019',
        desktop: true,
        core: true,
        nano: false,
        installations: 'Domain Controller, AD FS'
      },
      {
        version: 'Windows Server 2022',
        desktop: true,
        core: true,
        nano: false,
        installations: 'Domain Controller, AD FS'
      }
    ],
    defaultPorts: [
      {
        port: '443',
        protocol: 'TCP',
        direction: 'Outbound',
        purpose: 'HTTPS to cloud services'
      },
      {
        port: '53',
        protocol: 'UDP',
        direction: 'Outbound',
        purpose: 'DNS resolution'
      },
      {
        port: '88',
        protocol: 'TCP/UDP',
        direction: 'Inbound/Outbound',
        purpose: 'Kerberos authentication'
      }
    ],
    defaultEndpoints: [
      '*.atp.azure.com',
      '*.protection.outlook.com',
      '*.security.microsoft.com'
    ]
  },

  'Entra ID P2': {
    displayName: 'Azure Active Directory Premium P2',
    shortName: 'Entra ID P2',
    category: 'Identity Management',
    description: 'Advanced identity protection and access management capabilities including Identity Protection, Privileged Identity Management, and advanced security features.',
    requiredSections: [
      'introduction',
      'licensing',
      'accounts',
      'technicalRequirements',
      'networkRequirements',
      'additionalConsiderations',
      'conclusion'
    ],
    optionalSections: [
      'identityProtection',
      'pim'
    ],
    defaultOSCompatibility: [
      {
        version: 'Windows 10/11',
        desktop: true,
        core: false,
        nano: false,
        installations: 'Client access, PowerShell modules'
      },
      {
        version: 'Windows Server 2016+',
        desktop: true,
        core: true,
        nano: false,
        installations: 'Azure AD Connect, PowerShell administration'
      }
    ],
    defaultPorts: [
      {
        port: '443',
        protocol: 'TCP',
        direction: 'Outbound',
        purpose: 'HTTPS to Azure AD services'
      },
      {
        port: '80',
        protocol: 'TCP',
        direction: 'Outbound',
        purpose: 'HTTP for certificate validation'
      }
    ],
    defaultEndpoints: [
      '*.login.microsoftonline.com',
      '*.graph.microsoft.com',
      '*.aadrm.com'
    ]
  },

  'Entra ID P1': {
    displayName: 'Azure Active Directory Premium P1',
    shortName: 'Entra ID P1',
    category: 'Identity Management',
    description: 'Core identity and access management capabilities including Conditional Access, Self-Service Password Reset, and basic security features.',
    requiredSections: [
      'introduction',
      'licensing',
      'accounts',
      'technicalRequirements',
      'networkRequirements',
      'additionalConsiderations',
      'conclusion'
    ],
    optionalSections: [],
    defaultOSCompatibility: [
      {
        version: 'Windows 10/11',
        desktop: true,
        core: false,
        nano: false,
        installations: 'Client access, PowerShell modules'
      },
      {
        version: 'Windows Server 2016+',
        desktop: true,
        core: true,
        nano: false,
        installations: 'Azure AD Connect, PowerShell administration'
      }
    ],
    defaultPorts: [
      {
        port: '443',
        protocol: 'TCP',
        direction: 'Outbound',
        purpose: 'HTTPS to Azure AD services'
      }
    ],
    defaultEndpoints: [
      '*.login.microsoftonline.com',
      '*.graph.microsoft.com'
    ]
  },

  'Microsoft Defender for Cloud Apps': {
    displayName: 'Microsoft Defender for Cloud Apps',
    shortName: 'MDCA',
    category: 'Cloud Security',
    description: 'Comprehensive Cloud Access Security Broker (CASB) that provides deep visibility, strong data controls, and enhanced threat protection for cloud applications.',
    requiredSections: [
      'introduction',
      'licensing',
      'accounts',
      'technicalRequirements',
      'networkRequirements',
      'additionalConsiderations',
      'conclusion'
    ],
    optionalSections: [
      'casbConfiguration'
    ],
    defaultOSCompatibility: [
      {
        version: 'Windows 10/11',
        desktop: true,
        core: false,
        nano: false,
        installations: 'Client access, browser extensions'
      },
      {
        version: 'macOS 10.14+',
        desktop: true,
        core: false,
        nano: false,
        installations: 'Client access, browser extensions'
      }
    ],
    defaultPorts: [
      {
        port: '443',
        protocol: 'TCP',
        direction: 'Outbound',
        purpose: 'HTTPS to Cloud App Security portal'
      }
    ],
    defaultEndpoints: [
      '*.portal.cloudappsecurity.com',
      '*.us.cloudappsecurity.com'
    ]
  },

  'Microsoft Defender for Endpoint': {
    displayName: 'Microsoft Defender for Endpoint',
    shortName: 'MDE',
    category: 'Endpoint Security',
    description: 'Enterprise endpoint security platform designed to help enterprise networks prevent, detect, investigate, and respond to advanced threats.',
    requiredSections: [
      'introduction',
      'licensing',
      'accounts',
      'technicalRequirements',
      'networkRequirements',
      'additionalConsiderations',
      'conclusion'
    ],
    optionalSections: [
      'sensorRequirements'
    ],
    defaultOSCompatibility: [
      {
        version: 'Windows 10/11',
        desktop: true,
        core: false,
        nano: false,
        installations: 'Client deployment'
      },
      {
        version: 'Windows Server 2016+',
        desktop: true,
        core: true,
        nano: false,
        installations: 'Server deployment'
      }
    ],
    defaultPorts: [
      {
        port: '443',
        protocol: 'TCP',
        direction: 'Outbound',
        purpose: 'HTTPS to Microsoft Defender for Endpoint services'
      }
    ],
    defaultEndpoints: [
      '*.securitycenter.windows.com',
      '*.wdatp.com'
    ]
  },

  'Microsoft Sentinel': {
    displayName: 'Microsoft Sentinel',
    shortName: 'Sentinel',
    category: 'Security Information and Event Management',
    description: 'Cloud-native Security Information and Event Management (SIEM) platform that uses built-in AI to help analyze large volumes of data across an enterprise.',
    requiredSections: [
      'introduction',
      'licensing',
      'accounts',
      'technicalRequirements',
      'networkRequirements',
      'additionalConsiderations',
      'conclusion'
    ],
    optionalSections: [
      'dataConnectors',
      'workbooks'
    ],
    defaultOSCompatibility: [
      {
        version: 'Windows 10/11',
        desktop: true,
        core: false,
        nano: false,
        installations: 'Client access, PowerShell modules'
      },
      {
        version: 'Windows Server 2016+',
        desktop: true,
        core: true,
        nano: false,
        installations: 'Server deployment, data collection'
      },
      {
        version: 'Linux (various)',
        desktop: true,
        core: true,
        nano: false,
        installations: 'Data collection agents'
      }
    ],
    defaultPorts: [
      {
        port: '443',
        protocol: 'TCP',
        direction: 'Outbound',
        purpose: 'HTTPS to Azure services'
      }
    ],
    defaultEndpoints: [
      '*.loganalytics.io',
      '*.ods.opinsights.azure.com',
      '*.oms.opinsights.azure.com'
    ]
  },

  'Azure AD Connect': {
    displayName: 'Azure AD Connect',
    shortName: 'AADC',
    category: 'Identity Synchronization',
    description: 'Microsoft tool designed to connect on-premises identity infrastructure to Microsoft Azure Active Directory.',
    requiredSections: [
      'introduction',
      'licensing',
      'accounts',
      'technicalRequirements',
      'networkRequirements',
      'additionalConsiderations',
      'conclusion'
    ],
    optionalSections: [
      'syncRequirements',
      'authenticationMethods'
    ],
    defaultOSCompatibility: [
      {
        version: 'Windows Server 2016+',
        desktop: true,
        core: false,
        nano: false,
        installations: 'Azure AD Connect server'
      }
    ],
    defaultPorts: [
      {
        port: '443',
        protocol: 'TCP',
        direction: 'Outbound',
        purpose: 'HTTPS to Azure AD'
      },
      {
        port: '389',
        protocol: 'TCP',
        direction: 'Inbound',
        purpose: 'LDAP to on-premises AD'
      }
    ],
    defaultEndpoints: [
      '*.login.microsoftonline.com',
      '*.graph.microsoft.com'
    ]
  },

  'Azure AD Application Proxy': {
    displayName: 'Azure AD Application Proxy',
    shortName: 'App Proxy',
    category: 'Application Access',
    description: 'Feature of Azure AD that enables secure remote access to on-premises web applications.',
    requiredSections: [
      'introduction',
      'licensing',
      'accounts',
      'technicalRequirements',
      'networkRequirements',
      'additionalConsiderations',
      'conclusion'
    ],
    optionalSections: [
      'connectorRequirements',
      'applicationConfiguration'
    ],
    defaultOSCompatibility: [
      {
        version: 'Windows Server 2016+',
        desktop: true,
        core: false,
        nano: false,
        installations: 'Application Proxy Connector'
      }
    ],
    defaultPorts: [
      {
        port: '443',
        protocol: 'TCP',
        direction: 'Outbound',
        purpose: 'HTTPS to Azure AD Application Proxy service'
      },
      {
        port: '80',
        protocol: 'TCP',
        direction: 'Inbound',
        purpose: 'HTTP to on-premises applications'
      }
    ],
    defaultEndpoints: [
      '*.msappproxy.net',
      '*.login.microsoftonline.com'
    ]
  }
};

// Helper functions
const TechnologyHelpers = {
  /**
   * Get technology configuration by name
   * @param {string} techName - Technology name
   * @returns {Object|null} Technology configuration or null if not found
   */
  getTechnology(techName) {
    return Technologies[techName] || null;
  },

  /**
   * Get all available technologies
   * @returns {Array} Array of technology names
   */
  getAllTechnologies() {
    return Object.keys(Technologies);
  },

  /**
   * Get technologies by category
   * @param {string} category - Technology category
   * @returns {Array} Array of technology names in the category
   */
  getTechnologiesByCategory(category) {
    return Object.keys(Technologies).filter(tech => 
      Technologies[tech].category === category
    );
  },

  /**
   * Validate technology selection
   * @param {Array} selectedTechnologies - Array of selected technology names
   * @returns {Object} Validation result
   */
  validateTechnologySelection(selectedTechnologies) {
    const errors = [];
    const warnings = [];

    if (!Array.isArray(selectedTechnologies)) {
      errors.push('Technologies must be an array');
      return { isValid: false, errors, warnings };
    }

    if (selectedTechnologies.length === 0) {
      errors.push('At least one technology must be selected');
      return { isValid: false, errors, warnings };
    }

    if (selectedTechnologies.length > 5) {
      errors.push('Maximum 5 technologies can be selected');
      return { isValid: false, errors, warnings };
    }

    // Check for invalid technologies
    const validTechnologies = this.getAllTechnologies();
    const invalidTechs = selectedTechnologies.filter(tech => 
      !validTechnologies.includes(tech)
    );

    if (invalidTechs.length > 0) {
      errors.push(`Invalid technologies: ${invalidTechs.join(', ')}`);
    }

    // Check for potential conflicts
    if (selectedTechnologies.includes('Entra ID P1') && selectedTechnologies.includes('Entra ID P2')) {
      warnings.push('Both Entra ID P1 and P2 selected - P2 includes all P1 features');
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings
    };
  },

  /**
   * Get default data for a technology
   * @param {string} techName - Technology name
   * @returns {Object} Default technology data
   */
  getDefaultTechnologyData(techName) {
    const tech = this.getTechnology(techName);
    if (!tech) {
      return null;
    }

    return {
      introduction: `${tech.displayName} is ${tech.description.toLowerCase()}`,
      licensing: 'Please consult Microsoft licensing documentation for specific requirements.',
      accounts: 'Administrative accounts with appropriate permissions required for deployment and management.',
      technicalRequirements: {
        operatingSystems: tech.defaultOSCompatibility || [],
        framework: '.NET Framework 4.7.2 or later',
        hardware: 'Standard hardware requirements apply',
        browsers: 'Modern browsers with latest versions'
      },
      networkRequirements: {
        ports: tech.defaultPorts || [],
        endpoints: tech.defaultEndpoints || [],
        nnr: 'Internet connectivity required for cloud services'
      },
      additionalConsiderations: [
        'Review Microsoft documentation for specific requirements',
        'Ensure proper network connectivity',
        'Configure appropriate security policies',
        'Plan for monitoring and maintenance'
      ],
      conclusion: `Proper preparation and configuration of ${tech.displayName} ensures successful deployment and optimal security for your organization.`
    };
  },

  /**
   * Get technology categories
   * @returns {Array} Array of unique categories
   */
  getCategories() {
    const categories = new Set();
    Object.values(Technologies).forEach(tech => {
      categories.add(tech.category);
    });
    return Array.from(categories);
  }
};

module.exports = {
  Technologies,
  TechnologyHelpers
};
