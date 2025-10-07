class IntentDetector {
    constructor() {
        // Keywords for different document types
        this.prereqKeywords = [
            'prerequisite', 'prerequisites', 'pre-req', 'pre req', 'requirements',
            'requirement', 'setup', 'installation', 'configuration', 'deployment',
            'prepare', 'preparation', 'ready', 'readiness'
        ];

        this.hldKeywords = [
            'hld', 'high level design', 'high-level design', 'architecture',
            'design document', 'design doc', 'system design', 'solution design',
            'technical design', 'infrastructure design', 'solution architecture'
        ];

        // Technology keywords for better context
        this.technologyKeywords = [
            'microsoft defender for identity', 'defender for identity', 'mdi',
            'defender for cloud apps', 'cloud apps', 'casb',
            'entra id p1', 'entra id p2', 'azure ad', 'azure active directory',
            'microsoft sentinel', 'sentinel', 'defender for endpoint', 'mde'
        ];
    }

    /**
     * Detects the document type from user message
     * @param {string} userMessage The user's message
     * @returns {string} 'PREREQ', 'HLD', or 'UNKNOWN'
     */
    detectDocumentType(userMessage) {
        if (!userMessage || typeof userMessage !== 'string') {
            return 'UNKNOWN';
        }

        const message = userMessage.toLowerCase().trim();
        
        // Check for explicit HLD indicators
        const hldScore = this.calculateScore(message, this.hldKeywords);
        if (hldScore > 0) {
            return 'HLD';
        }

        // Check for explicit Prereq indicators
        const prereqScore = this.calculateScore(message, this.prereqKeywords);
        if (prereqScore > 0) {
            return 'PREREQ';
        }

        // Default to Prereq for backward compatibility
        // This ensures existing commands still work
        return 'PREREQ';
    }

    /**
     * Calculates a score based on keyword matches
     * @param {string} message The message to analyze
     * @param {string[]} keywords Array of keywords to match
     * @returns {number} Score based on matches
     */
    calculateScore(message, keywords) {
        let score = 0;
        
        keywords.forEach(keyword => {
            if (message.includes(keyword)) {
                // Give higher weight to exact matches
                if (message.includes(` ${keyword} `) || 
                    message.startsWith(`${keyword} `) || 
                    message.endsWith(` ${keyword}`)) {
                    score += 2;
                } else {
                    score += 1;
                }
            }
        });

        return score;
    }

    /**
     * Extracts technologies from user message
     * @param {string} userMessage The user's message
     * @returns {string[]} Array of detected technologies
     */
    extractTechnologies(userMessage) {
        if (!userMessage || typeof userMessage !== 'string') {
            return [];
        }

        const message = userMessage.toLowerCase();
        const detectedTechnologies = [];

        // Check for technology mentions
        if (message.includes('defender for identity') || message.includes('mdi')) {
            detectedTechnologies.push('Microsoft Defender for Identity');
        }
        
        if (message.includes('defender for cloud apps') || message.includes('casb')) {
            detectedTechnologies.push('Defender for Cloud Apps');
        }
        
        if (message.includes('entra id p1') || (message.includes('entra') && message.includes('p1'))) {
            detectedTechnologies.push('Entra ID P1');
        }
        
        if (message.includes('entra id p2') || (message.includes('entra') && message.includes('p2'))) {
            detectedTechnologies.push('Entra ID P2');
        }
        
        if (message.includes('sentinel')) {
            detectedTechnologies.push('Microsoft Sentinel');
        }
        
        if (message.includes('defender for endpoint') || message.includes('mde')) {
            detectedTechnologies.push('Microsoft Defender for Endpoint');
        }

        return detectedTechnologies;
    }

    /**
     * Extracts customer name from user message
     * @param {string} userMessage The user's message
     * @returns {string|null} Detected customer name
     */
    extractCustomerName(userMessage) {
        if (!userMessage || typeof userMessage !== 'string') {
            return null;
        }

        // Look for patterns like "for [Customer Name]"
        const forMatch = userMessage.match(/for\s+([^,]+?)(?:\s+with|\s+authored|$)/i);
        if (forMatch) {
            return forMatch[1].trim();
        }

        // Look for patterns like "Generate document [Customer Name]"
        const generateMatch = userMessage.match(/generate\s+(?:document|hld|prereq)\s+for\s+([^,]+?)(?:\s+with|\s+authored|$)/i);
        if (generateMatch) {
            return generateMatch[1].trim();
        }

        return null;
    }

    /**
     * Extracts author details from user message
     * @param {string} userMessage The user's message
     * @returns {string} Detected author details
     */
    extractAuthorDetails(userMessage) {
        if (!userMessage || typeof userMessage !== 'string') {
            return 'System Generated';
        }

        // Look for patterns like "authored by [Author]"
        const authorMatch = userMessage.match(/authored\s+by\s+([^,]+?)$/i);
        if (authorMatch) {
            return authorMatch[1].trim();
        }

        return 'System Generated';
    }

    /**
     * Comprehensive analysis of user message
     * @param {string} userMessage The user's message
     * @returns {object} Complete analysis result
     */
    analyzeMessage(userMessage) {
        return {
            documentType: this.detectDocumentType(userMessage),
            technologies: this.extractTechnologies(userMessage),
            customerName: this.extractCustomerName(userMessage),
            authorDetails: this.extractAuthorDetails(userMessage),
            originalMessage: userMessage
        };
    }

    /**
     * Validates if the analysis result has sufficient information
     * @param {object} analysis The analysis result
     * @returns {object} Validation result with missing fields
     */
    validateAnalysis(analysis) {
        const missing = [];
        
        if (!analysis.customerName) {
            missing.push('customer name');
        }
        
        if (!analysis.technologies || analysis.technologies.length === 0) {
            missing.push('technology selection');
        }
        
        return {
            isValid: missing.length === 0,
            missingFields: missing
        };
    }
}

module.exports = { IntentDetector };

