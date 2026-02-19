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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SocialAutomationController = void 0;
const common_1 = require("@nestjs/common");
const auth_guard_1 = require("../../auth/auth.guard");
const social_automation_service_1 = require("./social-automation.service");
const trend_analysis_service_1 = require("./trend-analysis.service");
const content_recommendation_service_1 = require("./content-recommendation.service");
const comment_monitoring_service_1 = require("./comment-monitoring.service");
let SocialAutomationController = class SocialAutomationController {
    constructor(socialAutomationService, trendAnalysisService, contentRecommendationService, commentMonitoringService) {
        this.socialAutomationService = socialAutomationService;
        this.trendAnalysisService = trendAnalysisService;
        this.contentRecommendationService = contentRecommendationService;
        this.commentMonitoringService = commentMonitoringService;
    }
    async generatePost(req, body) {
        return this.socialAutomationService.generatePost(req.user.id, body);
    }
    async generateHashtags(body) {
        const hashtags = await this.socialAutomationService.generateHashtags(body.topic, body.platform, body.keywords);
        return { hashtags };
    }
    async analyzeHashtags(body) {
        return this.socialAutomationService.analyzeHashtags(body.hashtags, body.platform);
    }
    async getOptimalPostingTime(req, platform) {
        return this.socialAutomationService.getOptimalPostingTime(req.user.id, platform);
    }
    async schedulePost(req, body) {
        return this.socialAutomationService.schedulePost(req.user.id, body.postId, body.scheduledTime ? new Date(body.scheduledTime) : undefined);
    }
    async getTrendingTopics(platforms) {
        const platformArray = platforms ? platforms.split(',') : ['TIKTOK', 'INSTAGRAM', 'LINKEDIN', 'TWITTER'];
        return this.trendAnalysisService.scanTrendingTopics(platformArray);
    }
    async getPersonalizedTrends(req, platforms) {
        const platformArray = platforms ? platforms.split(',') : ['INSTAGRAM', 'LINKEDIN'];
        return this.trendAnalysisService.getPersonalizedTrends(req.user.id, platformArray);
    }
    async analyzeTrend(trendId) {
        return this.trendAnalysisService.analyzeTrend(trendId);
    }
    async getContentRecommendations(req, body) {
        return this.contentRecommendationService.getPersonalizedRecommendations({
            userId: req.user.id,
            ...body,
        });
    }
    async generateContentCalendar(req, platform, month) {
        const monthDate = month ? new Date(month) : new Date();
        return this.contentRecommendationService.generateContentCalendar(req.user.id, platform, monthDate);
    }
    async monitorComments(postId) {
        return this.commentMonitoringService.monitorComments(postId);
    }
    async getEngagementInsights(postId) {
        return this.commentMonitoringService.getEngagementInsights(postId);
    }
    async analyzeComment(body) {
        const comment = await this.getCommentById(body.commentId);
        return this.commentMonitoringService.analyzeComment(comment, body.platform);
    }
    async getScheduledPosts(req, platform, page = 1, limit = 20) {
        return {
            data: [],
            pagination: {
                page,
                limit,
                total: 0,
                totalPages: 0,
            },
        };
    }
    async getPostAnalytics(postId) {
        return {
            postId,
            impressions: 0,
            reach: 0,
            engagement: 0,
            likes: 0,
            comments: 0,
            shares: 0,
            saves: 0,
            engagementRate: 0,
            performanceScore: 0,
        };
    }
    async getPlatformAnalytics(req, platform, days = 30) {
        return {
            platform,
            timeframe: `${days} days`,
            followers: 0,
            following: 0,
            posts: 0,
            engagement: {
                likes: 0,
                comments: 0,
                shares: 0,
                saves: 0,
            },
            reach: 0,
            impressions: 0,
            engagementRate: 0,
            growthRate: 0,
            topPosts: [],
            bestPostingTimes: [],
            audienceDemographics: {},
        };
    }
    async getContentPerformanceReport(req, platform, startDate, endDate) {
        return {
            summary: {
                totalPosts: 0,
                totalEngagement: 0,
                averageEngagementRate: 0,
                topPerformingPost: null,
                contentTypes: {},
            },
            trends: {
                engagement: [],
                reach: [],
                followers: [],
            },
            recommendations: [
                'Post more frequently during peak engagement times',
                'Focus on video content which shows 2x higher engagement',
                'Use trending hashtags to increase reach',
            ],
        };
    }
    async getCommentById(commentId) {
        return {
            id: commentId,
            content: 'Sample comment',
            authorName: 'User',
            createdAt: new Date(),
        };
    }
};
exports.SocialAutomationController = SocialAutomationController;
__decorate([
    (0, common_1.Post)('generate-post'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], SocialAutomationController.prototype, "generatePost", null);
__decorate([
    (0, common_1.Post)('generate-hashtags'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], SocialAutomationController.prototype, "generateHashtags", null);
__decorate([
    (0, common_1.Post)('analyze-hashtags'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], SocialAutomationController.prototype, "analyzeHashtags", null);
__decorate([
    (0, common_1.Get)('optimal-posting-time'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Query)('platform')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], SocialAutomationController.prototype, "getOptimalPostingTime", null);
__decorate([
    (0, common_1.Post)('schedule-post'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], SocialAutomationController.prototype, "schedulePost", null);
__decorate([
    (0, common_1.Get)('trending-topics'),
    __param(0, (0, common_1.Query)('platforms')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], SocialAutomationController.prototype, "getTrendingTopics", null);
__decorate([
    (0, common_1.Get)('personalized-trends'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Query)('platforms')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], SocialAutomationController.prototype, "getPersonalizedTrends", null);
__decorate([
    (0, common_1.Get)('trends/:trendId/analyze'),
    __param(0, (0, common_1.Param)('trendId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], SocialAutomationController.prototype, "analyzeTrend", null);
__decorate([
    (0, common_1.Post)('content-recommendations'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], SocialAutomationController.prototype, "getContentRecommendations", null);
__decorate([
    (0, common_1.Get)('content-calendar'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Query)('platform')),
    __param(2, (0, common_1.Query)('month')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", Promise)
], SocialAutomationController.prototype, "generateContentCalendar", null);
__decorate([
    (0, common_1.Get)('posts/:postId/comments/monitor'),
    __param(0, (0, common_1.Param)('postId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], SocialAutomationController.prototype, "monitorComments", null);
__decorate([
    (0, common_1.Get)('posts/:postId/engagement-insights'),
    __param(0, (0, common_1.Param)('postId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], SocialAutomationController.prototype, "getEngagementInsights", null);
__decorate([
    (0, common_1.Post)('comments/analyze'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], SocialAutomationController.prototype, "analyzeComment", null);
__decorate([
    (0, common_1.Get)('scheduled-posts'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Query)('platform')),
    __param(2, (0, common_1.Query)('page')),
    __param(3, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Number, Number]),
    __metadata("design:returntype", Promise)
], SocialAutomationController.prototype, "getScheduledPosts", null);
__decorate([
    (0, common_1.Get)('posts/:postId/analytics'),
    __param(0, (0, common_1.Param)('postId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], SocialAutomationController.prototype, "getPostAnalytics", null);
__decorate([
    (0, common_1.Get)('analytics/:platform'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('platform')),
    __param(2, (0, common_1.Query)('days')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Number]),
    __metadata("design:returntype", Promise)
], SocialAutomationController.prototype, "getPlatformAnalytics", null);
__decorate([
    (0, common_1.Get)('reports/content-performance'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Query)('platform')),
    __param(2, (0, common_1.Query)('startDate')),
    __param(3, (0, common_1.Query)('endDate')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, String]),
    __metadata("design:returntype", Promise)
], SocialAutomationController.prototype, "getContentPerformanceReport", null);
exports.SocialAutomationController = SocialAutomationController = __decorate([
    (0, common_1.Controller)('ai/social-automation'),
    (0, common_1.UseGuards)(auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [social_automation_service_1.SocialAutomationService,
        trend_analysis_service_1.TrendAnalysisService,
        content_recommendation_service_1.ContentRecommendationService,
        comment_monitoring_service_1.CommentMonitoringService])
], SocialAutomationController);
//# sourceMappingURL=social-automation.controller.js.map