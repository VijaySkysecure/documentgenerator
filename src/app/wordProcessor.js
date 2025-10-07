const mammoth = require('mammoth');
const fs = require('fs');
const path = require('path');

class WordProcessor {
    constructor() {
        this.documentChunks = [];
        this.templateContent = new Map(); // Store content by technology
    }

    async processWordDocument(docxPath) {
        try {
            console.log(`Processing Word document: ${docxPath}`);
            
            // Extract text content using mammoth
            const result = await mammoth.extractRawText({ path: docxPath });
            const textContent = result.value;
            
            // Also extract HTML to get structure information
            const htmlResult = await mammoth.convertToHtml({ path: docxPath });
            const htmlContent = htmlResult.value;
            
            // Split content into chunks
            const chunks = this.splitIntoChunks(textContent, 1000);
            
            // Store chunks with metadata
            for (let i = 0; i < chunks.length; i++) {
                this.documentChunks.push({
                    id: `hld_chunk_${i}`,
                    content: chunks[i],
                    htmlContent: htmlContent.substring(i * 100, (i + 1) * 100), // Store HTML snippet
                    metadata: { 
                        chunkIndex: i,
                        sourceFile: path.basename(docxPath)
                    }
                });
            }
            
            // Store full content for template matching
            const fileName = path.basename(docxPath);
            this.templateContent.set(fileName, {
                textContent,
                htmlContent,
                chunks: chunks
            });
            
            console.log(`Processed Word document: ${chunks.length} chunks created`);
            return this.documentChunks;
        } catch (error) {
            console.error('Error processing Word document:', error);
            // Fallback: return some dummy content if parsing fails
            this.documentChunks.push({
                id: 'hld_chunk_0',
                content: 'This is placeholder content for HLD document. Actual content extraction from DOCX failed.',
                metadata: { chunkIndex: 0, sourceFile: 'error' }
            });
            return this.documentChunks;
        }
    }

    async processMultipleHLDTemplates() {
        const templateFiles = [
            'High Level Design Document- Entra ID P1 & P2 1.docx',
            'KPIT_High Level Design Document- MDCA 1.docx'
        ];
        
        this.documentChunks = []; // Reset chunks
        this.templateContent.clear(); // Reset template content
        
        for (const templateFile of templateFiles) {
            const templatePath = path.join(__dirname, '../data', templateFile);
            if (fs.existsSync(templatePath)) {
                await this.processWordDocument(templatePath);
            } else {
                console.warn(`Template file not found: ${templatePath}`);
            }
        }
        
        console.log(`Processed ${templateFiles.length} HLD template files`);
        return this.documentChunks;
    }

    splitIntoChunks(text, chunkSize) {
        const chunks = [];
        const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
        
        let currentChunk = '';
        for (const sentence of sentences) {
            if (currentChunk.length + sentence.length > chunkSize && currentChunk.length > 0) {
                chunks.push(currentChunk.trim());
                currentChunk = sentence.trim();
            } else {
                currentChunk += (currentChunk ? '. ' : '') + sentence.trim();
            }
        }
        
        if (currentChunk.trim().length > 0) {
            chunks.push(currentChunk.trim());
        }
        
        return chunks;
    }

    findRelevantChunks(query, limit = 5) {
        const patterns = this.createQueryPatterns(query);
        const scored = [];

        // Search across all templates first
        for (const [fileName, tpl] of this.templateContent.entries()) {
            const text = tpl.textContent || '';
            let score = 0;
            let matchedSnippets = [];
            patterns.forEach((re) => {
                const m = text.match(re);
                if (m && m[0]) {
                    score += 1;
                    matchedSnippets.push(m[0]);
                }
            });
            if (score > 0) {
                // Create pseudo-chunk from matched snippets
                const content = matchedSnippets.join('\n').slice(0, 1000);
                scored.push({
                    id: `tpl_${fileName}_${score}`,
                    content,
                    metadata: { sourceFile: fileName, score }
                });
            }
        }

        // Fallback to chunk-level keyword scan
        if (scored.length === 0) {
            this.documentChunks.forEach((chunk) => {
                let score = 0;
                patterns.forEach((re) => { if (re.test(chunk.content)) score += 1; });
                if (score > 0) {
                    scored.push({ ...chunk, similarity: score / patterns.length });
                }
            });
        }

        return scored
            .sort((a, b) => (b.metadata?.score || b.similarity || 0) - (a.metadata?.score || a.similarity || 0))
            .slice(0, limit);
    }

