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
var KeywordMonitoringService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.KeywordMonitoringService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const prisma_service_1 = require("../../prisma/prisma.service");
const schedule_1 = require("@nestjs/schedule");
const facebook_service_1 = require("../../integrations/social/facebook.service");
const instagram_service_1 = require("../../integrations/social/instagram.service");
const twitter_service_1 = require("../../integrations/social/twitter.service");
const linkedin_service_1 = require("../../integrations/social/linkedin.service");
let KeywordMonitoringService = KeywordMonitoringService_1 = class KeywordMonitoringService {
    constructor(prisma, config, facebookService, instagramService, twitterService, linkedinService) {
        this.prisma = prisma;
        this.config = config;
        this.facebookService = facebookService;
        this.instagramService = instagramService;
        this.twitterService = twitterService;
        this.linkedinService = linkedinService;
        this.logger = new common_1.Logger(KeywordMonitoringService_1.name);
        this.activeCampaigns = new Map();
    }
    async createCampaign(userId, businessName, businessDescription, keywords, platforms = ['FACEBOOK', 'INSTAGRAM', 'TWITTER', 'LINKEDIN', 'REDDIT']) {
        try {
            this.logger.log(`Creating keyword campaign for user: ${userId}, business: ${businessName}`);
            const campaign = await this.prisma.keywordCampaign.create({
                data: {
                    userId,
                    businessName,
                    businessDescription,
                    keywords,
                    platforms,
                    isActive: true,
                },
            });
            this.activeCampaigns.set(campaign.id, campaign);
            this.scanCampaignKeywords(campaign.id).catch((error) => {
                this.logger.error(`Failed to scan campaign ${campaign.id}: ${error.message}`);
            });
            return campaign;
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            this.logger.error(`Failed to create campaign: ${msg}`);
            throw error;
        }
    }
    async getUserCampaigns(userId) {
        const campaigns = await this.prisma.keywordCampaign.findMany({
            where: { userId },
            orderBy: { createdAt: 'desc' },
        });
        return campaigns;
    }
    async getCampaignStatistics(campaignId) {
        try {
            const campaign = await this.prisma.keywordCampaign.findUnique({
                where: { id: campaignId },
            });
            if (!campaign) {
                throw new Error('Campaign not found');
            }
            const now = new Date();
            const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);
            const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
            const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
            const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
            const allMatches = await this.prisma.keywordMatch.findMany({
                where: { campaignId },
                orderBy: { timestamp: 'desc' },
            });
            const totalMatches = allMatches.length;
            const platformStats = [];
            const platforms = campaign.platforms;
            for (const platform of platforms) {
                const platformMatches = allMatches.filter((m) => m.platform === platform);
                const stats = {
                    platform,
                    totalMatches: platformMatches.length,
                    last1Hour: platformMatches.filter((m) => m.timestamp >= oneHourAgo).length,
                    last24Hours: platformMatches.filter((m) => m.timestamp >= oneDayAgo).length,
                    last7Days: platformMatches.filter((m) => m.timestamp >= sevenDaysAgo).length,
                    last30Days: platformMatches.filter((m) => m.timestamp >= thirtyDaysAgo).length,
                    engagedCount: platformMatches.filter((m) => m.engagementStatus === 'ENGAGED').length,
                    pendingCount: platformMatches.filter((m) => m.engagementStatus === 'PENDING').length,
                    topKeywords: this.calculateTopKeywords(platformMatches),
                };
                platformStats.push(stats);
            }
            const recentMatches = allMatches.slice(0, 50);
            const engagedCount = allMatches.filter((m) => m.engagementStatus === 'ENGAGED').length;
            const engagementRate = totalMatches > 0 ? (engagedCount / totalMatches) * 100 : 0;
            const matchesWithSentiment = allMatches.filter((m) => m.sentimentScore !== null);
            const averageSentiment = matchesWithSentiment.length > 0
                ? matchesWithSentiment.reduce((sum, m) => sum + (m.sentimentScore || 0), 0) /
                    matchesWithSentiment.length
                : 0;
            return {
                campaignId,
                totalMatches,
                platformStats,
                recentMatches,
                engagementRate,
                averageSentiment,
                lastScannedAt: campaign.lastScannedAt || campaign.createdAt,
            };
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            this.logger.error(`Failed to get campaign statistics: ${msg}`);
            throw error;
        }
    }
    async scanAllCampaigns() {
        try {
            this.logger.log('Starting periodic scan of all active campaigns');
            const campaigns = await this.prisma.keywordCampaign.findMany({
                where: { isActive: true },
            });
            for (const campaign of campaigns) {
                await this.scanCampaignKeywords(campaign.id).catch((error) => {
                    this.logger.error(`Failed to scan campaign ${campaign.id}: ${error.message}`);
                });
            }
            this.logger.log(`Completed scanning ${campaigns.length} campaigns`);
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            this.logger.error(`Failed to scan campaigns: ${msg}`);
        }
    }
    async scanCampaignKeywords(campaignId) {
        try {
            const campaign = await this.prisma.keywordCampaign.findUnique({
                where: { id: campaignId },
            });
            if (!campaign || !campaign.isActive) {
                return [];
            }
            this.logger.log(`Scanning campaign ${campaignId} with keywords: ${campaign.keywords}`);
            const allMatches = [];
            const platforms = campaign.platforms;
            const scanPromises = platforms.map((platform) => this.scanPlatform(campaignId, platform, campaign.keywords, campaign.userId)
                .catch((error) => {
                this.logger.error(`Error scanning ${platform} for campaign ${campaignId}: ${error.message}`);
                return [];
            }));
            const platformMatches = await Promise.all(scanPromises);
            platformMatches.forEach((matches) => allMatches.push(...matches));
            await this.prisma.keywordCampaign.update({
                where: { id: campaignId },
                data: { lastScannedAt: new Date() },
            });
            this.logger.log(`Found ${allMatches.length} new matches for campaign ${campaignId}`);
            return allMatches;
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            this.logger.error(`Failed to scan campaign keywords: ${msg}`);
            throw error;
        }
    }
    async scanPlatform(campaignId, platform, keywords, userId) {
        try {
            this.logger.log(`Scanning ${platform} for keywords: ${keywords.join(', ')}`);
            const socialAccount = await this.prisma.socialAccount.findFirst({
                where: {
                    userId,
                    platform,
                    isActive: true,
                },
            });
            if (!socialAccount) {
                this.logger.warn(`No active ${platform} account found for user ${userId}`);
                return [];
            }
            const matches = [];
            for (const keyword of keywords) {
                let platformMatches = [];
                switch (platform) {
                    case 'FACEBOOK':
                        platformMatches = await this.scanFacebook(socialAccount.accessToken, keyword);
                        break;
                    case 'INSTAGRAM':
                        platformMatches = await this.scanInstagram(socialAccount.accessToken, keyword, socialAccount.accountId);
                        break;
                    case 'TWITTER':
                        platformMatches = await this.scanTwitter(socialAccount.accessToken, keyword);
                        break;
                    case 'LINKEDIN':
                        platformMatches = await this.scanLinkedIn(socialAccount.accessToken, keyword);
                        break;
                    case 'REDDIT':
                        platformMatches = await this.scanReddit(keyword);
                        break;
                    default:
                        this.logger.warn(`Unsupported platform: ${platform}`);
                }
                for (const match of platformMatches) {
                    const existing = await this.prisma.keywordMatch.findFirst({
                        where: {
                            campaignId,
                            platform,
                            postId: match.postId,
                            commentId: match.commentId || null,
                        },
                    });
                    if (!existing) {
                        const savedMatch = await this.prisma.keywordMatch.create({
                            data: {
                                campaignId,
                                platform,
                                postId: match.postId,
                                commentId: match.commentId,
                                content: match.content,
                                author: match.author,
                                authorId: match.authorId,
                                authorProfileUrl: match.authorProfileUrl,
                                postUrl: match.postUrl,
                                matchedKeywords: [keyword],
                                timestamp: match.timestamp || new Date(),
                                engagementStatus: 'PENDING',
                                sentimentScore: match.sentimentScore,
                            },
                        });
                        matches.push(savedMatch);
                    }
                }
            }
            return matches;
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            this.logger.error(`Failed to scan ${platform}: ${msg}`);
            throw error;
        }
    }
    async scanFacebook(accessToken, keyword) {
        try {
            const results = await this.facebookService.searchPosts(accessToken, keyword, {
                maxResults: 50,
            });
            return results.map((post) => ({
                postId: post.id,
                content: post.message || post.story || '',
                author: post.from?.name || 'Unknown',
                authorId: post.from?.id || '',
                authorProfileUrl: `https://facebook.com/${post.from?.id}`,
                postUrl: post.permalink_url || `https://facebook.com/${post.id}`,
                timestamp: new Date(post.created_time),
            }));
        }
        catch (error) {
            this.logger.error(`Facebook scan error: ${error}`);
            return [];
        }
    }
    async scanInstagram(accessToken, keyword, accountId) {
        try {
            const results = await this.instagramService.searchPosts(accessToken, keyword, {
                maxResults: 50,
                instagramBusinessAccountId: accountId,
            });
            return results.map((post) => ({
                postId: post.id,
                content: post.caption || '',
                author: post.username || 'Unknown',
                authorId: post.user_id || '',
                authorProfileUrl: `https://instagram.com/${post.username}`,
                postUrl: post.permalink || `https://instagram.com/p/${post.id}`,
                timestamp: new Date(post.timestamp),
            }));
        }
        catch (error) {
            this.logger.error(`Instagram scan error: ${error}`);
            return [];
        }
    }
    async scanTwitter(accessToken, keyword) {
        try {
            const results = await this.twitterService.searchTweets(accessToken, keyword, { maxResults: 50 });
            return results.map((tweet) => ({
                postId: tweet.id,
                content: tweet.text || '',
                author: tweet.author?.username || 'Unknown',
                authorId: tweet.author?.id || '',
                authorProfileUrl: `https://twitter.com/${tweet.author?.username}`,
                postUrl: `https://twitter.com/${tweet.author?.username}/status/${tweet.id}`,
                timestamp: new Date(tweet.created_at),
            }));
        }
        catch (error) {
            this.logger.error(`Twitter scan error: ${error}`);
            return [];
        }
    }
    async scanLinkedIn(accessToken, keyword) {
        try {
            const results = await this.linkedinService.searchPosts(accessToken, keyword, { maxResults: 50 });
            return results.map((post) => ({
                postId: post.id,
                content: post.commentary || post.text || '',
                author: post.author?.name || 'Unknown',
                authorId: post.author?.id || '',
                authorProfileUrl: post.author?.profileUrl || '',
                postUrl: post.shareUrl || '',
                timestamp: new Date(post.createdAt),
            }));
        }
        catch (error) {
            this.logger.error(`LinkedIn scan error: ${error}`);
            return [];
        }
    }
    async scanReddit(keyword) {
        try {
            const response = await fetch(`https://www.reddit.com/search.json?q=${encodeURIComponent(keyword)}&sort=new&limit=50`, {
                headers: {
                    'User-Agent': 'AI Marketing Agency Bot 1.0',
                },
            });
            if (!response.ok) {
                throw new Error(`Reddit API error: ${response.statusText}`);
            }
            const data = await response.json();
            const posts = data.data?.children || [];
            return posts.map((item) => {
                const post = item.data;
                return {
                    postId: post.id,
                    content: post.title + ' ' + (post.selftext || ''),
                    author: post.author || 'Unknown',
                    authorId: post.author || '',
                    authorProfileUrl: `https://reddit.com/user/${post.author}`,
                    postUrl: `https://reddit.com${post.permalink}`,
                    timestamp: new Date(post.created_utc * 1000),
                };
            });
        }
        catch (error) {
            this.logger.error(`Reddit scan error: ${error}`);
            return [];
        }
    }
    calculateTopKeywords(matches) {
        const keywordCounts = new Map();
        matches.forEach((match) => {
            const keywords = match.matchedKeywords;
            keywords.forEach((keyword) => {
                keywordCounts.set(keyword, (keywordCounts.get(keyword) || 0) + 1);
            });
        });
        return Array.from(keywordCounts.entries())
            .map(([keyword, count]) => ({ keyword, count }))
            .sort((a, b) => b.count - a.count)
            .slice(0, 10);
    }
    async updateCampaignStatus(campaignId, isActive) {
        await this.prisma.keywordCampaign.update({
            where: { id: campaignId },
            data: { isActive },
        });
        if (!isActive) {
            this.activeCampaigns.delete(campaignId);
        }
    }
    async deleteCampaign(campaignId) {
        await this.prisma.keywordMatch.deleteMany({
            where: { campaignId },
        });
        await this.prisma.keywordCampaign.delete({
            where: { id: campaignId },
        });
        this.activeCampaigns.delete(campaignId);
    }
};
exports.KeywordMonitoringService = KeywordMonitoringService;
__decorate([
    (0, schedule_1.Cron)(schedule_1.CronExpression.EVERY_10_MINUTES),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], KeywordMonitoringService.prototype, "scanAllCampaigns", null);
exports.KeywordMonitoringService = KeywordMonitoringService = KeywordMonitoringService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        config_1.ConfigService,
        facebook_service_1.FacebookService,
        instagram_service_1.InstagramService,
        twitter_service_1.TwitterService,
        linkedin_service_1.LinkedInService])
], KeywordMonitoringService);
//# sourceMappingURL=keyword-monitoring.service.js.map