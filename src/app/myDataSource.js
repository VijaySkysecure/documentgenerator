const path = require("path");
const fs = require("fs");

class MyDataSource {
    /**
     * Creates a new instance of the StandaloneDataSource.
     * @param {string} name The name identifier for this data source
     */
    constructor(name) {
        /**
         * Name of the data source.
         */
        this.name = name;

        /**
         * Local data loaded from files.
         * @private
         */
        this._data = [];
    }

    /**
     * Initializes the data source by loading files from the data directory.
     */
    init() {
        const filePath = path.join(__dirname, "../data");
        
        if (!fs.existsSync(filePath)) {
            console.warn(`Data directory not found: ${filePath}`);
            return;
        }

        const files = fs.readdirSync(filePath);
        
        this._data = files.map(file => {
            try {
                const content = fs.readFileSync(path.join(filePath, file), "utf-8");
                return {
                    content: content.trim(),
                    citation: file
                };
            } catch (error) {
                console.error(`Error reading file ${file}:`, error);
                return {
                    content: "",
                    citation: file
                };
            }
        }).filter(item => item.content.length > 0);

        console.log(`Loaded ${this._data.length} documents from ${filePath}`);
    }

    search(query) {
        if (!query) {
            return [];
        }

        // Create regex patterns for better query understanding
        const queryPatterns = this.createQueryPatterns(query);
        
        // Search through all data with regex patterns
        for (let data of this._data) {
            for (let pattern of queryPatterns) {
                if (pattern.test(data.content)) {
                    return [{
                        content: data.content,
                        citation: data.citation
                    }];
                }
            }
        }

        return [];
    }

    /**
     * Creates regex patterns from user query for better matching
     * @param {string} query The user query
     * @returns {RegExp[]} Array of regex patterns
     */
    createQueryPatterns(query) {
        const patterns = [];
        const queryLower = query.toLowerCase().trim();
        
        // Split query into words and create various pattern combinations
        const words = queryLower.split(/\s+/).filter(word => word.length > 2);
        
        if (words.length === 0) {
            return [new RegExp(queryLower, 'i')];
        }

        // 1. Exact phrase match (case insensitive)
        patterns.push(new RegExp(queryLower.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'));
        
        // 2. All words must be present (in any order)
        if (words.length > 1) {
            const allWordsPattern = words.map(word => 
                word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
            ).join('.*');
            patterns.push(new RegExp(allWordsPattern, 'i'));
        }
        
        // 3. Individual word matches (for partial matches)
        words.forEach(word => {
            if (word.length > 3) { // Only for words longer than 3 characters
                patterns.push(new RegExp(word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'));
            }
        });
        
        // 4. Technology-specific patterns
        const techPatterns = this.getTechnologyPatterns(queryLower);
        patterns.push(...techPatterns);
        
        return patterns;
    }

    /**
     * Creates technology-specific regex patterns
     * @param {string} query The user query in lowercase
     * @returns {RegExp[]} Array of technology-specific patterns
     */
    getTechnologyPatterns(query) {
        const patterns = [];
        
        // Microsoft Defender for Identity patterns
        if (query.includes('defender') && query.includes('identity')) {
            patterns.push(/defender.*identity|mdi|microsoft.*defender.*identity/i);
            patterns.push(/sensor.*requirements|firewall.*requirements|network.*name.*resolution/i);
            patterns.push(/server.*specifications|time.*synchronization|network.*adapters/i);
        }
        
        // Entra ID patterns
        if (query.includes('entra') || query.includes('azure ad')) {
            patterns.push(/entra.*id|azure.*active.*directory|aad/i);
            patterns.push(/identity.*protection|privileged.*identity.*management|pim/i);
            patterns.push(/conditional.*access|multi.*factor.*authentication|mfa/i);
        }
        
        // Defender for Cloud Apps patterns
        if (query.includes('cloud apps') || query.includes('casb')) {
            patterns.push(/defender.*cloud.*apps|cloud.*app.*security|casb/i);
            patterns.push(/shadow.*it|cloud.*security|data.*loss.*prevention/i);
        }
        
        // General security patterns
        if (query.includes('security') || query.includes('prerequisites')) {
            patterns.push(/prerequisites|requirements|licensing|accounts|permissions/i);
            patterns.push(/technical.*requirements|network.*requirements|firewall/i);
        }
        
        return patterns;
    }

    /**
     * Renders search results into a formatted context string for use in prompts.
     * @param {string} query The original search query
     * @returns {{content: string, sources: string[]}} Rendered context with metadata
     */
    renderContext(query) {
        const searchResults = this.search(query);
        
        if (searchResults.length === 0) {
            return {
                content: "",
                sources: []
            };
        }

        let contextContent = "";
        const sources = [];

        for (const result of searchResults) {
            const formattedDoc = this.formatDocument(result.content, result.citation);
            contextContent += formattedDoc + "\n\n";
            sources.push(result.citation);
        }

        return {
            content: contextContent.trim(),
            sources
        };
    }

    /**
     * Get all available documents for browsing or debugging.
     * @returns {Array<{content: string, citation: string}>} Array of all loaded documents
     */
    getAllDocuments() {
        return [...this._data];
    }

    /**
     * Formats a document with its citation for inclusion in context.
     * @param {string} content The document content
     * @param {string} citation The source citation
     * @returns {string} Formatted document string
     * @private
     */
    formatDocument(content, citation) {
        return `<context source="${citation}">\n${content}\n</context>`;
    }
}

module.exports = { MyDataSource };