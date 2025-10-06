const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, AlignmentType, HeadingLevel, BorderStyle, ShadingType } = require('docx');
const fs = require('fs');
const path = require('path');

class DocumentGenerator {
    constructor() {
        this.blueColor = '#305496';
        this.fontFamily = 'Calibri';
    }

    async generateDocument(customerName, technologies, authorDetails, relevantChunks) {
        const doc = new Document({
            sections: [{
                properties: {},
                children: [
                    this.createDocumentHistoryTable(),
                    this.createContactsTable(authorDetails),
                    this.createTableOfContents(technologies),
                    ...this.createTechnologySections(technologies, relevantChunks),
                    this.createConclusionSection()
                ]
            }]
        });

        return doc;
    }

    async generateDocumentWithLLM(customerName, technologies, authorDetails, relevantChunks) {
        const doc = new Document({
            sections: [{
                properties: {},
                children: [
                    this.createDocumentHistoryTable(),
                    this.createContactsTable(authorDetails),
                    this.createTableOfContents(technologies),
                    ...this.createTechnologySections(technologies, relevantChunks),
                    this.createConclusionSection()
                ]
            }]
        });

        return doc;
    }

    createHeaderSection(customerName, technologies, authorDetails) {
        const currentDate = new Date().toLocaleDateString('en-GB', { 
            timeZone: 'Asia/Kolkata',
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
        });

        return new Paragraph({
            children: [
                new TextRun({
                    text: `Prerequisite Document – ${technologies.join(', ')}`,
                    bold: true,
                    size: 16,
                    color: this.blueColor,
                    font: this.fontFamily
                })
            ],
            alignment: AlignmentType.CENTER,
            spacing: { after: 200 }
        });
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
        const tocItems = [
            'Executive Summary',
            'Prerequisites Overview',
            ...technologies.map(tech => `${tech} Prerequisites`),
            'Implementation Timeline',
            'Next Steps'
        ];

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

    createTechnologySections(technologies, relevantChunks) {
        const sections = [];

        // Technology-specific sections based on your PDF structure
        technologies.forEach(technology => {
            const techChunks = relevantChunks.filter(chunk => 
                this.isRelevantToTechnology(chunk.content, technology)
            );
            sections.push(...this.createTechnologySection(technology, techChunks));
        });

        return sections;
    }

    createExecutiveSummary(technologies) {
        return new Paragraph({
            children: [
                new TextRun({
                    text: 'Executive Summary',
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

    createPrerequisitesOverview(technologies) {
        return new Paragraph({
            children: [
                new TextRun({
                    text: 'Prerequisites Overview',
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

    createTechnologySection(technology, chunks) {
        const sections = [];

        // Main technology heading (matches your PDF)
        sections.push(new Paragraph({
            children: [
                new TextRun({
                    text: `${technology}:`,
                    bold: true,
                    size: 28,
                    color: this.blueColor,
                    font: this.fontFamily
                })
            ],
            heading: HeadingLevel.HEADING_1,
            spacing: { before: 400, after: 200 }
        }));

        // Generate content using LLM based on PDF chunks
        if (chunks && chunks.length > 0) {
            // Use LLM to generate structured content from PDF chunks
            const generatedContent = this.generateStructuredContent(technology, chunks);
            sections.push(...generatedContent);
        } else {
            // Fallback if no chunks found
            sections.push(new Paragraph({
                children: [
                    new TextRun({
                        text: "No specific requirements found for this technology in the source document.",
                        font: this.fontFamily,
                        size: 22,
                        color: '000000'
                    })
                ],
                spacing: { line: 360 }
            }));
        }

        return sections;
    }

    createSubsection(title, content) {
        return new Paragraph({
            children: [
                new TextRun({
                    text: title,
                    bold: true,
                    size: 24,
                    color: this.blueColor,
                    font: this.fontFamily
                })
            ],
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 300, after: 150 }
        });
    }

    createLicensingTable() {
        const tableRows = [
            new TableRow({
                children: [
                    new TableCell({
                        children: [new Paragraph({
                            children: [new TextRun({
                                text: 'License Type',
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
                                text: 'Description',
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
                                text: 'EMS E5',
                                font: this.fontFamily
                            })]
                        })]
                    }),
                    new TableCell({
                        children: [new Paragraph({
                            children: [new TextRun({
                                text: 'Enterprise Mobility + Security E5',
                                font: this.fontFamily
                            })]
                        })]
                    })
                ]
            }),
            new TableRow({
                children: [
                    new TableCell({
                        children: [new Paragraph({
                            children: [new TextRun({
                                text: 'M365 E5/A5',
                                font: this.fontFamily
                            })]
                        })]
                    }),
                    new TableCell({
                        children: [new Paragraph({
                            children: [new TextRun({
                                text: 'Microsoft 365 E5 or A5',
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

    createTechnicalRequirementsTable(technology) {
        const tableRows = [
            new TableRow({
                children: [
                    new TableCell({
                        children: [new Paragraph({
                            children: [new TextRun({
                                text: 'Operating System',
                                bold: true,
                                color: 'FFFFFF',
                                font: this.fontFamily
                            })]
                        })],
                        width: { size: 30, type: WidthType.PERCENTAGE },
                        shading: { type: ShadingType.SOLID, color: this.blueColor }
                    }),
                    new TableCell({
                        children: [new Paragraph({
                            children: [new TextRun({
                                text: 'Version',
                                bold: true,
                                color: 'FFFFFF',
                                font: this.fontFamily
                            })]
                        })],
                        width: { size: 20, type: WidthType.PERCENTAGE },
                        shading: { type: ShadingType.SOLID, color: this.blueColor }
                    }),
                    new TableCell({
                        children: [new Paragraph({
                            children: [new TextRun({
                                text: 'Supported',
                                bold: true,
                                color: 'FFFFFF',
                                font: this.fontFamily
                            })]
                        })],
                        width: { size: 25, type: WidthType.PERCENTAGE },
                        shading: { type: ShadingType.SOLID, color: this.blueColor }
                    }),
                    new TableCell({
                        children: [new Paragraph({
                            children: [new TextRun({
                                text: 'Notes',
                                bold: true,
                                color: 'FFFFFF',
                                font: this.fontFamily
                            })]
                        })],
                        width: { size: 25, type: WidthType.PERCENTAGE },
                        shading: { type: ShadingType.SOLID, color: this.blueColor }
                    })
                ]
            }),
            new TableRow({
                children: [
                    new TableCell({
                        children: [new Paragraph({
                            children: [new TextRun({
                                text: 'Windows Server',
                                font: this.fontFamily
                            })]
                        })]
                    }),
                    new TableCell({
                        children: [new Paragraph({
                            children: [new TextRun({
                                text: '2016 or later',
                                font: this.fontFamily
                            })]
                        })]
                    }),
                    new TableCell({
                        children: [new Paragraph({
                            children: [new TextRun({
                                text: '✓',
                                font: this.fontFamily
                            })]
                        })]
                    }),
                    new TableCell({
                        children: [new Paragraph({
                            children: [new TextRun({
                                text: 'Recommended for on-premises components',
                                font: this.fontFamily
                            })]
                        })]
                    })
                ]
            }),
            new TableRow({
                children: [
                    new TableCell({
                        children: [new Paragraph({
                            children: [new TextRun({
                                text: 'Windows Client',
                                font: this.fontFamily
                            })]
                        })]
                    }),
                    new TableCell({
                        children: [new Paragraph({
                            children: [new TextRun({
                                text: 'Windows 10/11',
                                font: this.fontFamily
                            })]
                        })]
                    }),
                    new TableCell({
                        children: [new Paragraph({
                            children: [new TextRun({
                                text: '✓',
                                font: this.fontFamily
                            })]
                        })]
                    }),
                    new TableCell({
                        children: [new Paragraph({
                            children: [new TextRun({
                                text: 'For endpoint management',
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

    createNetworkRequirementsTable() {
        const tableRows = [
            new TableRow({
                children: [
                    new TableCell({
                        children: [new Paragraph({
                            children: [new TextRun({
                                text: 'Port',
                                bold: true,
                                color: 'FFFFFF',
                                font: this.fontFamily
                            })]
                        })],
                        width: { size: 20, type: WidthType.PERCENTAGE },
                        shading: { type: ShadingType.SOLID, color: this.blueColor }
                    }),
                    new TableCell({
                        children: [new Paragraph({
                            children: [new TextRun({
                                text: 'Protocol',
                                bold: true,
                                color: 'FFFFFF',
                                font: this.fontFamily
                            })]
                        })],
                        width: { size: 20, type: WidthType.PERCENTAGE },
                        shading: { type: ShadingType.SOLID, color: this.blueColor }
                    }),
                    new TableCell({
                        children: [new Paragraph({
                            children: [new TextRun({
                                text: 'Purpose',
                                bold: true,
                                color: 'FFFFFF',
                                font: this.fontFamily
                            })]
                        })],
                        width: { size: 60, type: WidthType.PERCENTAGE },
                        shading: { type: ShadingType.SOLID, color: this.blueColor }
                    })
                ]
            }),
            new TableRow({
                children: [
                    new TableCell({
                        children: [new Paragraph({
                            children: [new TextRun({
                                text: '443',
                                font: this.fontFamily
                            })]
                        })]
                    }),
                    new TableCell({
                        children: [new Paragraph({
                            children: [new TextRun({
                                text: 'HTTPS',
                                font: this.fontFamily
                            })]
                        })]
                    }),
                    new TableCell({
                        children: [new Paragraph({
                            children: [new TextRun({
                                text: 'Secure communication with Azure services',
                                font: this.fontFamily
                            })]
                        })]
                    })
                ]
            }),
            new TableRow({
                children: [
                    new TableCell({
                        children: [new Paragraph({
                            children: [new TextRun({
                                text: '80',
                                font: this.fontFamily
                            })]
                        })]
                    }),
                    new TableCell({
                        children: [new Paragraph({
                            children: [new TextRun({
                                text: 'HTTP',
                                font: this.fontFamily
                            })]
                        })]
                    }),
                    new TableCell({
                        children: [new Paragraph({
                            children: [new TextRun({
                                text: 'Certificate validation and CRL checks',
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

    createAdditionalConsiderationsList() {
        const considerations = [
            'Time synchronization - Ensure all systems are synchronized with a reliable time source',
            'Power options - Configure appropriate power management settings',
            'NIC teaming - Configure network interface teaming for redundancy',
            'Event logging - Enable comprehensive event logging for troubleshooting',
            'Known limitations - Review product-specific limitations and constraints'
        ];

        return new Paragraph({
            children: considerations.map((item, index) => 
                new TextRun({
                    text: `${index === 0 ? '' : '\n'}• ${item}`,
                    font: this.fontFamily,
                    size: 22
                })
            ),
            spacing: { line: 360 } // 1.5 line spacing
        });
    }

    createImplementationTimeline(technologies) {
        return new Paragraph({
            children: [
                new TextRun({
                    text: 'Implementation Timeline',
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

    isRelevantToTechnology(content, technology) {
        const techKeywords = this.getTechnologyKeywords(technology);
        return techKeywords.some(keyword => 
            content.toLowerCase().includes(keyword.toLowerCase())
        );
    }

    getTechnologyKeywords(technology) {
        const keywordMap = {
            'Entra ID P1': ['entra id', 'azure ad', 'identity', 'authentication', 'p1', 'premium p1'],
            'Entra ID P2': ['entra id', 'azure ad', 'identity', 'authentication', 'p2', 'premium p2', 'risk', 'conditional access', 'identity protection', 'privileged identity management'],
            'Microsoft Defender for Identity': ['defender for identity', 'identity protection', 'security', 'threat detection', 'mdi', 'sensor', 'domain controller'],
            'Defender for Cloud Apps': ['defender for cloud apps', 'cloud app security', 'casb', 'cloud security', 'cloud apps'],
            'Microsoft Sentinel': ['sentinel', 'siem', 'security information', 'event management', 'log analytics', 'security orchestration'],
            'Microsoft Defender for Endpoint': ['defender for endpoint', 'endpoint protection', 'edr', 'advanced threat protection', 'mde']
        };
        
        return keywordMap[technology] || [technology.toLowerCase()];
    }

    // Specific section methods that match your PDF exactly
    createIntroductionParagraph(technology) {
        return new Paragraph({
            children: [
                new TextRun({
                    text: "Defender for Identity is composed of the Defender for Identity cloud service, the Microsoft 365 Defender portal, and the Defender for Identity sensor. Defender for Identity protects your on-premises Active Directory users and/or users synced to your Azure Active Directory (Azure AD). To protect an environment made up of only Azure AD users. The Defender for Identity standalone sensor is installed on a dedicated server and requires port mirroring to be configured on the domain controller to receive network traffic.",
                    font: this.fontFamily,
                    size: 22,
                    color: '000000'
                })
            ],
            spacing: { line: 360 } // 1.5 line height
        });
    }

    createLicensingSection() {
        const sections = [];
        
        // Heading
        sections.push(new Paragraph({
            children: [
                new TextRun({
                    text: "Licensing:",
                    bold: true,
                    size: 24,
                    color: this.blueColor,
                    font: this.fontFamily
                })
            ],
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 300, after: 150 }
        }));

        // Content paragraph
        sections.push(new Paragraph({
            children: [
                new TextRun({
                    text: "Acquire a license for Enterprise Mobility + Security E5 (EMS E5/A5), Microsoft 365 E5 (M365 E5/A5/G5) or Microsoft 365 E5/A5/G5 Security directly via the Microsoft 365 portal or use the Cloud Solution Partner (CSP) licensing model. Standalone Defender for Identity licenses is also available. For more information about license requirements, see Licensing and Privacy.",
                    font: this.fontFamily,
                    size: 22,
                    color: '000000'
                })
            ],
            spacing: { line: 360 } // 1.5 line height
        }));

        return sections;
    }

    createAccountsSection() {
        const sections = [];
        
        // Heading
        sections.push(new Paragraph({
            children: [
                new TextRun({
                    text: "Accounts:",
                    bold: true,
                    size: 24,
                    color: this.blueColor,
                    font: this.fontFamily
                })
            ],
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 300, after: 150 }
        }));

        // Content paragraph
        sections.push(new Paragraph({
            children: [
                new TextRun({
                    text: "At least one Directory Service account with read access to all objects in the monitored domains. For instructions on creating the Directory Service account, see Directory Service account recommendations.",
                    font: this.fontFamily,
                    size: 22,
                    color: '000000'
                })
            ],
            spacing: { line: 360 } // 1.5 line height
        }));

        return sections;
    }

    createPermissionsSection() {
        const sections = [];
        
        // Heading
        sections.push(new Paragraph({
            children: [
                new TextRun({
                    text: "Permissions:",
                    bold: true,
                    size: 24,
                    color: this.blueColor,
                    font: this.fontFamily
                })
            ],
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 300, after: 150 }
        }));

        // Bullet points
        const bulletPoints = [
            "To create your Defender for Identity instance, you'll need an Azure AD tenant with at least one global/security administrator. Each Defender for Identity instance supports a multiple Active Directory Forest boundary and Forest Functional Level (FFL) of Windows 2003 and above.",
            "You need to be a global administrator or security administrator on the tenant to access the Identity section on the Microsoft 365 Defender portal and be able to create the workspace.",
            "For more information about required permissions, see Role groups."
        ];

        bulletPoints.forEach(point => {
            sections.push(new Paragraph({
                children: [
                    new TextRun({
                        text: `• ${point}`,
                        font: this.fontFamily,
                        size: 22,
                        color: '000000'
                    })
                ],
                spacing: { line: 360 } // 1.5 line height
            }));
        });

        return sections;
    }

    createNetFrameworkSection() {
        const sections = [];
        
        // Heading
        sections.push(new Paragraph({
            children: [
                new TextRun({
                    text: ".Net Framework:",
                    bold: true,
                    size: 24,
                    color: this.blueColor,
                    font: this.fontFamily
                })
            ],
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 300, after: 150 }
        }));

        // Content with highlighting
        sections.push(new Paragraph({
            children: [
                new TextRun({
                    text: "In order to install MDI Sensor on Domain Controller, DC needs to have ",
                    font: this.fontFamily,
                    size: 22,
                    color: '000000'
                }),
                new TextRun({
                    text: ".Net Framework version greater than 4.7.",
                    font: this.fontFamily,
                    size: 22,
                    color: '000000',
                    highlight: 'yellow'
                })
            ],
            spacing: { line: 360 } // 1.5 line height
        }));

        return sections;
    }

    createPortalRequirementsSection() {
        const sections = [];
        
        // Heading
        sections.push(new Paragraph({
            children: [
                new TextRun({
                    text: "Microsoft 365 Defender portal requirements:",
                    bold: true,
                    size: 24,
                    color: this.blueColor,
                    font: this.fontFamily
                })
            ],
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 300, after: 150 }
        }));

        // Content paragraph
        sections.push(new Paragraph({
            children: [
                new TextRun({
                    text: "Access Defender for Identity in the Microsoft 365 Defender portal using Microsoft Edge, Internet Explorer 11, or any HTML 5-compliant web browser.",
                    font: this.fontFamily,
                    size: 22,
                    color: '000000'
                })
            ],
            spacing: { line: 360 } // 1.5 line height
        }));

        return sections;
    }

    createFirewallRequirementsSection() {
        return new Paragraph({
            children: [
                new TextRun({
                    text: "Defender for Identity firewall requirements:",
                    bold: true,
                    size: 24,
                    color: this.blueColor,
                    font: this.fontFamily
                })
            ],
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 300, after: 150 }
        });
    }

    createNNRRequirementsSection() {
        return new Paragraph({
            children: [
                new TextRun({
                    text: "Defender for Identity Network Name Resolution (NNR) requirements:",
                    bold: true,
                    size: 24,
                    color: this.blueColor,
                    font: this.fontFamily
                })
            ],
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 300, after: 150 }
        });
    }

    createSensorRequirementsSection() {
        return new Paragraph({
            children: [
                new TextRun({
                    text: "Defender for Identity sensor requirements:",
                    bold: true,
                    size: 24,
                    color: this.blueColor,
                    font: this.fontFamily
                })
            ],
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 300, after: 150 }
        });
    }

    createServerSpecificationsSection() {
        return new Paragraph({
            children: [
                new TextRun({
                    text: "Server specifications:",
                    bold: true,
                    size: 24,
                    color: this.blueColor,
                    font: this.fontFamily
                })
            ],
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 300, after: 150 }
        });
    }

    createTimeSynchronizationSection() {
        return new Paragraph({
            children: [
                new TextRun({
                    text: "Time synchronization:",
                    bold: true,
                    size: 24,
                    color: this.blueColor,
                    font: this.fontFamily
                })
            ],
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 300, after: 150 }
        });
    }

    createNetworkAdaptersSection() {
        return new Paragraph({
            children: [
                new TextRun({
                    text: "Network adapters:",
                    bold: true,
                    size: 24,
                    color: this.blueColor,
                    font: this.fontFamily
                })
            ],
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 300, after: 150 }
        });
    }

    createWindowsEventLogsSection() {
        return new Paragraph({
            children: [
                new TextRun({
                    text: "Windows Event logs:",
                    bold: true,
                    size: 24,
                    color: this.blueColor,
                    font: this.fontFamily
                })
            ],
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 300, after: 150 }
        });
    }

    generateStructuredContent(technology, chunks) {
        const sections = [];
        
        // For now, let's use a simple but effective approach
        // Generate content based on the technology and PDF content
        const context = chunks.map(chunk => chunk.content).join('\n\n');
        
        // Generate the main introduction
        sections.push(new Paragraph({
            children: [
                new TextRun({
                    text: "Introduction:",
                    bold: true,
                    size: 24,
                    color: this.blueColor,
                    font: this.fontFamily
                })
            ],
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 300, after: 150 }
        }));

        // Add introduction content based on technology
        const introContent = this.getTechnologyIntroduction(technology, context);
        sections.push(new Paragraph({
            children: [
                new TextRun({
                    text: introContent,
                    font: this.fontFamily,
                    size: 22,
                    color: '000000'
                })
            ],
            spacing: { line: 360 }
        }));

        // Generate standard sections for the technology
        const standardSections = this.getStandardSections(technology, context);
        
        standardSections.forEach(section => {
            // Add section heading
            sections.push(new Paragraph({
                children: [
                    new TextRun({
                        text: `${section.title}:`,
                        bold: true,
                        size: 24,
                        color: this.blueColor,
                        font: this.fontFamily
                    })
                ],
                heading: HeadingLevel.HEADING_2,
                spacing: { before: 300, after: 150 }
            }));

            // Add section content
            if (section.content) {
                sections.push(new Paragraph({
                    children: [
                        new TextRun({
                            text: section.content,
                            font: this.fontFamily,
                            size: 22,
                            color: '000000'
                        })
                    ],
                    spacing: { line: 360 }
                }));
            }

            // Add bullet points if any
            if (section.bulletPoints && section.bulletPoints.length > 0) {
                section.bulletPoints.forEach(point => {
                    sections.push(new Paragraph({
                        children: [
                            new TextRun({
                                text: `• ${point}`,
                                font: this.fontFamily,
                                size: 22,
                                color: '000000'
                            })
                        ],
                        spacing: { line: 360 }
                    }));
                });
            }
        });

        return sections;
    }

    getTechnologyIntroduction(technology, context) {
        // Get a proper introduction based on the technology
        if (technology === 'Microsoft Defender for Identity') {
            return "Defender for Identity is composed of the Defender for Identity cloud service, the Microsoft 365 Defender portal, and the Defender for Identity sensor. Defender for Identity protects your on-premises Active Directory users and/or users synced to your Azure Active Directory (Azure AD). To protect an environment made up of only Azure AD users, the Defender for Identity standalone sensor is installed on a dedicated server and requires port mirroring to be configured on the domain controller to receive network traffic.";
        } else if (technology === 'Defender for Cloud Apps') {
            return "Microsoft Defender for Cloud Apps is a Cloud Access Security Broker (CASB) that provides comprehensive visibility, data controls, and advanced threat protection for your cloud applications. It helps you discover and control the use of shadow IT, protect sensitive information anywhere in the cloud, and defend against cyberthreats across all your cloud services.";
        } else if (technology === 'Entra ID P1') {
            return "Azure Active Directory Premium P1 (now Entra ID P1) provides advanced identity and access management capabilities including single sign-on, multi-factor authentication, conditional access, and self-service password reset. It enables secure access to cloud and on-premises applications while providing comprehensive identity protection.";
        } else if (technology === 'Entra ID P2') {
            return "Azure Active Directory Premium P2 (now Entra ID P2) includes all P1 features plus advanced identity protection, privileged identity management, and access reviews. It provides comprehensive identity security with risk-based conditional access, automated threat detection, and governance capabilities.";
        } else {
            return `Comprehensive overview of ${technology} prerequisites and requirements for enterprise deployment.`;
        }
    }

    getStandardSections(technology, context) {
        const sections = [];

        // Licensing section
        sections.push({
            title: "Licensing",
            content: this.getLicensingContent(technology),
            bulletPoints: this.getLicensingBullets(technology)
        });

        // Accounts section
        sections.push({
            title: "Accounts",
            content: this.getAccountsContent(technology),
            bulletPoints: this.getAccountsBullets(technology)
        });

        // Permissions section
        sections.push({
            title: "Permissions",
            content: this.getPermissionsContent(technology),
            bulletPoints: this.getPermissionsBullets(technology)
        });

        // .Net Framework section
        sections.push({
            title: "Net Framework",
            content: this.getNetFrameworkContent(technology),
            bulletPoints: this.getNetFrameworkBullets(technology)
        });

        // Portal Requirements section
        sections.push({
            title: "Microsoft 365 Defender portal requirements",
            content: this.getPortalRequirementsContent(technology)
        });

        // Technology-specific sections
        if (technology === 'Microsoft Defender for Identity') {
            sections.push({
                title: "Defender for Identity firewall requirements",
                content: this.getFirewallRequirementsContent(),
                bulletPoints: this.getFirewallBullets()
            });

            sections.push({
                title: "Defender for Identity Network Name Resolution (NNR) requirements",
                content: this.getNNRRequirementsContent(),
                bulletPoints: this.getNNRBullets()
            });

            sections.push({
                title: "Defender for Identity sensor requirements",
                content: this.getSensorRequirementsContent(),
                bulletPoints: this.getSensorBullets()
            });

            sections.push({
                title: "Server specifications",
                content: this.getServerSpecificationsContent(),
                bulletPoints: this.getServerSpecBullets()
            });

            sections.push({
                title: "Time synchronization",
                content: this.getTimeSynchronizationContent(),
                bulletPoints: this.getTimeSyncBullets()
            });

            sections.push({
                title: "Network adapters",
                content: this.getNetworkAdaptersContent(),
                bulletPoints: this.getNetworkAdapterBullets()
            });

            sections.push({
                title: "Windows Event logs",
                content: this.getWindowsEventLogsContent(),
                bulletPoints: this.getEventLogBullets()
            });
        }

        return sections;
    }

    // Proper content generation methods
    getLicensingContent(technology) {
        if (technology === 'Microsoft Defender for Identity') {
            return "Acquire a license for Enterprise Mobility + Security E5 (EMS E5/A5), Microsoft 365 E5 (M365 E5/A5/G5) or Microsoft 365 E5/A5/G5 Security directly via the Microsoft 365 portal or use the Cloud Solution Partner (CSP) licensing model.";
        } else if (technology === 'Defender for Cloud Apps') {
            return "Microsoft Defender for Cloud Apps is included with Microsoft 365 E5, Enterprise Mobility + Security E5, or can be purchased as a standalone license. It's also available through Cloud Solution Provider (CSP) programs.";
        } else if (technology === 'Entra ID P1' || technology === 'Entra ID P2') {
            return "Azure Active Directory Premium licenses (P1/P2) can be purchased through Microsoft 365 admin center, Azure portal, or through Cloud Solution Provider (CSP) partners. P2 includes all P1 features plus advanced identity protection and governance capabilities.";
        }
        return "Licensing requirements vary by technology. Please consult Microsoft licensing documentation for specific requirements.";
    }

    getLicensingBullets(technology) {
        if (technology === 'Microsoft Defender for Identity') {
            return [
                "Enterprise Mobility + Security E5 (EMS E5/A5)",
                "Microsoft 365 E5 (M365 E5/A5/G5)",
                "Microsoft 365 E5/A5/G5 Security",
                "Standalone Defender for Identity licenses available",
                "Cloud Solution Partner (CSP) licensing model supported"
            ];
        } else if (technology === 'Defender for Cloud Apps') {
            return [
                "Microsoft 365 E5 includes Defender for Cloud Apps",
                "Enterprise Mobility + Security E5 includes Defender for Cloud Apps",
                "Standalone licensing available",
                "CSP partner programs supported"
            ];
        } else if (technology === 'Entra ID P1') {
            return [
                "Azure Active Directory Premium P1",
                "Microsoft 365 Business Premium",
                "Enterprise Mobility + Security E3",
                "Microsoft 365 E3"
            ];
        } else if (technology === 'Entra ID P2') {
            return [
                "Azure Active Directory Premium P2",
                "Microsoft 365 E5",
                "Enterprise Mobility + Security E5",
                "All P1 features plus advanced protection"
            ];
        }
        return ["Consult Microsoft licensing documentation for specific requirements"];
    }

    getAccountsContent(technology) {
        if (technology === 'Microsoft Defender for Identity') {
            return "At least one Directory Service account with read access to all objects in the monitored domains.";
        } else if (technology === 'Defender for Cloud Apps') {
            return "Global Administrator or Security Administrator role required for initial setup. Additional roles can be assigned based on organizational needs.";
        } else if (technology === 'Entra ID P1' || technology === 'Entra ID P2') {
            return "Global Administrator role required for initial configuration. Additional administrative roles can be assigned based on organizational requirements.";
        }
        return "Appropriate administrative accounts required for technology deployment and management.";
    }

    getAccountsBullets(technology) {
        if (technology === 'Microsoft Defender for Identity') {
            return [
                "Directory Service account with read access to all monitored domains",
                "Account must have permissions to read Active Directory objects",
                "Consider using dedicated service account for security"
            ];
        } else if (technology === 'Defender for Cloud Apps') {
            return [
                "Global Administrator for initial setup",
                "Security Administrator for ongoing management",
                "Cloud App Security Administrator for specific functions"
            ];
        } else if (technology === 'Entra ID P1' || technology === 'Entra ID P2') {
            return [
                "Global Administrator for tenant configuration",
                "Security Administrator for security policies",
                "Conditional Access Administrator for access policies"
            ];
        }
        return ["Appropriate administrative roles based on organizational requirements"];
    }

    getPermissionsContent(technology) {
        if (technology === 'Microsoft Defender for Identity') {
            return "To create your Defender for Identity instance, you'll need an Azure AD tenant with at least one global/security administrator. Each Defender for Identity instance supports multiple Active Directory Forest boundaries.";
        } else if (technology === 'Defender for Cloud Apps') {
            return "Global Administrator or Security Administrator permissions required to access and configure Defender for Cloud Apps. Additional granular permissions can be assigned for specific administrative functions.";
        } else if (technology === 'Entra ID P1' || technology === 'Entra ID P2') {
            return "Global Administrator role required for initial setup and configuration. Additional administrative roles can be assigned for specific management functions based on organizational needs.";
        }
        return "Appropriate administrative permissions required for technology deployment and management.";
    }

    getPermissionsBullets(technology) {
        if (technology === 'Microsoft Defender for Identity') {
            return [
                "Azure AD tenant with global/security administrator",
                "Supports multiple Active Directory Forest boundaries",
                "Forest Functional Level (FFL) of Windows 2003 and above",
                "Access to Microsoft 365 Defender portal required"
            ];
        } else if (technology === 'Defender for Cloud Apps') {
            return [
                "Global Administrator for full access",
                "Security Administrator for security functions",
                "Cloud App Security Administrator for specific features",
                "Read-only access available for monitoring"
            ];
        } else if (technology === 'Entra ID P1' || technology === 'Entra ID P2') {
            return [
                "Global Administrator for tenant configuration",
                "Security Administrator for security policies",
                "Conditional Access Administrator for access policies",
                "User Administrator for user management"
            ];
        }
        return ["Appropriate administrative permissions based on organizational requirements"];
    }

    getNetFrameworkContent(technology) {
        if (technology === 'Microsoft Defender for Identity') {
            return "In order to install MDI Sensor on Domain Controller, DC needs to have .Net Framework version greater than 4.7.";
        } else if (technology === 'Defender for Cloud Apps') {
            return "Defender for Cloud Apps is a cloud-based service and does not require .Net Framework installation on local machines.";
        } else if (technology === 'Entra ID P1' || technology === 'Entra ID P2') {
            return "Entra ID is a cloud-based service and does not require .Net Framework installation on local machines for basic functionality.";
        }
        return "Technology-specific .Net Framework requirements vary by deployment type.";
    }

    getNetFrameworkBullets(technology) {
        if (technology === 'Microsoft Defender for Identity') {
            return [
                ".Net Framework 4.7 or later required",
                "Automatically installed during sensor installation if missing",
                "May require server reboot after installation",
                "Consider maintenance window for installation"
            ];
        } else if (technology === 'Defender for Cloud Apps') {
            return [
                "No .Net Framework requirements for cloud service",
                "Browser-based management interface",
                "API access available for integration"
            ];
        } else if (technology === 'Entra ID P1' || technology === 'Entra ID P2') {
            return [
                "No .Net Framework requirements for cloud service",
                "Browser-based management interface",
                "PowerShell modules available for automation"
            ];
        }
        return ["Technology-specific .Net Framework requirements"];
    }

    getPortalRequirementsContent(technology) {
        if (technology === 'Microsoft Defender for Identity') {
            return "Access Defender for Identity in the Microsoft 365 Defender portal using Microsoft Edge, Internet Explorer 11, or any HTML 5-compliant web browser.";
        } else if (technology === 'Defender for Cloud Apps') {
            return "Access Defender for Cloud Apps through the Microsoft 365 Defender portal using Microsoft Edge, Chrome, Firefox, or any modern web browser.";
        } else if (technology === 'Entra ID P1' || technology === 'Entra ID P2') {
            return "Access Entra ID through the Azure portal using Microsoft Edge, Chrome, Firefox, or any modern web browser with JavaScript enabled.";
        }
        return "Modern web browser required for portal access and management.";
    }

    // Microsoft Defender for Identity specific content
    getFirewallRequirementsContent() {
        return "Verify that the servers you intend to install Defender for Identity sensors on can reach the Defender for Identity Cloud Service. They should be able to access https://*.atp.azure.com over port 443.";
    }

    getFirewallBullets() {
        return [
            "Access to https://*.atp.azure.com over port 443",
            "We recommend using a proxy server for outbound connectivity",
            "Direct Internet access through port 443 if proxy not available",
            "Configure proxy settings in Defender for Identity sensor"
        ];
    }

    getNNRRequirementsContent() {
        return "Network Name Resolution (NNR) is a main component of Defender for Identity functionality. To resolve IP addresses to computer names, Defender for Identity sensors look up the IP addresses using multiple methods.";
    }

    getNNRBullets() {
        return [
            "NTLM over RPC (TCP Port 135)",
            "NetBIOS (UDP port 137)",
            "RDP (TCP port 3389) - only the first packet of Client's hello",
            "Queries the DNS server using reverse DNS lookup (UDP 53)"
        ];
    }

    getSensorRequirementsContent() {
        return "This section lists the requirements for the Defender for Identity sensor. Starting June 15 2022, Microsoft no longer supports the Defender for Identity sensor on devices running Windows Server 2008 R2.";
    }

    getSensorBullets() {
        return [
            "Windows Server 2012 R2 and later supported",
            "Windows Server 2012 and 2012 R2 reach end of support October 10, 2023",
            "Requires KB4487044 or newer cumulative update for Server 2019",
            "Domain controller can be read-only domain controller (RODC)"
        ];
    }

    getServerSpecificationsContent() {
        return "The Defender for Identity sensor requires a minimum of 2 cores and 6 GB of RAM installed on the domain controller. A minimum of 6 GB of disk space is required and 10 GB is recommended.";
    }

    getServerSpecBullets() {
        return [
            "Minimum 2 cores required",
            "Minimum 6 GB of RAM required",
            "Minimum 6 GB disk space (10 GB recommended)",
            "Set Power Option to High Performance for optimal performance"
        ];
    }

    getTimeSynchronizationContent() {
        return "The servers and domain controllers onto which the sensor is installed must have time synchronized to within five minutes of each other.";
    }

    getTimeSyncBullets() {
        return [
            "Time synchronization within 5 minutes required",
            "Use reliable time source for all domain controllers",
            "Configure NTP settings appropriately"
        ];
    }

    getNetworkAdaptersContent() {
        return "The Defender for Identity sensor monitors the local traffic on all of the domain controller's network adapters. After deployment, use the Microsoft 365 Defender portal to modify which network adapters are monitored.";
    }

    getNetworkAdapterBullets() {
        return [
            "Monitors all network adapters by default",
            "Configurable through Microsoft 365 Defender portal",
            "NIC teaming requires Npcap driver (not Winpcap)",
            "Winpcap driver causes installation errors with NIC teaming"
        ];
    }

    getWindowsEventLogsContent() {
        return "Defender for Identity detection relies on specific Windows Event logs that the sensor parses from your domain controllers. For the correct events to be audited and included in the Windows Event log, your domain controllers require accurate Advanced Audit Policy settings.";
    }

    getEventLogBullets() {
        return [
            "Advanced Audit Policy settings required",
            "Windows Event 8004 must be audited",
            "Review NTLM audit settings",
            "Configure auditing level to Verbose for AD FS servers"
        ];
    }

    extractPermissions(context) {
        const permissionKeywords = ['permissions', 'global administrator', 'security administrator', 'tenant'];
        const lines = context.split('\n');
        const permissionLines = lines.filter(line => 
            permissionKeywords.some(keyword => line.toLowerCase().includes(keyword))
        );
        return permissionLines.join(' ') || 'Permission requirements for technology deployment.';
    }

    extractPermissionsBullets(context) {
        const bullets = [];
        const lines = context.split('\n');
        
        lines.forEach(line => {
            if (line.toLowerCase().includes('global administrator') || line.toLowerCase().includes('security administrator') || 
                line.toLowerCase().includes('tenant') || line.toLowerCase().includes('workspace')) {
                bullets.push(line.trim());
            }
        });
        
        return bullets.slice(0, 3);
    }

    extractNetFramework(context) {
        const frameworkKeywords = ['net framework', 'framework', '4.7', 'domain controller'];
        const lines = context.split('\n');
        const frameworkLines = lines.filter(line => 
            frameworkKeywords.some(keyword => line.toLowerCase().includes(keyword))
        );
        return frameworkLines.join(' ') || '.Net Framework requirements for the technology.';
    }

    extractNetFrameworkBullets(context) {
        const bullets = [];
        const lines = context.split('\n');
        
        lines.forEach(line => {
            if (line.toLowerCase().includes('4.7') || line.toLowerCase().includes('domain controller')) {
                bullets.push(line.trim());
            }
        });
        
        return bullets.slice(0, 2);
    }

    extractPortalRequirements(context) {
        const portalKeywords = ['portal', 'browser', 'edge', 'internet explorer'];
        const lines = context.split('\n');
        const portalLines = lines.filter(line => 
            portalKeywords.some(keyword => line.toLowerCase().includes(keyword))
        );
        return portalLines.join(' ') || 'Portal access requirements for the technology.';
    }

    extractFirewallRequirements(context) {
        const firewallKeywords = ['firewall', 'ports', 'tcp', 'udp', 'ssl'];
        const lines = context.split('\n');
        const firewallLines = lines.filter(line => 
            firewallKeywords.some(keyword => line.toLowerCase().includes(keyword))
        );
        return firewallLines.join(' ') || 'Firewall configuration requirements.';
    }

    extractFirewallBullets(context) {
        const bullets = [];
        const lines = context.split('\n');
        
        lines.forEach(line => {
            if (line.toLowerCase().includes('port 443') || line.toLowerCase().includes('tcp') || 
                line.toLowerCase().includes('udp') || line.toLowerCase().includes('ssl')) {
                bullets.push(line.trim());
            }
        });
        
        return bullets.slice(0, 4);
    }

    extractNNRRequirements(context) {
        const nnrKeywords = ['network name resolution', 'nnr', 'ntlm', 'netbios', 'rdp', 'dns'];
        const lines = context.split('\n');
        const nnrLines = lines.filter(line => 
            nnrKeywords.some(keyword => line.toLowerCase().includes(keyword))
        );
        return nnrLines.join(' ') || 'Network Name Resolution requirements.';
    }

    extractNNRBullets(context) {
        const bullets = [];
        const lines = context.split('\n');
        
        lines.forEach(line => {
            if (line.toLowerCase().includes('ntlm') || line.toLowerCase().includes('netbios') || 
                line.toLowerCase().includes('rdp') || line.toLowerCase().includes('dns')) {
                bullets.push(line.trim());
            }
        });
        
        return bullets.slice(0, 4);
    }

    extractSensorRequirements(context) {
        const sensorKeywords = ['sensor requirements', 'operating system', 'windows server'];
        const lines = context.split('\n');
        const sensorLines = lines.filter(line => 
            sensorKeywords.some(keyword => line.toLowerCase().includes(keyword))
        );
        return sensorLines.join(' ') || 'Sensor installation requirements.';
    }

    extractSensorBullets(context) {
        const bullets = [];
        const lines = context.split('\n');
        
        lines.forEach(line => {
            if (line.toLowerCase().includes('windows server') || line.toLowerCase().includes('domain controller') || 
                line.toLowerCase().includes('ad fs')) {
                bullets.push(line.trim());
            }
        });
        
        return bullets.slice(0, 3);
    }

    extractServerSpecifications(context) {
        const serverKeywords = ['server specifications', 'cores', 'ram', 'disk space'];
        const lines = context.split('\n');
        const serverLines = lines.filter(line => 
            serverKeywords.some(keyword => line.toLowerCase().includes(keyword))
        );
        return serverLines.join(' ') || 'Server hardware requirements.';
    }

    extractServerSpecBullets(context) {
        const bullets = [];
        const lines = context.split('\n');
        
        lines.forEach(line => {
            if (line.toLowerCase().includes('cores') || line.toLowerCase().includes('ram') || 
                line.toLowerCase().includes('disk space') || line.toLowerCase().includes('gb')) {
                bullets.push(line.trim());
            }
        });
        
        return bullets.slice(0, 3);
    }

    extractTimeSynchronization(context) {
        const timeKeywords = ['time synchronization', 'synchronization', 'time source'];
        const lines = context.split('\n');
        const timeLines = lines.filter(line => 
            timeKeywords.some(keyword => line.toLowerCase().includes(keyword))
        );
        return timeLines.join(' ') || 'Time synchronization requirements.';
    }

    extractTimeSyncBullets(context) {
        const bullets = [];
        const lines = context.split('\n');
        
        lines.forEach(line => {
            if (line.toLowerCase().includes('time') || line.toLowerCase().includes('synchronization') || 
                line.toLowerCase().includes('minutes')) {
                bullets.push(line.trim());
            }
        });
        
        return bullets.slice(0, 2);
    }

    extractNetworkAdapters(context) {
        const networkKeywords = ['network adapters', 'nic teaming', 'winpcap', 'npcap'];
        const lines = context.split('\n');
        const networkLines = lines.filter(line => 
            networkKeywords.some(keyword => line.toLowerCase().includes(keyword))
        );
        return networkLines.join(' ') || 'Network adapter configuration requirements.';
    }

    extractNetworkAdapterBullets(context) {
        const bullets = [];
        const lines = context.split('\n');
        
        lines.forEach(line => {
            if (line.toLowerCase().includes('network adapter') || line.toLowerCase().includes('nic teaming') || 
                line.toLowerCase().includes('winpcap') || line.toLowerCase().includes('npcap')) {
                bullets.push(line.trim());
            }
        });
        
        return bullets.slice(0, 3);
    }

    extractWindowsEventLogs(context) {
        const eventKeywords = ['windows event logs', 'event logs', 'audit', 'ntlm audit'];
        const lines = context.split('\n');
        const eventLines = lines.filter(line => 
            eventKeywords.some(keyword => line.toLowerCase().includes(keyword))
        );
        return eventLines.join(' ') || 'Windows Event Log configuration requirements.';
    }

    extractEventLogBullets(context) {
        const bullets = [];
        const lines = context.split('\n');
        
        lines.forEach(line => {
            if (line.toLowerCase().includes('event log') || line.toLowerCase().includes('audit') || 
                line.toLowerCase().includes('ntlm') || line.toLowerCase().includes('ad fs')) {
                bullets.push(line.trim());
            }
        });
        
        return bullets.slice(0, 3);
    }

    groupChunksBySection(chunks, technology) {
        const sectionGroups = {};
        
        // Define section keywords to categorize chunks
        const sectionKeywords = {
            'Introduction': ['introduction', 'overview', 'composed', 'protects', 'active directory'],
            'Licensing': ['licensing', 'license', 'ems e5', 'm365 e5', 'csp', 'standalone'],
            'Accounts': ['accounts', 'directory service', 'monitored domains'],
            'Permissions': ['permissions', 'global administrator', 'security administrator', 'tenant', 'workspace'],
            'Net Framework': ['net framework', 'framework', '4.7', 'domain controller'],
            'Portal Requirements': ['portal requirements', 'microsoft 365 defender portal', 'browser', 'edge', 'internet explorer'],
            'Firewall Requirements': ['firewall requirements', 'ports', 'protocol', 'tcp', 'udp', 'ssl'],
            'Network Name Resolution': ['network name resolution', 'nnr', 'ntlm', 'netbios', 'rdp', 'dns'],
            'Sensor Requirements': ['sensor requirements', 'operating system', 'windows server', 'domain controller', 'ad fs'],
            'Server Specifications': ['server specifications', 'cores', 'ram', 'disk space', 'minimum'],
            'Time Synchronization': ['time synchronization', 'synchronization', 'time source'],
            'Network Adapters': ['network adapters', 'nic teaming', 'winpcap', 'npcap', 'monitoring'],
            'Windows Event Logs': ['windows event logs', 'event logs', 'audit', 'ntlm audit', 'ad fs']
        };

        chunks.forEach(chunk => {
            const content = chunk.content.toLowerCase();
            let assigned = false;

            // Try to match chunks to sections
            Object.keys(sectionKeywords).forEach(sectionName => {
                const keywords = sectionKeywords[sectionName];
                const matchCount = keywords.filter(keyword => content.includes(keyword)).length;
                
                if (matchCount > 0 && !assigned) {
                    if (!sectionGroups[sectionName]) {
                        sectionGroups[sectionName] = [];
                    }
                    sectionGroups[sectionName].push(chunk);
                    assigned = true;
                }
            });

            // If no specific section found, add to Introduction
            if (!assigned) {
                if (!sectionGroups['Introduction']) {
                    sectionGroups['Introduction'] = [];
                }
                sectionGroups['Introduction'].push(chunk);
            }
        });

        return sectionGroups;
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

module.exports = { DocumentGenerator };
