const pdf = require('pdf-parse');
const fs = require('fs');
const path = require('path');
const { OpenAI } = require('openai');

class PDFProcessor {
    constructor(azureOpenAIKey, azureOpenAIEndpoint, azureOpenAIDeploymentName) {
        this.openai = new OpenAI({
            apiKey: azureOpenAIKey,
            baseURL: `${azureOpenAIEndpoint}/openai/deployments/${azureOpenAIDeploymentName}`,
            defaultQuery: { 'api-version': '2024-10-21' },
            defaultHeaders: {
                'api-key': azureOpenAIKey,
            },
        });
        this.embeddings = new Map();
        this.documentChunks = [];
    }

    async processPDF(pdfPath) {
        try {
            const dataBuffer = fs.readFileSync(pdfPath);
            const data = await pdf(dataBuffer);
            
            // Split document into chunks for better processing
            const chunks = this.splitIntoChunks(data.text, 1000);
            
            // Create chunks without embeddings for now (fallback approach)
            for (let i = 0; i < chunks.length; i++) {
                const chunk = chunks[i];
                
                this.documentChunks.push({
                    id: `chunk_${i}`,
                    content: chunk,
                    embedding: null, // No embedding for now
                    metadata: {
                        page: Math.floor(i / 3) + 1, // Approximate page number
                        chunkIndex: i
                    }
                });
            }
            
            console.log(`Processed PDF: ${chunks.length} chunks created (without embeddings)`);
            return this.documentChunks;
        } catch (error) {
            console.error('Error processing PDF:', error);
            throw error;
        }
    }

    splitIntoChunks(text, chunkSize) {
        const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
        const chunks = [];
        let currentChunk = '';

        for (const sentence of sentences) {
            if (currentChunk.length + sentence.length > chunkSize && currentChunk.length > 0) {
                chunks.push(currentChunk.trim());
                currentChunk = sentence.trim();
            } else {
                currentChunk += (currentChunk ? '. ' : '') + sentence.trim();
            }
        }

        if (currentChunk.trim()) {
            chunks.push(currentChunk.trim());
        }

        return chunks;
    }

    async createEmbedding(text) {
        try {
            const response = await this.openai.embeddings.create({
                model: "text-embedding-3-small",
                input: text
            });
            return response.data[0].embedding;
        } catch (error) {
            console.error('Error creating embedding:', error);
            throw error;
        }
    }

    async findRelevantChunks(query, limit = 5) {
        // Simple keyword-based search without embeddings
        const queryLower = query.toLowerCase();
        const keywords = queryLower.split(' ').filter(word => word.length > 2);
        
        const similarities = this.documentChunks.map(chunk => {
            const contentLower = chunk.content.toLowerCase();
            let score = 0;
            
            // Count keyword matches
            keywords.forEach(keyword => {
                if (contentLower.includes(keyword)) {
                    score += 1;
                }
            });
            
            return {
                ...chunk,
                similarity: score / keywords.length // Normalize by keyword count
            };
        });

        // Sort by similarity and return top results
        return similarities
            .sort((a, b) => b.similarity - a.similarity)
            .slice(0, limit);
    }

    cosineSimilarity(a, b) {
        const dotProduct = a.reduce((sum, val, i) => sum + val * b[i], 0);
        const magnitudeA = Math.sqrt(a.reduce((sum, val) => sum + val * val, 0));
        const magnitudeB = Math.sqrt(b.reduce((sum, val) => sum + val * val, 0));
        return dotProduct / (magnitudeA * magnitudeB);
    }

    getChunksByTechnology(technology) {
        const techKeywords = this.getTechnologyKeywords(technology);
        return this.documentChunks.filter(chunk => 
            techKeywords.some(keyword => 
                chunk.content.toLowerCase().includes(keyword.toLowerCase())
            )
        );
    }

    getTechnologyKeywords(technology) {
        const keywordMap = {
            'Entra ID P1': ['entra id', 'azure ad', 'identity', 'authentication', 'p1', 'premium p1'],
            'Entra ID P2': ['entra id', 'azure ad', 'identity', 'authentication', 'p2', 'premium p2', 'risk', 'conditional access', 'identity protection', 'privileged identity management'],
            'Microsoft Defender for Identity': ['defender for identity', 'mdi', 'sensor', 'domain controller', 'network name resolution', 'nnr', 'firewall requirements', 'server specifications', 'time synchronization', 'network adapters', 'windows event logs', 'licensing', 'accounts', 'permissions', 'net framework', 'microsoft 365 defender portal'],
            'Defender for Cloud Apps': ['defender for cloud apps', 'cloud app security', 'casb', 'cloud security', 'cloud apps'],
            'Microsoft Sentinel': ['sentinel', 'siem', 'security information', 'event management', 'log analytics', 'security orchestration'],
            'Microsoft Defender for Endpoint': ['defender for endpoint', 'endpoint protection', 'edr', 'advanced threat protection', 'mde']
        };
        
        return keywordMap[technology] || [technology.toLowerCase()];
    }
}

module.exports = { PDFProcessor };
