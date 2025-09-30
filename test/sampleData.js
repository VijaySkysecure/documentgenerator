// Sample data for testing the document generation without Azure AI Foundry
const sampleData = {
  metadata: {
    customerName: "Contoso Corporation",
    technologies: ["Microsoft Defender for Identity", "Entra ID P2"],
    author: "John Smith",
    authorRole: "Cloud Security Architect",
    version: "1.0",
    date: "30/09/2025",
    companyAddress: "123 Business Park, Bengaluru, India",
    contactInfo: "john.smith@contoso.com, +91-9876543210"
  },
  documentHistory: [
    {
      version: "1.0",
      name: "John Smith",
      role: "Author",
      reviewDate: "30/09/2025"
    },
    {
      version: "1.1",
      name: "Jane Doe",
      role: "Reviewer",
      reviewDate: "01/10/2025"
    }
  ],
  contacts: [
    {
      name: "John Smith",
      position: "Cloud Security Architect",
      contact: "john.smith@contoso.com, +91-9876543210"
    },
    {
      name: "Jane Doe",
      position: "Security Manager",
      contact: "jane.doe@contoso.com, +91-9876543211"
    },
    {
      name: "Mike Johnson",
      position: "CISO",
      contact: "mike.johnson@contoso.com, +91-9876543212"
    }
  ],
  technologies: {
    "Microsoft Defender for Identity": {
      introduction: "Microsoft Defender for Identity is a cloud-based security solution that leverages your on-premises Active Directory signals to identify, detect, and investigate advanced threats, compromised identities, and malicious insider actions directed at your organization. It provides comprehensive protection against sophisticated attacks targeting your identity infrastructure.",
      licensing: "Microsoft Defender for Identity requires EMS E5 or Microsoft 365 E5/A5 license. It can also be purchased as a standalone license. The solution is included in Microsoft 365 E5 Security add-on and provides advanced threat protection capabilities for on-premises Active Directory environments.",
      accounts: "At least one Directory Service account with read permissions to all domain controllers is required. The service account must have 'Log on as a service' right and appropriate permissions to access Active Directory objects. Additional accounts may be required for specific deployment scenarios.",
      technicalRequirements: {
        operatingSystems: [
          {
            version: "Windows Server 2016",
            desktop: true,
            core: true,
            nano: false,
            installations: "Domain Controller, AD FS, Member Server"
          },
          {
            version: "Windows Server 2019",
            desktop: true,
            core: true,
            nano: false,
            installations: "Domain Controller, AD FS, Member Server"
          },
          {
            version: "Windows Server 2022",
            desktop: true,
            core: true,
            nano: false,
            installations: "Domain Controller, AD FS, Member Server"
          },
          {
            version: "Windows 10",
            desktop: true,
            core: false,
            nano: false,
            installations: "Client access, PowerShell modules"
          },
          {
            version: "Windows 11",
            desktop: true,
            core: false,
            nano: false,
            installations: "Client access, PowerShell modules"
          }
        ],
        framework: ".NET Framework 4.7 or later is required for the Microsoft Defender for Identity sensor and portal components. .NET Framework 4.8 is recommended for optimal performance and security.",
        hardware: "Minimum requirements: 2 CPU cores, 6 GB RAM, 6 GB disk space. Recommended: 4 CPU cores, 8 GB RAM, 10 GB disk space. For high-traffic environments, consider 8+ CPU cores and 16+ GB RAM.",
        browsers: "Microsoft Edge (latest version), Google Chrome (latest version), Mozilla Firefox (latest version). Internet Explorer is not supported. JavaScript must be enabled for portal access."
      },
      networkRequirements: {
        ports: [
          {
            port: "443",
            protocol: "TCP",
            direction: "Outbound",
            purpose: "HTTPS to Microsoft Defender for Identity cloud services"
          },
          {
            port: "53",
            protocol: "UDP",
            direction: "Outbound",
            purpose: "DNS resolution for cloud service endpoints"
          },
          {
            port: "88",
            protocol: "TCP/UDP",
            direction: "Inbound/Outbound",
            purpose: "Kerberos authentication traffic"
          },
          {
            port: "389",
            protocol: "TCP",
            direction: "Inbound/Outbound",
            purpose: "LDAP queries to Active Directory"
          },
          {
            port: "636",
            protocol: "TCP",
            direction: "Inbound/Outbound",
            purpose: "LDAPS secure LDAP queries"
          },
          {
            port: "3268",
            protocol: "TCP",
            direction: "Inbound/Outbound",
            purpose: "Global Catalog LDAP queries"
          },
          {
            port: "3269",
            protocol: "TCP",
            direction: "Inbound/Outbound",
            purpose: "Global Catalog LDAPS queries"
          }
        ],
        endpoints: [
          "*.atp.azure.com",
          "*.protection.outlook.com",
          "*.security.microsoft.com",
          "*.us.atp.azure.com",
          "*.eu.atp.azure.com"
        ],
        nnr: "Network Name Resolution (NNR) is required for proper sensor communication. NNR can be achieved through NTLM over RPC, NetBIOS name resolution, or DNS. Ensure all domain controllers and sensors can resolve each other's names."
      },
      additionalConsiderations: [
        "Set Power Option to High Performance on all domain controllers to ensure consistent sensor operation",
        "Time synchronization: Ensure all servers are within 5 minutes of each other using NTP",
        "Sensor monitors all network adapters - configure network teaming appropriately",
        "Use Npcap instead of Winpcap for NIC teaming scenarios to avoid compatibility issues",
        "Configure Advanced Audit Policy settings for comprehensive security event logging",
        "Ensure proper firewall rules for sensor communication between domain controllers",
        "Plan for sensor updates and maintenance windows",
        "Consider network bandwidth requirements for sensor data transmission",
        "Implement proper backup and recovery procedures for sensor configuration"
      ],
      conclusion: "Proper preparation of the environment ensures secure and efficient deployment of Microsoft Defender for Identity. All prerequisites must be met before installation to avoid configuration issues and ensure optimal performance. Regular monitoring and maintenance are essential for continued protection."
    },
    "Entra ID P2": {
      introduction: "Azure Active Directory Premium P2 (Entra ID P2) provides advanced identity protection and access management capabilities including Identity Protection, Privileged Identity Management (PIM), and advanced security features. It offers comprehensive protection against identity-based attacks and provides granular access controls for your organization's resources.",
      licensing: "Azure Active Directory Premium P2 requires Azure AD Premium P2 license or Microsoft 365 E5/A5 license. It can be purchased as a standalone license or as part of EMS E5. The solution provides advanced identity protection, privileged identity management, and conditional access capabilities.",
      accounts: "Global Administrator role is required for initial setup and configuration. Additional roles include: Identity Protection Administrator, Privileged Role Administrator, Security Administrator, Conditional Access Administrator, and User Administrator. Service principals may be required for application integrations.",
      technicalRequirements: {
        operatingSystems: [
          {
            version: "Windows 10",
            desktop: true,
            core: false,
            nano: false,
            installations: "Client access, PowerShell modules, browser access"
          },
          {
            version: "Windows 11",
            desktop: true,
            core: false,
            nano: false,
            installations: "Client access, PowerShell modules, browser access"
          },
          {
            version: "Windows Server 2016",
            desktop: true,
            core: true,
            nano: false,
            installations: "Azure AD Connect, PowerShell administration"
          },
          {
            version: "Windows Server 2019",
            desktop: true,
            core: true,
            nano: false,
            installations: "Azure AD Connect, PowerShell administration"
          },
          {
            version: "Windows Server 2022",
            desktop: true,
            core: true,
            nano: false,
            installations: "Azure AD Connect, PowerShell administration"
          },
          {
            version: "macOS 10.14+",
            desktop: true,
            core: false,
            nano: false,
            installations: "Client access, browser access"
          }
        ],
        framework: ".NET Framework 4.7.2 or later is required for PowerShell modules and administrative tools. .NET 6.0 or later is recommended for modern PowerShell modules and Azure CLI tools.",
        hardware: "Standard client and server hardware requirements apply. For Azure AD Connect, minimum 2 CPU cores and 4 GB RAM. For high-volume scenarios, consider 4+ CPU cores and 8+ GB RAM.",
        browsers: "Microsoft Edge (latest version), Google Chrome (latest version), Mozilla Firefox (latest version), Safari (latest version). JavaScript must be enabled for administrative portal access."
      },
      networkRequirements: {
        ports: [
          {
            port: "443",
            protocol: "TCP",
            direction: "Outbound",
            purpose: "HTTPS to Azure AD services and Microsoft Graph API"
          },
          {
            port: "80",
            protocol: "TCP",
            direction: "Outbound",
            purpose: "HTTP for certificate validation and CRL checks"
          },
          {
            port: "53",
            protocol: "UDP",
            direction: "Outbound",
            purpose: "DNS resolution for Azure AD endpoints"
          }
        ],
        endpoints: [
          "*.login.microsoftonline.com",
          "*.graph.microsoft.com",
          "*.aadrm.com",
          "*.protection.outlook.com",
          "*.security.microsoft.com"
        ],
        nnr: "Internet connectivity is required for all Azure AD services. No on-premises network name resolution is required as all services are cloud-based."
      },
      identityProtection: "Identity Protection uses machine learning and heuristics to identify suspicious activities related to user identities. It provides risk-based conditional access policies, risk-based multi-factor authentication, and comprehensive reporting on identity risks. Configure risk policies to automatically respond to detected threats.",
      pim: "Privileged Identity Management (PIM) provides time-based and approval-based role activation for Azure AD and Azure resources. It offers just-in-time access, access reviews, and comprehensive audit logging. Configure PIM policies to ensure privileged access is properly managed and monitored.",
      additionalConsiderations: [
        "Configure Multi-Factor Authentication (MFA) policies for all users, especially privileged accounts",
        "Set up Conditional Access policies to control access based on user, device, location, and risk",
        "Enable Identity Protection risk policies for automatic threat response",
        "Configure Privileged Identity Management (PIM) for all privileged roles",
        "Review and configure security defaults and security recommendations",
        "Implement Azure AD Connect for hybrid identity scenarios",
        "Configure self-service password reset and password protection policies",
        "Set up access reviews for regular access validation",
        "Plan for monitoring and alerting on identity-related events"
      ],
      conclusion: "Entra ID P2 provides comprehensive identity protection and access management capabilities. Proper configuration of all features ensures maximum security for your organization's identity infrastructure. Regular monitoring, access reviews, and policy updates are essential for maintaining security posture."
    }
  }
};

