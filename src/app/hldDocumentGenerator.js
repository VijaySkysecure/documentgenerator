const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, AlignmentType, HeadingLevel, BorderStyle, ShadingType } = require('docx');
const fs = require('fs');
const path = require('path');

class HLDDocumentGenerator {
    constructor() {
        this.blueColor = '#305496';
        this.fontFamily = 'Calibri';
    }

    async generateDocument(customerName, technologies, authorDetails, referenceContent) {
        const doc = new Document({
            sections: [{
                properties: {},
                children: [
                    this.createDocumentHistoryTable(),
                    this.createContactsTable(authorDetails),
                    this.createTableOfContents(technologies),
                    ...this.createHLDSections(technologies, referenceContent),
                    this.createConclusionSection()
                ]
            }]
        });

        return doc;
    }

    createDocumentHistoryTable() {
        return new Paragraph({
            children: [
                new TextRun({
                    text: 'Document History',
                    bold: true,
                    size: 28,
                    color: this.blueColor,
                    font: this.fontFamily
                })
            ],
            heading: HeadingLevel.HEADING_1,
            spacing: { before: 400, after: 200 }
        });
    }

    createContactsTable(authorDetails) {
        const tableRows = [
            new TableRow({
                children: [
                    new TableCell({
                        children: [new Paragraph({
                            children: [new TextRun({
                                text: 'Name',
                                bold: true,
                                color: 'FFFFFF',
                                font: this.fontFamily
                            })]
                        })],
                        width: { size: 50, type: WidthType.PERCENTAGE },
                        shading: { type: ShadingType.SOLID, color: this.blueColor }
                    }),
                    new TableCell({
                        children: [new Paragraph({
                            children: [new TextRun({
                                text: 'Position',
                                bold: true,
                                color: 'FFFFFF',
                                font: this.fontFamily
                            })]
                        })],
                        width: { size: 50, type: WidthType.PERCENTAGE },
                        shading: { type: ShadingType.SOLID, color: this.blueColor }
                    })
                ]
            }),
            new TableRow({
                children: [
                    new TableCell({
                        children: [new Paragraph({
                            children: [new TextRun({
                                text: authorDetails || 'System Generated',
                                font: this.fontFamily
                            })]
                        })]
                    }),
                    new TableCell({
                        children: [new Paragraph({
                            children: [new TextRun({
                                text: 'Technical Consultant',
                                font: this.fontFamily
                            })]
                        })]
                    })
                ]
            })
        ];

        return new Table({
            rows: tableRows,
            width: { size: 100, type: WidthType.PERCENTAGE },
            borders: this.createTableBorders()
        });
    }

    createTableOfContents(technologies) {
        return new Paragraph({
            children: [
                new TextRun({
                    text: 'Table of Contents',
                    bold: true,
                    size: 28,
                    color: this.blueColor,
                    font: this.fontFamily
                })
            ],
            heading: HeadingLevel.HEADING_1,
            spacing: { before: 400, after: 200 }
        });
    }

    createHLDSections(technologies, referenceContent) {
        const sections = [];

        technologies.forEach(technology => {
            // Main technology heading
            sections.push(new Paragraph({
                children: [
                    new TextRun({
                        text: `${technology} High Level Design:`,
                        bold: true,
                        size: 28,
                        color: this.blueColor,
                        font: this.fontFamily
                    })
                ],
                heading: HeadingLevel.HEADING_1,
                spacing: { before: 400, after: 200 }
            }));

            // Generate HLD sections
            const hldSections = this.generateHLDSections(technology, referenceContent);
            sections.push(...hldSections);
        });

        return sections;
    }

    generateHLDSections(technology, referenceContent) {
        const sections = [];

        // Get template content for this technology
        const templateContent = this.getTemplateContentForTechnology(technology, referenceContent);

        // Architecture Overview
        sections.push(new Paragraph({
            children: [
                new TextRun({
                    text: "Architecture Overview:",
                    bold: true,
                    size: 24,
                    color: this.blueColor,
                    font: this.fontFamily
                })
            ],
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 300, after: 150 }
        }));

