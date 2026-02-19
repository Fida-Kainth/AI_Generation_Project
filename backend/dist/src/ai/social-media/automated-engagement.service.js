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
var AutomatedEngagementService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AutomatedEngagementService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const prisma_service_1 = require("../../prisma/prisma.service");
const schedule_1 = require("@nestjs/schedule");
const openai_1 = require("openai");
const facebook_service_1 = require("../../integrations/social/facebook.service");
const instagram_service_1 = require("../../integrations/social/instagram.service");
const twitter_service_1 = require("../../integrations/social/twitter.service");
const linkedin_service_1 = require("../../integrations/social/linkedin.service");
let AutomatedEngagementService = AutomatedEngagementService_1 = class AutomatedEngagementService {
    constructor(prisma, config, facebookService, instagramService, twitterService, linkedinService) {
        this.prisma = prisma;
        this.config = config;
        this.facebookService = facebookService;
        this.instagramService = instagramService;
        this.twitterService = twitterService;
        this.linkedinService = linkedinService;
        this.logger = new common_1.Logger(AutomatedEngagementService_1.name);
        this.engagementQueue = new Map();
        const apiKey = this.config.get('OPENAI_API_KEY');
        if (apiKey) {
            this.openai = new openai_1.OpenAI({ apiKey });
        }
        else {
            this.openai = null;
        }
    }
    async startAutomatedEngagement(campaignId, config) {
        try {
            const campaign = await this.prisma.keywordCampaign.findUnique({
                where: { id: campaignId },
            });
            if (!campaign) {
                throw new Error('Campaign not found');
            }
            await this.prisma.keywordCampaign.update({
                where: { id: campaignId },
                data: {
                    engagementConfig: config,
                    autoEngagementEnabled: true,
                },
            });
            this.engagePendingMatches(campaignId).catch((error) => {
                this.logger.error(`Failed to engage pending matches: ${error.message}`);
            });
            return {
                started: true,
                message: 'Automated engagement started successfully',
            };
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            this.logger.error(`Failed to start automated engagement: ${msg}`);
            throw error;
        }
    }
    async stopAutomatedEngagement(campaignId) {
        await this.prisma.keywordCampaign.update({
            where: { id: campaignId },
            data: { autoEngagementEnabled: false },
        });
        this.engagementQueue.delete(campaignId);
    }
    async engageWithPendingMatches() {
        try {
            this.logger.log('Starting automated engagement with pending matches');
            const campaigns = await this.prisma.keywordCampaign.findMany({
                where: {
                    isActive: true,
                    autoEngagementEnabled: true,
                },
            });
            for (const campaign of campaigns) {
                await this.engagePendingMatches(campaign.id).catch((error) => {
                    this.logger.error(`Failed to engage matches for campaign ${campaign.id}: ${error.message}`);
                });
            }
            this.logger.log('Completed automated engagement cycle');
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            this.logger.error(`Failed to engage with pending matches: ${msg}`);
        }
    }
    async engagePendingMatches(campaignId) {
        try {
            const campaign = await this.prisma.keywordCampaign.findUnique({
                where: { id: campaignId },
            });
            if (!campaign || !campaign.autoEngagementEnabled) {
                return [];
            }
            const pendingMatches = await this.prisma.keywordMatch.findMany({
                where: {
                    campaignId,
                    engagementStatus: 'PENDING',
                },
                orderBy: { timestamp: 'desc' },
                take: 20,
            });
            if (pendingMatches.length === 0) {
                return [];
            }
            this.logger.log(`Engaging with ${pendingMatches.length} pending matches for campaign ${campaignId}`);
            const config = campaign.engagementConfig || this.getDefaultEngagementConfig();
            const results = [];
            for (const match of pendingMatches) {
                const result = await this.engageWithMatch(match, campaign, config).catch((error) => {
                    this.logger.error(`Failed to engage with match ${match.id}: ${error.message}`);
                    return {
                        matchId: match.id,
                        platform: match.platform,
                        status: 'FAILED',
                        error: error.message,
                        timestamp: new Date(),
                    };
                });
                results.push(result);
                await this.delay(2000);
            }
            return results;
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            this.logger.error(`Failed to engage pending matches: ${msg}`);
            throw error;
        }
    }
    async engageWithMatch(match, campaign, config) {
        try {
            this.logger.log(`Engaging with match ${match.id} on ${match.platform}`);
            const sentiment = await this.analyzeSentiment(match.content);
            if (sentiment < -0.7) {
                await this.prisma.keywordMatch.update({
                    where: { id: match.id },
                    data: {
                        engagementStatus: 'SKIPPED',
                        engagementNote: 'Skipped due to negative sentiment',
                    },
                });
                return {
                    matchId: match.id,
                    platform: match.platform,
                    status: 'SKIPPED',
                    timestamp: new Date(),
                };
            }
            const response = await this.generateResponse(match.content, campaign.businessName, campaign.businessDescription, match.matchedKeywords, config);
            const responseId = await this.postResponse(match.platform, match.postId, match.commentId, response, campaign.userId);
            await this.prisma.keywordMatch.update({
                where: { id: match.id },
                data: {
                    engagementStatus: 'ENGAGED',
                    engagementResponse: response,
                    engagementResponseId: responseId,
                    engagedAt: new Date(),
                },
            });
            await this.prisma.engagementLog.create({
                data: {
                    campaignId: campaign.id,
                    matchId: match.id,
                    platform: match.platform,
                    response,
                    responseId,
                    status: 'SUCCESS',
                },
            });
            return {
                matchId: match.id,
                platform: match.platform,
                status: 'SUCCESS',
                response,
                responseId,
                timestamp: new Date(),
            };
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            this.logger.error(`Failed to engage with match ${match.id}: ${msg}`);
            await this.prisma.keywordMatch.update({
                where: { id: match.id },
                data: {
                    engagementStatus: 'FAILED',
                    engagementNote: msg,
                },
            });
            return {
                matchId: match.id,
                platform: match.platform,
                status: 'FAILED',
                error: msg,
                timestamp: new Date(),
            };
        }
    }
    async generateResponse(content, businessName, businessDescription, keywords, config) {
        try {
            if (!this.openai) {
                throw new Error('OpenAI not configured');
            }
            const systemPrompt = this.buildSystemPrompt(businessName, businessDescription, config);
            const userPrompt = this.buildUserPrompt(content, keywords, config);
            const completion = await this.openai.chat.completions.create({
                model: 'gpt-4o-mini',
                messages: [
                    { role: 'system', content: systemPrompt },
                    { role: 'user', content: userPrompt },
                ],
                max_tokens: config.maxResponseLength || 200,
                temperature: 0.7,
            });
            const response = completion.choices[0]?.message?.content || '';
            if (!response) {
                throw new Error('Failed to generate response');
            }
            return response.trim();
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            this.logger.error(`Failed to generate response: ${msg}`);
            throw error;
        }
    }
    buildSystemPrompt(businessName, businessDescription, config) {
        let prompt = `You are a ${config.personality} social media engagement bot representing "${businessName}". 

Business Description: ${businessDescription}

Your role is to engage with people who are discussing topics related to our business. Your goal is to be helpful, build relationships, and subtly promote our services when appropriate.

Guidelines:
- Be ${config.personality} and authentic in your responses
- Use a ${config.responseStyle} approach
- Keep responses concise and engaging
- Don't be overly salesy - focus on providing value first
- Acknowledge what the person said and offer relevant help or information
`;
        if (config.includeCallToAction) {
            prompt += `- Include a subtle call-to-action when appropriate (e.g., "Feel free to check out our page" or "DM us if you'd like to learn more")\n`;
        }
        if (config.customInstructions) {
            prompt += `\nAdditional Instructions:\n${config.customInstructions}\n`;
        }
        return prompt;
    }
    buildUserPrompt(content, keywords, config) {
        return `Someone posted the following content that mentions keywords related to our business: ${keywords.join(', ')}

Content: "${content}"

Generate an engaging ${config.responseStyle} response that:
1. Acknowledges what they said
2. Offers helpful information or assistance
3. Positions our business as a potential solution (subtly)
4. Encourages further conversation

Keep it natural and human-like, not robotic. Maximum ${config.maxResponseLength || 200} characters.`;
    }
    async analyzeSentiment(content) {
        try {
            if (!this.openai) {
                return 0;
            }
            const completion = await this.openai.chat.completions.create({
                model: 'gpt-4o-mini',
                messages: [
                    {
                        role: 'system',
                        content: 'Analyze the sentiment of the given text and respond with only a number between -1 (very negative) and 1 (very positive). 0 is neutral.',
                    },
                    { role: 'user', content },
                ],
                max_tokens: 10,
                temperature: 0.3,
            });
            const sentimentStr = completion.choices[0]?.message?.content || '0';
            const sentiment = parseFloat(sentimentStr);
            return isNaN(sentiment) ? 0 : sentiment;
        }
        catch (error) {
            this.logger.error(`Failed to analyze sentiment: ${error}`);
            return 0;
        }
    }
    async postResponse(platform, postId, commentId, response, userId) {
        try {
            const socialAccount = await this.prisma.socialAccount.findFirst({
                where: {
                    userId,
                    platform,
                    isActive: true,
                },
            });
            if (!socialAccount) {
                throw new Error(`No active ${platform} account found`);
            }
            let responseId;
            switch (platform) {
                case 'FACEBOOK':
                    responseId = await this.postFacebookComment(socialAccount.accessToken, postId, commentId, response);
                    break;
                case 'INSTAGRAM':
                    responseId = await this.postInstagramComment(socialAccount.accessToken, postId, commentId, response);
                    break;
                case 'TWITTER':
                    responseId = await this.postTwitterReply(socialAccount.accessToken, postId, response);
                    break;
                case 'LINKEDIN':
                    responseId = await this.postLinkedInComment(socialAccount.accessToken, postId, response);
                    break;
                default:
                    throw new Error(`Posting to ${platform} not supported yet`);
            }
            return responseId;
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            this.logger.error(`Failed to post response to ${platform}: ${msg}`);
            throw error;
        }
    }
    async postFacebookComment(accessToken, postId, commentId, message) {
        const targetId = commentId || postId;
        const result = await this.facebookService.postComment(accessToken, targetId, message);
        return result.id;
    }
    async postInstagramComment(accessToken, mediaId, commentId, text) {
        if (commentId) {
            const result = await this.instagramService.replyToComment(accessToken, commentId, text);
            return result.id;
        }
        else {
            const result = await this.instagramService.postComment(accessToken, mediaId, text);
            return result.id;
        }
    }
    async postTwitterReply(accessToken, tweetId, text) {
        const result = await this.twitterService.replyToTweet(accessToken, tweetId, text);
        return result.id;
    }
    async postLinkedInComment(accessToken, postId, text) {
        const result = await this.linkedinService.postComment(accessToken, postId, text);
        return result.id;
    }
    async getEngagementAnalytics(campaignId) {
        try {
            const matches = await this.prisma.keywordMatch.findMany({
                where: { campaignId },
            });
            const engagementLogs = await this.prisma.engagementLog.findMany({
                where: { campaignId },
            });
            const totalEngagements = matches.length;
            const successfulEngagements = matches.filter((m) => m.engagementStatus === 'ENGAGED').length;
            const failedEngagements = matches.filter((m) => m.engagementStatus === 'FAILED').length;
            const skippedEngagements = matches.filter((m) => m.engagementStatus === 'SKIPPED').length;
            const engagedMatches = matches.filter((m) => m.engagedAt);
            const responseTimes = engagedMatches.map((m) => m.engagedAt.getTime() - m.timestamp.getTime());
            const averageResponseTime = responseTimes.length > 0
                ? responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length
                : 0;
            const platformCounts = new Map();
            matches.forEach((match) => {
                if (match.engagementStatus === 'ENGAGED') {
                    platformCounts.set(match.platform, (platformCounts.get(match.platform) || 0) + 1);
                }
            });
            const engagementsByPlatform = Array.from(platformCounts.entries()).map(([platform, count]) => ({ platform, count }));
            const engagedWithSentiment = matches.filter((m) => m.engagementStatus === 'ENGAGED' && m.sentimentScore !== null);
            const sentimentImpact = engagedWithSentiment.length > 0
                ? engagedWithSentiment.reduce((sum, m) => sum + (m.sentimentScore || 0), 0) /
                    engagedWithSentiment.length
                : 0;
            return {
                totalEngagements,
                successfulEngagements,
                failedEngagements,
                skippedEngagements,
                averageResponseTime: Math.round(averageResponseTime / 1000 / 60),
                engagementsByPlatform,
                sentimentImpact,
            };
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            this.logger.error(`Failed to get engagement analytics: ${msg}`);
            throw error;
        }
    }
    getDefaultEngagementConfig() {
        return {
            personality: 'professional',
            responseStyle: 'conversational',
            maxResponseLength: 200,
            includeCallToAction: true,
        };
    }
    delay(ms) {
        return new Promise((resolve) => setTimeout(resolve, ms));
    }
};
exports.AutomatedEngagementService = AutomatedEngagementService;
__decorate([
    (0, schedule_1.Cron)(schedule_1.CronExpression.EVERY_5_MINUTES),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AutomatedEngagementService.prototype, "engageWithPendingMatches", null);
exports.AutomatedEngagementService = AutomatedEngagementService = AutomatedEngagementService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        config_1.ConfigService,
        facebook_service_1.FacebookService,
        instagram_service_1.InstagramService,
        twitter_service_1.TwitterService,
        linkedin_service_1.LinkedInService])
], AutomatedEngagementService);
//# sourceMappingURL=automated-engagement.service.js.map