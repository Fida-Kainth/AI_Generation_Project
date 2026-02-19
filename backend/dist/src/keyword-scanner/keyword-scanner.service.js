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
var KeywordScannerService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.KeywordScannerService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const openai_service_1 = require("../integrations/openai/openai.service");
const facebook_service_1 = require("../integrations/social/facebook.service");
const instagram_service_1 = require("../integrations/social/instagram.service");
let KeywordScannerService = KeywordScannerService_1 = class KeywordScannerService {
    constructor(prisma, openAIService, facebookService, instagramService) {
        this.prisma = prisma;
        this.openAIService = openAIService;
        this.facebookService = facebookService;
        this.instagramService = instagramService;
        this.logger = new common_1.Logger(KeywordScannerService_1.name);
    }
    async scanKeyword(keyword, platforms, userId) {
        const results = [];
        this.logger.log(`Scanning keyword "${keyword}" on platforms: ${platforms.join(', ')}`);
        if (platforms.includes('facebook')) {
            const facebookResults = await this.scanFacebookAPI(keyword);
            results.push(...facebookResults);
            const dbFacebookResults = await this.scanFacebook(keyword, userId);
            results.push(...dbFacebookResults);
        }
        if (platforms.includes('instagram')) {
            const instagramResults = await this.scanInstagramAPI(keyword);
            results.push(...instagramResults);
            const dbInstagramResults = await this.scanInstagram(keyword, userId);
            results.push(...dbInstagramResults);
        }
        if (platforms.includes('x')) {
            const xResults = await this.scanX(keyword, userId);
            results.push(...xResults);
        }
        const uniqueResults = results.filter((result, index, self) => index === self.findIndex(r => r.content === result.content && r.timestamp === result.timestamp));
        uniqueResults.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
        this.logger.log(`Found ${uniqueResults.length} results for keyword "${keyword}"`);
        return uniqueResults;
    }
    async scanFacebookAPI(keyword) {
        try {
            const posts = await this.facebookService.searchPostsByKeyword(keyword, 50);
            return posts.map((post) => ({
                platform: 'facebook',
                content: post.message || '',
                author: 'Your Facebook Page',
                timestamp: post.createdTime?.toISOString() || new Date().toISOString(),
                engagement: {
                    likes: post.metrics?.likes || 0,
                    comments: post.metrics?.comments || 0,
                    shares: post.metrics?.shares || 0,
                },
                url: post.permalink,
            }));
        }
        catch (error) {
            this.logger.error(`Error scanning Facebook API: ${error}`);
            return [];
        }
    }
    async scanInstagramAPI(keyword) {
        try {
            const posts = await this.instagramService.searchPostsByKeyword(keyword, 50);
            return posts.map((post) => ({
                platform: 'instagram',
                content: post.caption || '',
                author: 'Your Instagram Account',
                timestamp: post.createdTime?.toISOString() || new Date().toISOString(),
                engagement: {
                    likes: post.metrics?.likes || 0,
                    comments: post.metrics?.comments || 0,
                    shares: post.metrics?.shares || 0,
                },
                url: post.permalink,
            }));
        }
        catch (error) {
            this.logger.error(`Error scanning Instagram API: ${error}`);
            return [];
        }
    }
    async scanFacebook(keyword, userId) {
        try {
            const posts = await this.prisma.socialPost.findMany({
                where: {
                    campaign: {
                        userId,
                    },
                    platform: 'FACEBOOK',
                    OR: [
                        { content: { contains: keyword, mode: 'insensitive' } },
                        { hashtags: { contains: keyword, mode: 'insensitive' } },
                    ],
                },
                include: {
                    campaign: true,
                },
                orderBy: {
                    createdAt: 'desc',
                },
                take: 50,
            });
            return posts.map((post) => ({
                platform: 'facebook',
                content: post.content || '',
                author: post.campaign?.name || 'Your Campaign',
                location: post.metadata?.location,
                timestamp: post.createdAt.toISOString(),
                engagement: {
                    likes: post.metrics?.likes || 0,
                    comments: post.metrics?.comments || 0,
                    shares: post.metrics?.shares || 0,
                },
                url: post.permalink || undefined,
            }));
        }
        catch (error) {
            console.error('Error scanning Facebook:', error);
            return [];
        }
    }
    async scanInstagram(keyword, userId) {
        try {
            const posts = await this.prisma.socialPost.findMany({
                where: {
                    campaign: {
                        userId,
                    },
                    platform: 'INSTAGRAM',
                    OR: [
                        { content: { contains: keyword, mode: 'insensitive' } },
                        { hashtags: { contains: keyword, mode: 'insensitive' } },
                    ],
                },
                include: {
                    campaign: true,
                },
                orderBy: {
                    createdAt: 'desc',
                },
                take: 50,
            });
            return posts.map((post) => ({
                platform: 'instagram',
                content: post.content || '',
                author: post.campaign?.name || 'Your Campaign',
                location: post.metadata?.location,
                timestamp: post.createdAt.toISOString(),
                engagement: {
                    likes: post.metrics?.likes || 0,
                    comments: post.metrics?.comments || 0,
                    shares: post.metrics?.shares || 0,
                },
                url: post.permalink || undefined,
            }));
        }
        catch (error) {
            console.error('Error scanning Instagram:', error);
            return [];
        }
    }
    async scanX(keyword, userId) {
        try {
            const posts = await this.prisma.socialPost.findMany({
                where: {
                    campaign: {
                        userId,
                    },
                    platform: 'TWITTER',
                    OR: [
                        { content: { contains: keyword, mode: 'insensitive' } },
                        { hashtags: { contains: keyword, mode: 'insensitive' } },
                    ],
                },
                include: {
                    campaign: true,
                },
                orderBy: {
                    createdAt: 'desc',
                },
                take: 50,
            });
            return posts.map((post) => ({
                platform: 'x',
                content: post.content || '',
                author: post.campaign?.name || 'Your Campaign',
                location: post.metadata?.location,
                timestamp: post.createdAt.toISOString(),
                engagement: {
                    likes: post.metrics?.likes || 0,
                    comments: post.metrics?.retweets || 0,
                    shares: post.metrics?.replies || 0,
                },
                url: post.permalink || undefined,
            }));
        }
        catch (error) {
            console.error('Error scanning X:', error);
            return [];
        }
    }
    async chatWithAI(message, context, userId) {
        try {
            const contextInfo = context.results
                ? `
Current keyword being analyzed: "${context.keyword}"
Total results found: ${context.results.length}
Platforms scanned: ${Object.entries(context.platforms)
                    .filter(([_, selected]) => selected)
                    .map(([platform]) => platform)
                    .join(', ')}

Sample results:
${context.results
                    .slice(0, 5)
                    .map((r, i) => `
${i + 1}. Platform: ${r.platform}
   Content: ${r.content.substring(0, 150)}...
   Engagement: ${r.engagement.likes} likes, ${r.engagement.comments} comments, ${r.engagement.shares} shares
`)
                    .join('\n')}
`
                : 'No scan results available yet.';
            const systemPrompt = `You are an AI assistant specialized in social media keyword analysis and digital marketing insights. 

${contextInfo}

Provide helpful, insightful responses about keyword trends, engagement patterns, and social media presence. Be specific and actionable. If asked about locations, analyze where the keyword appears most frequently across the platforms.`;
            const response = await this.openAIService.generateText(message, {
                systemPrompt,
                temperature: 0.7,
                maxTokens: 500,
                model: 'gpt-4',
            });
            return response.content;
        }
        catch (error) {
            console.error('Error with AI chat:', error);
            return 'I apologize, but I encountered an error processing your request. Please try again or rephrase your question.';
        }
    }
};
exports.KeywordScannerService = KeywordScannerService;
exports.KeywordScannerService = KeywordScannerService = KeywordScannerService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        openai_service_1.OpenAIService,
        facebook_service_1.FacebookService,
        instagram_service_1.InstagramService])
], KeywordScannerService);
//# sourceMappingURL=keyword-scanner.service.js.map