        const architectureContent = this.getArchitectureContent(technology, templateContent);
        sections.push(new Paragraph({
            children: [
                new TextRun({
                    text: architectureContent,
                    font: this.fontFamily,
                    size: 22,
                    color: '000000'
                })
            ],
            spacing: { line: 360 }
        }));

        // System Components
        sections.push(new Paragraph({
            children: [
                new TextRun({
                    text: "System Components:",
                    bold: true,
                    size: 24,
                    color: this.blueColor,
                    font: this.fontFamily
                })
            ],
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 300, after: 150 }
        }));

        const components = this.getSystemComponents(technology);
        components.forEach(component => {
            sections.push(new Paragraph({
                children: [
                    new TextRun({
                        text: `• ${component}`,
                        font: this.fontFamily,
                        size: 22,
                        color: '000000'
                    })
                ],
                spacing: { line: 360 }
            }));
        });

        // Integration Points
        sections.push(new Paragraph({
            children: [
                new TextRun({
                    text: "Integration Points:",
                    bold: true,
                    size: 24,
                    color: this.blueColor,
                    font: this.fontFamily
                })
            ],
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 300, after: 150 }
        }));

        const integrations = this.getIntegrationPoints(technology);
        integrations.forEach(integration => {
            sections.push(new Paragraph({
                children: [
                    new TextRun({
                        text: `• ${integration}`,
                        font: this.fontFamily,
                        size: 22,
                        color: '000000'
                    })
                ],
                spacing: { line: 360 }
            }));
        });

        // Security Design
        sections.push(new Paragraph({
            children: [
                new TextRun({
                    text: "Security Design:",
                    bold: true,
                    size: 24,
                    color: this.blueColor,
                    font: this.fontFamily
                })
            ],
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 300, after: 150 }
        }));

        const securityMeasures = this.getSecurityMeasures(technology);
        securityMeasures.forEach(measure => {
            sections.push(new Paragraph({
                children: [
                    new TextRun({
                        text: `• ${measure}`,
                        font: this.fontFamily,
                        size: 22,
                        color: '000000'
                    })
                ],
                spacing: { line: 360 }
            }));
        });

        // Deployment Architecture
        sections.push(new Paragraph({
            children: [
                new TextRun({
                    text: "Deployment Architecture:",
                    bold: true,
                    size: 24,
                    color: this.blueColor,
                    font: this.fontFamily
                })
            ],
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 300, after: 150 }
        }));

        const deploymentContent = this.getDeploymentContent(technology);
        sections.push(new Paragraph({
            children: [
                new TextRun({
                    text: deploymentContent,
                    font: this.fontFamily,
                    size: 22,
                    color: '000000'
                })
            ],
            spacing: { line: 360 }
        }));

        return sections;
    }

    getArchitectureContent(technology, templateContent = null) {
        // Try to extract content from template first
        if (templateContent && templateContent.textContent) {
            const text = templateContent.textContent;
            
            // Look for architecture/design sections in the template
            const architectureMatch = text.match(/(?:architecture|design|system design)[\s\S]*?(?=\n\s*\n|\n\s*[A-Z][a-z]+:|$)/i);
            if (architectureMatch) {
                return architectureMatch[0].trim().substring(0, 500) + '...';
            }
            
            // Look for product overview section
            const overviewMatch = text.match(/(?:product overview|introduction)[\s\S]*?(?=\n\s*\n|\n\s*[A-Z][a-z]+:|$)/i);
            if (overviewMatch) {
                return overviewMatch[0].trim().substring(0, 500) + '...';
            }
        }
        
        // Fallback to hardcoded content
        if (technology === 'Microsoft Defender for Identity') {
            return "The Microsoft Defender for Identity architecture consists of three main components: the cloud service, the Microsoft 365 Defender portal, and the on-premises sensors. The sensors are deployed on domain controllers and AD FS servers to monitor network traffic and collect security events. Data is transmitted securely to the cloud service for analysis and threat detection.";
        } else if (technology === 'Defender for Cloud Apps') {
            return "Defender for Cloud Apps operates as a cloud-based security service that provides visibility and control over cloud applications. The architecture includes cloud app discovery, data loss prevention, threat protection, and compliance monitoring capabilities. It integrates with existing identity providers and security tools.";
        } else if (technology === 'Entra ID P1' || technology === 'Entra ID P2') {
            return "Entra ID provides cloud-based identity and access management services. The architecture includes identity governance, conditional access policies, multi-factor authentication, and integration with on-premises Active Directory through Azure AD Connect.";
        } else {
            return `High-level architecture overview for ${technology} implementation, including core components, service interactions, and deployment considerations.`;
        }
    }

    getSystemComponents(technology) {
        if (technology === 'Microsoft Defender for Identity') {
            return [
                "Defender for Identity Cloud Service - Centralized threat detection and analysis",
                "Microsoft 365 Defender Portal - Management and monitoring interface",
                "Defender for Identity Sensors - On-premises data collection agents",
                "Network Name Resolution (NNR) - IP to hostname resolution service",
                "Directory Service Account - Read-only access to Active Directory"
            ];
        } else if (technology === 'Defender for Cloud Apps') {
            return [
                "Cloud App Security Broker (CASB) - Core security service",
                "API Connectors - Integration with cloud applications",
                "Log Collectors - On-premises log aggregation",
                "Discovery Engine - Shadow IT detection",
                "Policy Engine - Data loss prevention and compliance"
            ];
        } else if (technology === 'Entra ID P1' || technology === 'Entra ID P2') {
            return [
                "Azure Active Directory - Core identity service",
                "Azure AD Connect - On-premises synchronization",
                "Conditional Access - Risk-based access policies",
                "Multi-Factor Authentication - Additional security layer",
                "Identity Protection - Advanced threat detection (P2 only)"
            ];
        } else {
            return [
                "Core Service Components",
                "Management Interface",
                "Data Processing Engine",
                "Security Layer",
                "Integration Services"
            ];
        }
    }

    getIntegrationPoints(technology) {
        if (technology === 'Microsoft Defender for Identity') {
            return [
                "Active Directory - Primary data source for identity information",
                "Azure Active Directory - Cloud identity synchronization",
                "Microsoft 365 Defender - Unified security management",
                "SIEM Systems - Security event forwarding",
                "Network Infrastructure - Traffic monitoring and analysis"
            ];
        } else if (technology === 'Defender for Cloud Apps') {
            return [
                "Microsoft 365 - Native integration with Office 365 services",
                "Azure Active Directory - Identity and access management",
                "Third-party Cloud Apps - API-based integration",
                "SIEM Systems - Log forwarding and correlation",
                "DLP Solutions - Data loss prevention policies"
            ];
        } else if (technology === 'Entra ID P1' || technology === 'Entra ID P2') {
            return [
                "On-premises Active Directory - Directory synchronization",
                "Microsoft 365 - Office 365 and productivity services",
                "Azure Services - Cloud resource access",
                "Third-party Applications - SAML/OAuth integration",
                "SIEM Systems - Identity event logging"
            ];
        } else {
            return [
                "Identity Provider Integration",
                "Cloud Service Integration",
                "Security Tool Integration",
                "Monitoring System Integration",
                "Data Source Integration"
            ];
        }
    }

    getSecurityMeasures(technology) {
        if (technology === 'Microsoft Defender for Identity') {
            return [
                "Encrypted communication between sensors and cloud service",
                "Role-based access control for portal access",
                "Network segmentation for sensor deployment",
                "Audit logging for all administrative activities",
                "Threat detection algorithms for identity-based attacks"
            ];
        } else if (technology === 'Defender for Cloud Apps') {
            return [
                "API-based secure communication with cloud applications",
                "Data encryption in transit and at rest",
                "Granular access controls and permissions",
                "Real-time threat detection and response",
                "Compliance monitoring and reporting"
            ];
        } else if (technology === 'Entra ID P1' || technology === 'Entra ID P2') {
            return [
                "Multi-factor authentication enforcement",
                "Conditional access policies based on risk",
                "Identity protection and risk assessment",
                "Privileged identity management (P2 only)",
                "Secure token-based authentication"
            ];
        } else {
            return [
                "Authentication and Authorization",
                "Data Encryption",
                "Network Security",
                "Audit and Compliance",
                "Threat Protection"
            ];
        }
    }

    getDeploymentContent(technology) {
        if (technology === 'Microsoft Defender for Identity') {
            return "Defender for Identity sensors are deployed on domain controllers and AD FS servers within the on-premises environment. The cloud service is hosted in Microsoft's Azure infrastructure. Deployment follows a hub-and-spoke model with centralized management through the Microsoft 365 Defender portal.";
        } else if (technology === 'Defender for Cloud Apps') {
            return "Defender for Cloud Apps is deployed as a cloud-native service with optional on-premises log collectors. The service scales automatically based on usage and integrates seamlessly with existing Microsoft 365 and Azure environments.";
        } else if (technology === 'Entra ID P1' || technology === 'Entra ID P2') {
            return "Entra ID is deployed as a cloud service with optional on-premises components through Azure AD Connect. The service provides global availability with regional data residency options and automatic failover capabilities.";
        } else {
            return `Deployment architecture for ${technology} including cloud and on-premises components, scalability considerations, and high availability design.`;
        }
    }

    createConclusionSection() {
        return new Paragraph({
            children: [
                new TextRun({
                    text: 'Next Steps',
                    bold: true,
                    size: 28,
                    color: this.blueColor,
                    font: this.fontFamily
                })
            ],
            heading: HeadingLevel.HEADING_1,
            spacing: { before: 400, after: 200 }
        });
    }

    getTemplateContentForTechnology(technology, referenceContent) {
        // If referenceContent is an array of chunks, try to find template content
        if (Array.isArray(referenceContent) && referenceContent.length > 0) {
            // Look for chunks that contain template content
            const templateChunk = referenceContent.find(chunk => 
                chunk.metadata && chunk.metadata.sourceFile && 
                chunk.metadata.sourceFile.includes('.docx')
            );
            
            if (templateChunk) {
                // Return a mock template content object
                return {
                    textContent: referenceContent.map(chunk => chunk.content).join('\n\n'),
                    htmlContent: '',
                    chunks: referenceContent
                };
            }
        }
        
        return null;
    }

    createTableBorders() {
        return {
            top: { style: BorderStyle.SINGLE, color: '000000', size: 1 },
            bottom: { style: BorderStyle.SINGLE, color: '000000', size: 1 },
            left: { style: BorderStyle.SINGLE, color: '000000', size: 1 },
            right: { style: BorderStyle.SINGLE, color: '000000', size: 1 },
            insideHorizontal: { style: BorderStyle.SINGLE, color: '000000', size: 1 },
            insideVertical: { style: BorderStyle.SINGLE, color: '000000', size: 1 }
        };
    }

    async saveDocument(doc, filename) {
        const buffer = await Packer.toBuffer(doc);
        const outputPath = path.join(__dirname, '../output', filename);
        
        // Ensure output directory exists
        const outputDir = path.dirname(outputPath);
        if (!fs.existsSync(outputDir)) {
            fs.mkdirSync(outputDir, { recursive: true });
        }
        
        fs.writeFileSync(outputPath, buffer);
        return outputPath;
    }
}

module.exports = { HLDDocumentGenerator };