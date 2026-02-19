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
exports.SEOAdsOptimizationController = void 0;
const common_1 = require("@nestjs/common");
const auth_guard_1 = require("../../auth/auth.guard");
const seo_ads_optimization_service_1 = require("./seo-ads-optimization.service");
let SEOAdsOptimizationController = class SEOAdsOptimizationController {
    constructor(seoAdsOptimizationService) {
        this.seoAdsOptimizationService = seoAdsOptimizationService;
    }
    async researchKeywords(req, request) {
        return this.seoAdsOptimizationService.researchKeywordsWithAI(req.user.id, request);
    }
    async predictPerformance(req, campaignData) {
        return this.seoAdsOptimizationService.predictAdPerformance(req.user.id, campaignData);
    }
    async runABTest(req, testData) {
        return this.seoAdsOptimizationService.runABTest(req.user.id, testData);
    }
    async getABTestResults(testId) {
        return this.seoAdsOptimizationService.monitorABTest(testId);
    }
    async optimizeBudget(req, constraints) {
        return this.seoAdsOptimizationService.optimizeBudget(req.user.id, constraints.campaignId, constraints);
    }
    async getKeywordResearchHistory(req, page = 1, limit = 10) {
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
    async getPredictionsHistory(req, campaignId, page = 1, limit = 10) {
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
    async getCampaignABTests(campaignId) {
        return [];
    }
    async cancelABTest(testId, body) {
        return;
    }
    async getBudgetOptimizationHistory(req, campaignId, page = 1, limit = 10) {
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
    async applyBudgetOptimization(optimizationId, req) {
        return;
    }
    async getOptimizationInsights(campaignId) {
        return {
            campaignId,
            insights: [],
            recommendations: [],
            performanceMetrics: {},
        };
    }
};
exports.SEOAdsOptimizationController = SEOAdsOptimizationController;
__decorate([
    (0, common_1.Post)('keyword-research'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], SEOAdsOptimizationController.prototype, "researchKeywords", null);
__decorate([
    (0, common_1.Post)('predict-performance'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], SEOAdsOptimizationController.prototype, "predictPerformance", null);
__decorate([
    (0, common_1.Post)('ab-test'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], SEOAdsOptimizationController.prototype, "runABTest", null);
__decorate([
    (0, common_1.Get)('ab-test/:testId'),
    __param(0, (0, common_1.Param)('testId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], SEOAdsOptimizationController.prototype, "getABTestResults", null);
__decorate([
    (0, common_1.Post)('optimize-budget'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], SEOAdsOptimizationController.prototype, "optimizeBudget", null);
__decorate([
    (0, common_1.Get)('keyword-research'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Query)('page')),
    __param(2, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number, Number]),
    __metadata("design:returntype", Promise)
], SEOAdsOptimizationController.prototype, "getKeywordResearchHistory", null);
__decorate([
    (0, common_1.Get)('predictions'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Query)('campaignId')),
    __param(2, (0, common_1.Query)('page')),
    __param(3, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Number, Number]),
    __metadata("design:returntype", Promise)
], SEOAdsOptimizationController.prototype, "getPredictionsHistory", null);
__decorate([
    (0, common_1.Get)('campaigns/:campaignId/ab-tests'),
    __param(0, (0, common_1.Param)('campaignId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], SEOAdsOptimizationController.prototype, "getCampaignABTests", null);
__decorate([
    (0, common_1.Put)('ab-test/:testId/cancel'),
    __param(0, (0, common_1.Param)('testId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], SEOAdsOptimizationController.prototype, "cancelABTest", null);
__decorate([
    (0, common_1.Get)('budget-optimizations'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Query)('campaignId')),
    __param(2, (0, common_1.Query)('page')),
    __param(3, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Number, Number]),
    __metadata("design:returntype", Promise)
], SEOAdsOptimizationController.prototype, "getBudgetOptimizationHistory", null);
__decorate([
    (0, common_1.Post)('budget-optimization/:optimizationId/apply'),
    __param(0, (0, common_1.Param)('optimizationId')),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], SEOAdsOptimizationController.prototype, "applyBudgetOptimization", null);
__decorate([
    (0, common_1.Get)('insights/:campaignId'),
    __param(0, (0, common_1.Param)('campaignId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], SEOAdsOptimizationController.prototype, "getOptimizationInsights", null);
exports.SEOAdsOptimizationController = SEOAdsOptimizationController = __decorate([
    (0, common_1.Controller)('ai/seo-ads'),
    (0, common_1.UseGuards)(auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [seo_ads_optimization_service_1.SEOAdsOptimizationService])
], SEOAdsOptimizationController);
//# sourceMappingURL=seo-ads-optimization.controller.js.map