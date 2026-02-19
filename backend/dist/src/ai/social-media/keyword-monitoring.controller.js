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
exports.KeywordMonitoringController = void 0;
const common_1 = require("@nestjs/common");
const auth_guard_1 = require("../../auth/auth.guard");
const keyword_monitoring_service_1 = require("./keyword-monitoring.service");
const automated_engagement_service_1 = require("./automated-engagement.service");
let KeywordMonitoringController = class KeywordMonitoringController {
    constructor(keywordMonitoringService, automatedEngagementService) {
        this.keywordMonitoringService = keywordMonitoringService;
        this.automatedEngagementService = automatedEngagementService;
    }
    async createCampaign(req, body) {
        try {
            const userId = req.user.sub;
            const { businessName, businessDescription, keywords, platforms } = body;
            if (!businessName || !businessDescription || !keywords || keywords.length === 0) {
                throw new common_1.HttpException('Business name, description, and keywords are required', common_1.HttpStatus.BAD_REQUEST);
            }
            const campaign = await this.keywordMonitoringService.createCampaign(userId, businessName, businessDescription, keywords, platforms);
            return {
                success: true,
                message: 'Campaign created successfully',
                data: campaign,
            };
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            throw new common_1.HttpException(msg, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async getUserCampaigns(req) {
        try {
            const userId = req.user.sub;
            const campaigns = await this.keywordMonitoringService.getUserCampaigns(userId);
            return {
                success: true,
                data: campaigns,
            };
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            throw new common_1.HttpException(msg, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async getCampaignDetails(req, campaignId) {
        try {
            const statistics = await this.keywordMonitoringService.getCampaignStatistics(campaignId);
            return {
                success: true,
                data: statistics,
            };
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            throw new common_1.HttpException(msg, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async getCampaignStatistics(req, campaignId) {
        try {
            const statistics = await this.keywordMonitoringService.getCampaignStatistics(campaignId);
            return {
                success: true,
                data: statistics,
            };
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            throw new common_1.HttpException(msg, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async scanCampaign(req, campaignId) {
        try {
            const matches = await this.keywordMonitoringService.scanCampaignKeywords(campaignId);
            return {
                success: true,
                message: `Found ${matches.length} new matches`,
                data: {
                    matchesFound: matches.length,
                    matches: matches.slice(0, 10),
                },
            };
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            throw new common_1.HttpException(msg, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async updateCampaignStatus(req, campaignId, body) {
        try {
            await this.keywordMonitoringService.updateCampaignStatus(campaignId, body.isActive);
            return {
                success: true,
                message: `Campaign ${body.isActive ? 'activated' : 'deactivated'} successfully`,
            };
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            throw new common_1.HttpException(msg, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async deleteCampaign(req, campaignId) {
        try {
            await this.keywordMonitoringService.deleteCampaign(campaignId);
            return {
                success: true,
                message: 'Campaign deleted successfully',
            };
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            throw new common_1.HttpException(msg, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async startAutomatedEngagement(req, campaignId, body) {
        try {
            const result = await this.automatedEngagementService.startAutomatedEngagement(campaignId, body);
            return {
                success: true,
                message: result.message,
            };
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            throw new common_1.HttpException(msg, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async stopAutomatedEngagement(req, campaignId) {
        try {
            await this.automatedEngagementService.stopAutomatedEngagement(campaignId);
            return {
                success: true,
                message: 'Automated engagement stopped successfully',
            };
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            throw new common_1.HttpException(msg, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async engagePendingMatches(req, campaignId) {
        try {
            const results = await this.automatedEngagementService.engagePendingMatches(campaignId);
            return {
                success: true,
                message: `Engaged with ${results.length} matches`,
                data: {
                    totalProcessed: results.length,
                    successful: results.filter((r) => r.status === 'SUCCESS').length,
                    failed: results.filter((r) => r.status === 'FAILED').length,
                    skipped: results.filter((r) => r.status === 'SKIPPED').length,
                    results: results.slice(0, 10),
                },
            };
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            throw new common_1.HttpException(msg, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async getEngagementAnalytics(req, campaignId) {
        try {
            const analytics = await this.automatedEngagementService.getEngagementAnalytics(campaignId);
            return {
                success: true,
                data: analytics,
            };
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            throw new common_1.HttpException(msg, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async getDashboardOverview(req) {
        try {
            const userId = req.user.sub;
            const campaigns = await this.keywordMonitoringService.getUserCampaigns(userId);
            const overview = {
                totalCampaigns: campaigns.length,
                activeCampaigns: campaigns.filter((c) => c.isActive).length,
                inactiveCampaigns: campaigns.filter((c) => !c.isActive).length,
                campaignsWithAutoEngagement: campaigns.filter((c) => c.autoEngagementEnabled).length,
                recentCampaigns: campaigns.slice(0, 5),
            };
            return {
                success: true,
                data: overview,
            };
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            throw new common_1.HttpException(msg, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
};
exports.KeywordMonitoringController = KeywordMonitoringController;
__decorate([
    (0, common_1.Post)('campaigns'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], KeywordMonitoringController.prototype, "createCampaign", null);
__decorate([
    (0, common_1.Get)('campaigns'),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], KeywordMonitoringController.prototype, "getUserCampaigns", null);
__decorate([
    (0, common_1.Get)('campaigns/:campaignId'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('campaignId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], KeywordMonitoringController.prototype, "getCampaignDetails", null);
__decorate([
    (0, common_1.Get)('campaigns/:campaignId/statistics'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('campaignId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], KeywordMonitoringController.prototype, "getCampaignStatistics", null);
__decorate([
    (0, common_1.Post)('campaigns/:campaignId/scan'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('campaignId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], KeywordMonitoringController.prototype, "scanCampaign", null);
__decorate([
    (0, common_1.Put)('campaigns/:campaignId/status'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('campaignId')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", Promise)
], KeywordMonitoringController.prototype, "updateCampaignStatus", null);
__decorate([
    (0, common_1.Delete)('campaigns/:campaignId'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('campaignId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], KeywordMonitoringController.prototype, "deleteCampaign", null);
__decorate([
    (0, common_1.Post)('campaigns/:campaignId/engagement/start'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('campaignId')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", Promise)
], KeywordMonitoringController.prototype, "startAutomatedEngagement", null);
__decorate([
    (0, common_1.Post)('campaigns/:campaignId/engagement/stop'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('campaignId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], KeywordMonitoringController.prototype, "stopAutomatedEngagement", null);
__decorate([
    (0, common_1.Post)('campaigns/:campaignId/engagement/engage-pending'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('campaignId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], KeywordMonitoringController.prototype, "engagePendingMatches", null);
__decorate([
    (0, common_1.Get)('campaigns/:campaignId/engagement/analytics'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('campaignId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], KeywordMonitoringController.prototype, "getEngagementAnalytics", null);
__decorate([
    (0, common_1.Get)('dashboard'),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], KeywordMonitoringController.prototype, "getDashboardOverview", null);
exports.KeywordMonitoringController = KeywordMonitoringController = __decorate([
    (0, common_1.Controller)('api/keyword-monitoring'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __metadata("design:paramtypes", [keyword_monitoring_service_1.KeywordMonitoringService,
        automated_engagement_service_1.AutomatedEngagementService])
], KeywordMonitoringController);
//# sourceMappingURL=keyword-monitoring.controller.js.map