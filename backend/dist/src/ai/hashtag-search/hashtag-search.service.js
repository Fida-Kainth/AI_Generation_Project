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
var HashtagSearchService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.HashtagSearchService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
const twitter_service_1 = require("../../integrations/social/twitter.service");
const instagram_service_1 = require("../../integrations/social/instagram.service");
const facebook_service_1 = require("../../integrations/social/facebook.service");
const linkedin_service_1 = require("../../integrations/social/linkedin.service");
const tiktok_service_1 = require("../../integrations/social/tiktok.service");
const client_1 = require("@prisma/client");
let HashtagSearchService = HashtagSearchService_1 = class HashtagSearchService {
    constructor(prisma, twitterService, instagramService, facebookService, linkedinService, tiktokService) {
        this.prisma = prisma;
        this.twitterService = twitterService;
        this.instagramService = instagramService;
        this.facebookService = facebookService;
        this.linkedinService = linkedinService;
        this.tiktokService = tiktokService;
        this.logger = new common_1.Logger(HashtagSearchService_1.name);
    }
    async searchHashtags(userId, keyword, options = {}) {
        const maxResults = options.maxResultsPerPlatform || 20;
        const platformsToSearch = options.platforms || [
            client_1.SocialPlatform.TWITTER,
            client_1.SocialPlatform.INSTAGRAM,
            client_1.SocialPlatform.FACEBOOK,
            client_1.SocialPlatform.LINKEDIN,
            client_1.SocialPlatform.TIKTOK,
        ];
        const search = await this.prisma.hashtagSearch.create({
            data: {
                userId,
                keyword,
                status: 'IN_PROGRESS',
            },
        });
        try {
            this.logger.log(`Starting hashtag search for keyword: ${keyword} by user: ${userId}`);
            const searchPromises = platformsToSearch.map((platform) => this.searchPlatform(platform, keyword, maxResults).catch((error) => {
                this.logger.error(`Error searching ${platform}: ${error.message}`);
                return {
                    platform,
                    keyword,
                    results: [],
                    totalCount: 0,
                    error: error.message,
                };
            }));
            const platformResults = await Promise.all(searchPromises);
            const resultsMap = {};
            let totalResults = 0;
            for (const result of platformResults) {
                resultsMap[result.platform] = result;
                totalResults += result.totalCount;
                await this.savePlatformResults(search.id, result);
            }
            await this.prisma.hashtagSearch.update({
                where: { id: search.id },
                data: {
                    status: 'COMPLETED',
                    totalResults,
                    completedAt: new Date(),
                },
            });
            this.logger.log(`Hashtag search completed for keyword: ${keyword}. Total results: ${totalResults}`);
            return {
                searchId: search.id,
                keyword,
                status: 'COMPLETED',
                totalResults,
                platformResults: resultsMap,
                createdAt: search.createdAt,
                completedAt: new Date(),
            };
        }
        catch (error) {
            this.logger.error(`Hashtag search failed: ${error instanceof Error ? error.message : String(error)}`);
            await this.prisma.hashtagSearch.update({
                where: { id: search.id },
                data: {
                    status: 'FAILED',
                },
            });
            throw error;
        }
    }
    async searchPlatform(platform, keyword, maxResults) {
        this.logger.log(`Searching ${platform} for keyword: ${keyword}`);
        let results = [];
        switch (platform) {
            case client_1.SocialPlatform.TWITTER:
                const twitterPosts = await this.twitterService.searchHashtags('', keyword, {
                    maxResults,
                });
                results = twitterPosts.map((post) => ({
                    postId: post.id,
                    postUrl: `https://twitter.com/i/web/status/${post.id}`,
                    authorUsername: post.author?.username,
                    authorId: post.author?.id,
                    content: post.text,
                    mediaUrl: undefined,
                    metrics: post.metrics,
                    engagementRate: this.calculateEngagementRate(post.metrics),
                    postedAt: post.created_at,
                }));
                break;
            case client_1.SocialPlatform.INSTAGRAM:
                const instagramPosts = await this.instagramService.searchHashtags(keyword, undefined, {
                    maxResults,
                });
                results = instagramPosts.map((post) => ({
                    postId: post.id,
                    postUrl: post.permalink,
                    authorUsername: post.author?.username,
                    authorId: post.author?.id,
                    content: post.caption,
                    mediaUrl: post.mediaUrl,
                    metrics: post.metrics,
                    engagementRate: this.calculateEngagementRate(post.metrics),
                    postedAt: post.postedAt,
                }));
                break;
            case client_1.SocialPlatform.FACEBOOK:
                const facebookPosts = await this.facebookService.searchHashtags(keyword, undefined, {
                    maxResults,
                });
                results = facebookPosts.map((post) => ({
                    postId: post.id,
                    postUrl: post.permalink,
                    authorUsername: post.author?.name,
                    authorId: post.author?.id,
                    content: post.message,
                    mediaUrl: undefined,
                    metrics: post.metrics,
                    engagementRate: this.calculateEngagementRate(post.metrics),
                    postedAt: post.postedAt,
                }));
                break;
            case client_1.SocialPlatform.LINKEDIN:
                const linkedinPosts = await this.linkedinService.searchHashtags(keyword, undefined, {
                    maxResults,
                });
                results = linkedinPosts.map((post) => ({
                    postId: post.id,
                    postUrl: post.permalink,
                    authorUsername: post.author?.name,
                    authorId: post.author?.id,
                    content: post.text,
                    mediaUrl: undefined,
                    metrics: post.metrics,
                    engagementRate: this.calculateEngagementRate(post.metrics),
                    postedAt: post.postedAt,
                }));
                break;
            case client_1.SocialPlatform.TIKTOK:
                const tiktokResult = await this.tiktokService.searchHashtags(keyword, {
                    maxResults,
                });
                results = tiktokResult.posts.map((post) => ({
                    postId: post.id,
                    postUrl: post.videoUrl,
                    authorUsername: post.author.username,
                    authorId: post.author.id,
                    content: post.text,
                    mediaUrl: post.thumbnailUrl,
                    metrics: post.metrics,
                    engagementRate: this.calculateEngagementRate(post.metrics),
                    postedAt: post.createdAt,
                }));
                break;
            default:
                throw new Error(`Unsupported platform: ${platform}`);
        }
        return {
            platform,
            keyword,
            results,
            totalCount: results.length,
        };
    }
    async savePlatformResults(searchId, result) {
        const resultsToCreate = result.results.map((item) => ({
            searchId,
            platform: result.platform,
            keyword: result.keyword,
            hashtag: `#${result.keyword}`,
            postId: item.postId,
            postUrl: item.postUrl,
            authorUsername: item.authorUsername,
            authorId: item.authorId,
            content: item.content,
            mediaUrl: item.mediaUrl,
            metrics: item.metrics,
            engagementRate: item.engagementRate,
            postedAt: item.postedAt,
        }));
        await this.prisma.hashtagSearchResult.createMany({
            data: resultsToCreate,
        });
    }
    calculateEngagementRate(metrics) {
        if (!metrics)
            return 0;
        const likes = metrics.likes || 0;
        const comments = metrics.comments || 0;
        const shares = metrics.shares || 0;
        const views = metrics.views || metrics.impressions || 1;
        const totalEngagement = likes + comments + shares;
        return views > 0 ? (totalEngagement / views) * 100 : 0;
    }
    async getSearchHistory(userId, options = {}) {
        const limit = options.limit || 20;
        const offset = options.offset || 0;
        const searches = await this.prisma.hashtagSearch.findMany({
            where: { userId },
            orderBy: { createdAt: 'desc' },
            take: limit,
            skip: offset,
            include: {
                results: {
                    select: {
                        platform: true,
                        id: true,
                    },
                },
            },
        });
        return searches.map((search) => ({
            id: search.id,
            keyword: search.keyword,
            status: search.status,
            totalResults: search.totalResults,
            createdAt: search.createdAt,
            completedAt: search.completedAt,
            platformCounts: this.groupResultsByPlatform(search.results),
        }));
    }
    async getSearchResults(searchId, userId) {
        const search = await this.prisma.hashtagSearch.findFirst({
            where: {
                id: searchId,
                userId,
            },
            include: {
                results: {
                    orderBy: { postedAt: 'desc' },
                },
            },
        });
        if (!search) {
            throw new Error('Search not found');
        }
        const platformResults = {};
        for (const result of search.results) {
            if (!platformResults[result.platform]) {
                platformResults[result.platform] = [];
            }
            platformResults[result.platform].push({
                id: result.id,
                postId: result.postId,
                postUrl: result.postUrl,
                authorUsername: result.authorUsername,
                authorId: result.authorId,
                content: result.content,
                mediaUrl: result.mediaUrl,
                metrics: result.metrics,
                engagementRate: result.engagementRate,
                postedAt: result.postedAt,
            });
        }
        return {
            searchId: search.id,
            keyword: search.keyword,
            status: search.status,
            totalResults: search.totalResults,
            platformResults,
            createdAt: search.createdAt,
            completedAt: search.completedAt,
        };
    }
    groupResultsByPlatform(results) {
        const counts = {};
        for (const result of results) {
            counts[result.platform] = (counts[result.platform] || 0) + 1;
        }
        return counts;
    }
};
exports.HashtagSearchService = HashtagSearchService;
exports.HashtagSearchService = HashtagSearchService = HashtagSearchService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        twitter_service_1.TwitterService,
        instagram_service_1.InstagramService,
        facebook_service_1.FacebookService,
        linkedin_service_1.LinkedInService,
        tiktok_service_1.TikTokService])
], HashtagSearchService);
//# sourceMappingURL=hashtag-search.service.js.map