    createQueryPatterns(query) {
        const q = (query || '').toLowerCase().trim();
        const words = q.split(/\s+/).filter(w => w.length > 2);
        const patterns = [];
        if (!q) return patterns;
        // Exact phrase
        patterns.push(new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'));
        // All words in order
        if (words.length > 1) {
            patterns.push(new RegExp(words.map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('.*'), 'i'));
        }
        // Individual strong words
        words.forEach(w => { if (w.length > 3) patterns.push(new RegExp(w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i')); });
        // Tech-specific hints
        if (q.includes('entra')) patterns.push(/entra\s*id|aad|azure\s*ad|p1|p2/i);
        if (q.includes('cloud') || q.includes('mca') || q.includes('mdca')) patterns.push(/defender\s*for\s*cloud\s*apps|casb|cloud\s*app\s*security/i);
        if (q.includes('identity')) patterns.push(/defender\s*for\s*identity|mdi/i);
        return patterns;
    }

    getTemplateForTechnology(technology) {
        // Map technologies to template files
        const technologyMapping = {
            'Entra ID P1': 'High Level Design Document- Entra ID P1 & P2 1.docx',
            'Entra ID P2': 'High Level Design Document- Entra ID P1 & P2 1.docx',
            'Microsoft Defender for Cloud Apps': 'KPIT_High Level Design Document- MDCA 1.docx',
            'Defender for Cloud Apps': 'KPIT_High Level Design Document- MDCA 1.docx'
        };
        const templateFile = technologyMapping[technology];
        if (templateFile && this.templateContent.has(templateFile)) {
            return this.templateContent.get(templateFile);
        }
        // Fallback: return any available template
        const availableTemplates = Array.from(this.templateContent.values());
        return availableTemplates.length > 0 ? availableTemplates[0] : null;
    }

    getCombinedTemplateContent(technologies) {
        const seen = new Set();
        const combined = { textContent: '', htmlContent: '', chunks: [] };
        (technologies || []).forEach((t) => {
            const tpl = this.getTemplateForTechnology(t);
            if (tpl && !seen.has(tpl)) {
                seen.add(tpl);
                combined.textContent += (combined.textContent ? '\n\n' : '') + (tpl.textContent || '');
                combined.htmlContent += (tpl.htmlContent || '');
                combined.chunks = combined.chunks.concat(tpl.chunks || []);
            }
        });
        // If nothing mapped, merge all
        if (!combined.textContent && this.templateContent.size > 0) {
            for (const tpl of this.templateContent.values()) {
                combined.textContent += (combined.textContent ? '\n\n' : '') + (tpl.textContent || '');
                combined.htmlContent += (tpl.htmlContent || '');
                combined.chunks = combined.chunks.concat(tpl.chunks || []);
            }
        }
        return combined;
    }

    getChunksByTechnology(technology) {
        const tpl = this.getTemplateForTechnology(technology);
        if (!tpl) return this.documentChunks.slice(0, 5);
        // Build pseudo-chunks from template paragraphs for better context
        const paragraphs = (tpl.textContent || '').split(/\n{2,}/).filter(p => p.trim().length > 0);
        const chunks = paragraphs.map((p, i) => ({ id: `tpl_${i}`, content: p.slice(0, 1000), metadata: { sourceFile: 'template', paragraphIndex: i } }));
        // Score with regex patterns
        const patterns = this.createQueryPatterns(technology);
        const scored = chunks.map(c => {
            let score = 0; patterns.forEach(re => { if (re.test(c.content)) score += 1; });
            return { ...c, score };
        }).filter(c => c.score > 0).sort((a,b)=>b.score-a.score);
        return (scored.length ? scored : chunks).slice(0, 10);
    }

    extractHLDSections(templateContent, technology) {
        if (!templateContent) return {};
        
        const text = templateContent.textContent;
        const sections = {};
        
        // Extract key sections from the template
        const sectionPatterns = {
            introduction: /introduction|overview|product overview/i,
            requirements: /requirements|project scope|project objective/i,
            design: /design|architecture|system design/i,
            implementation: /implementation|deployment|timeline/i,
            references: /references|bibliography/i
        };
        
        const lines = text.split('\n');
        let currentSection = null;
        let currentContent = [];
        
        for (const line of lines) {
            const trimmedLine = line.trim();
            if (trimmedLine.length === 0) continue;
            
            // Check if this line starts a new section
            for (const [sectionName, pattern] of Object.entries(sectionPatterns)) {
                if (pattern.test(trimmedLine)) {
                    // Save previous section
                    if (currentSection && currentContent.length > 0) {
                        sections[currentSection] = currentContent.join('\n');
                    }
                    // Start new section
                    currentSection = sectionName;
                    currentContent = [trimmedLine];
                    break;
                }
            }
            
            // Add content to current section
            if (currentSection) {
                currentContent.push(trimmedLine);
            }
        }
        
        // Save last section
        if (currentSection && currentContent.length > 0) {
            sections[currentSection] = currentContent.join('\n');
        }
        
        return sections;
    }
}

module.exports = { WordProcessor };