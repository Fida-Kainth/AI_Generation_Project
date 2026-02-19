"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var SEOService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.SEOService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const prisma_service_1 = require("../../prisma/prisma.service");
let SEOService = SEOService_1 = class SEOService {
    constructor(configService, prisma) {
        this.configService = configService;
        this.prisma = prisma;
        this.logger = new common_1.Logger(SEOService_1.name);
    }
    async generateSEOContent(keywords, contentType, options = {}) {
        try {
            this.logger.log(`Generating SEO content for keywords: ${keywords.join(', ')}`);
            const content = this.generateMockSEOContent(keywords, contentType);
            const seoAnalysis = await this.analyzeContent(content.content, keywords);
            return {
                content: content.content,
                title: content.title,
                seoScore: seoAnalysis.score,
                seoAnalysis,
                tokensUsed: 200,
                cost: 0.002,
                metadata: {
                    keywords,
                    contentType,
                    generatedAt: new Date(),
                },
            };
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            this.logger.error(`Failed to generate SEO content: ${msg}`);
            throw error;
        }
    }
    async analyzeContent(content, keywords) {
        try {
            const score = this.calculateSEOScore(content, keywords);
            const suggestions = this.generateSEOSuggestions(content, keywords);
            const keywordDensity = this.calculateKeywordDensity(content, keywords);
            const readabilityScore = this.calculateReadabilityScore(content);
            return {
                score,
                suggestions,
                keywordDensity,
                readabilityScore,
                metaTags: {
                    title: this.generateMetaTitle(content),
                    description: this.generateMetaDescription(content),
                    keywords,
                },
            };
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            this.logger.error(`Failed to analyze content: ${msg}`);
            throw error;
        }
    }
    async researchKeywords(topic) {
        try {
            this.logger.log(`Researching keywords for topic: ${topic}`);
            return this.generateMockKeywords(topic);
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            this.logger.error(`Failed to research keywords: ${msg}`);
            throw error;
        }
    }
    async trackRankings(keywords, url) {
        try {
            this.logger.log(`Tracking rankings for ${keywords.length} keywords`);
            return {
                url,
                keywords: keywords.map(keyword => ({
                    keyword,
                    position: Math.floor(Math.random() * 100) + 1,
                    lastUpdated: new Date(),
                })),
            };
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            this.logger.error(`Failed to track rankings: ${msg}`);
            throw error;
        }
    }
    async generateMetaTags(content, keywords) {
        try {
            const title = this.generateMetaTitle(content);
            const description = this.generateMetaDescription(content);
            return {
                title: title.length > 60 ? title.substring(0, 57) + '...' : title,
                description: description.length > 160 ? description.substring(0, 157) + '...' : description,
                keywords: keywords.join(', '),
                ogTitle: title,
                ogDescription: description,
                twitterTitle: title,
                twitterDescription: description,
            };
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            this.logger.error(`Failed to generate meta tags: ${msg}`);
            throw error;
        }
    }
    calculateSEOScore(content, keywords) {
        let score = 0;
        const wordCount = content.split(' ').length;
        keywords.forEach(keyword => {
            if (content.toLowerCase().includes(keyword.toLowerCase())) {
                score += 20;
            }
        });
        if (wordCount >= 300)
            score += 15;
        if (wordCount >= 500)
            score += 10;
        if (content.includes('#'))
            score += 10;
        if (content.includes('-') || content.includes('*'))
            score += 10;
        return Math.min(score, 100);
    }
    generateSEOSuggestions(content, keywords) {
        const suggestions = [];
        if (content.split(' ').length < 300) {
            suggestions.push('Increase content length to at least 300 words');
        }
        if (!content.includes('#')) {
            suggestions.push('Add headings to improve content structure');
        }
        keywords.forEach(keyword => {
            if (!content.toLowerCase().includes(keyword.toLowerCase())) {
                suggestions.push(`Include the keyword "${keyword}" in your content`);
            }
        });
        if (!content.includes('https://')) {
            suggestions.push('Add internal and external links to improve SEO');
        }
        return suggestions;
    }
    calculateKeywordDensity(content, keywords) {
        const density = {};
        const totalWords = content.split(' ').length;
        keywords.forEach(keyword => {
            const matches = (content.toLowerCase().match(new RegExp(keyword.toLowerCase(), 'g')) || []).length;
            density[keyword] = (matches / totalWords) * 100;
        });
        return density;
    }
    calculateReadabilityScore(content) {
        const sentences = content.split(/[.!?]+/).length;
        const words = content.split(' ').length;
        const syllables = content.split('').filter(c => 'aeiouAEIOU'.includes(c)).length;
        if (sentences === 0 || words === 0)
            return 0;
        const avgWordsPerSentence = words / sentences;
        const avgSyllablesPerWord = syllables / words;
        return Math.max(0, Math.min(100, 206.835 - (1.015 * avgWordsPerSentence) - (84.6 * avgSyllablesPerWord)));
    }
    generateMetaTitle(content) {
        const words = content.split(' ');
        const title = words.slice(0, 8).join(' ');
        return title.charAt(0).toUpperCase() + title.slice(1);
    }
    generateMetaDescription(content) {
        const words = content.split(' ');
        return words.slice(0, 25).join(' ') + '...';
    }
    generateMockSEOContent(keywords, contentType) {
        const keywordPhrase = keywords.join(' ');
        const title = `Complete Guide to ${keywordPhrase} - 2024 Edition`;
        const content = `# ${title}

## Introduction to ${keywordPhrase}

${keywordPhrase} is an essential topic that every professional should understand. In this comprehensive guide, we'll explore everything you need to know about ${keywords[0]} and related concepts.

## Key Benefits of ${keywords[0]}

1. **Improved Performance**: ${keywords[0]} can significantly enhance your results
2. **Better Efficiency**: Implementing ${keywords[0]} strategies leads to better outcomes
3. **Cost-Effective Solutions**: ${keywords[0]} provides excellent value for investment

## Best Practices for ${keywordPhrase}

When working with ${keywordPhrase}, it's important to follow industry best practices:

- Start with a clear strategy
- Measure your progress regularly
- Optimize based on data
- Stay updated with latest trends

## Conclusion

${keywordPhrase} is a powerful approach that can transform your business. By following the strategies outlined in this guide, you'll be well-equipped to succeed with ${keywords[0]}.

For more information about ${keywordPhrase}, contact our team of experts.`;
        return { content, title };
    }
    generateMockKeywords(topic) {
        const keywords = [
            { keyword: topic, volume: 10000, difficulty: 75, cpc: 2.5, competition: 'High' },
            { keyword: `${topic} guide`, volume: 5000, difficulty: 60, cpc: 1.8, competition: 'Medium' },
            { keyword: `how to ${topic}`, volume: 3000, difficulty: 45, cpc: 1.2, competition: 'Medium' },
            { keyword: `${topic} tips`, volume: 2000, difficulty: 40, cpc: 0.8, competition: 'Low' },
            { keyword: `${topic} best practices`, volume: 1500, difficulty: 55, cpc: 1.5, competition: 'Medium' },
        ];
        return keywords.map(kw => ({
            ...kw,
            trends: Array.from({ length: 12 }, () => Math.floor(Math.random() * 1000) + 500),
        }));
    }
};
exports.SEOService = SEOService;
exports.SEOService = SEOService = SEOService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService,
        prisma_service_1.PrismaService])
], SEOService);
//# sourceMappingURL=seo.service.js.map