// Test request data
const testRequestData = {
  customerName: "Contoso Corporation",
  technologies: ["Microsoft Defender for Identity", "Entra ID P2"],
  author: "John Smith",
  authorRole: "Cloud Security Architect",
  version: "1.0",
  companyAddress: "123 Business Park, Bengaluru, India",
  contactInfo: "john.smith@contoso.com, +91-9876543210",
  reviewerName: "Jane Doe",
  reviewerRole: "Security Manager",
  approverName: "Mike Johnson",
  approverRole: "CISO"
};

// Single technology test data
const singleTechTestData = {
  customerName: "Test Company",
  technologies: ["Microsoft Defender for Identity"],
  author: "Test Author",
  authorRole: "Security Architect",
  version: "1.0",
  companyAddress: "Test Address",
  contactInfo: "test@company.com"
};

// Multiple technologies test data
const multiTechTestData = {
  customerName: "Multi-Tech Corp",
  technologies: [
    "Microsoft Defender for Identity",
    "Entra ID P2",
    "Microsoft Defender for Cloud Apps"
  ],
  author: "Multi Author",
  authorRole: "Senior Security Architect",
  version: "2.0",
  companyAddress: "Multi Address",
  contactInfo: "multi@company.com"
};

module.exports = {
  sampleData,
  testRequestData,
  singleTechTestData,
  multiTechTestData
};
