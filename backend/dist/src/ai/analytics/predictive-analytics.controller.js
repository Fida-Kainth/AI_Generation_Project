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
exports.PredictiveAnalyticsController = void 0;
const common_1 = require("@nestjs/common");
const auth_guard_1 = require("../../auth/auth.guard");
const predictive_analytics_service_1 = require("./predictive-analytics.service");
let PredictiveAnalyticsController = class PredictiveAnalyticsController {
    constructor(predictiveAnalyticsService) {
        this.predictiveAnalyticsService = predictiveAnalyticsService;
    }
    async predictCampaignPerformance(req, body) {
        return this.predictiveAnalyticsService.predictCampaignPerformance(req.user.id, body.campaignId, body.timeHorizon || 30);
    }
    async predictAudiencePerformance(req, body) {
        return this.predictiveAnalyticsService.predictAudiencePerformance(req.user.id, body.campaignId, body.targetAudience);
    }
    async predictBudgetOptimization(req, body) {
        return this.predictiveAnalyticsService.predictBudgetOptimization(req.user.id, body.campaignId, body.totalBudget);
    }
    async analyzeCompetitiveLandscape(req, body) {
        return this.predictiveAnalyticsService.analyzeCompetitiveLandscape(req.user.id, body.campaignId, body.keywords);
    }
    async trainMLModels(req, body) {
        return this.predictiveAnalyticsService.trainMLModels(req.user.id, body.modelType);
    }
    async getPredictionHistory(req, campaignId, modelType, page = 1, limit = 10) {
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
    async getModelMetrics(modelType, req) {
        return {
            modelType,
            accuracy: 0.85,
            precision: 0.82,
            recall: 0.80,
            f1Score: 0.81,
            lastTrained: new Date(),
            dataPoints: 1000,
        };
    }
    async getConfidenceScores(campaignId) {
        return {
            campaignId,
            confidenceScores: {
                performancePrediction: 0.85,
                audiencePrediction: 0.78,
                budgetOptimization: 0.82,
                competitiveAnalysis: 0.75,
            },
            lastUpdated: new Date(),
        };
    }
    async getAccuracyReport(req, timeframe = '30d') {
        return {
            timeframe,
            overallAccuracy: 0.83,
            modelAccuracy: {
                performancePrediction: 0.85,
                audiencePrediction: 0.78,
                budgetOptimization: 0.82,
                competitiveAnalysis: 0.75,
            },
            improvementTrend: 'increasing',
            recommendations: [
                'Increase training data for audience prediction model',
                'Retrain budget optimization model with recent data',
            ],
        };
    }
    async getPredictionInsights(campaignId) {
        return {
            campaignId,
            insights: [
                'Performance is trending upward with 85% confidence',
                'Audience targeting shows high conversion potential',
                'Budget optimization could improve ROI by 15-20%',
            ],
            actionableRecommendations: [
                'Increase budget allocation to top-performing keywords',
                'Expand audience targeting to similar demographics',
                'Implement automated bid adjustments',
            ],
            riskFactors: [
                'Market volatility may affect performance predictions',
                'Competition intensity is increasing',
            ],
        };
    }
};
exports.PredictiveAnalyticsController = PredictiveAnalyticsController;
__decorate([
    (0, common_1.Post)('predict-performance'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], PredictiveAnalyticsController.prototype, "predictCampaignPerformance", null);
__decorate([
    (0, common_1.Post)('predict-audience'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], PredictiveAnalyticsController.prototype, "predictAudiencePerformance", null);
__decorate([
    (0, common_1.Post)('predict-budget-optimization'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], PredictiveAnalyticsController.prototype, "predictBudgetOptimization", null);
__decorate([
    (0, common_1.Post)('competitive-analysis'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], PredictiveAnalyticsController.prototype, "analyzeCompetitiveLandscape", null);
__decorate([
    (0, common_1.Post)('train-models'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], PredictiveAnalyticsController.prototype, "trainMLModels", null);
__decorate([
    (0, common_1.Get)('predictions'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Query)('campaignId')),
    __param(2, (0, common_1.Query)('modelType')),
    __param(3, (0, common_1.Query)('page')),
    __param(4, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, Number, Number]),
    __metadata("design:returntype", Promise)
], PredictiveAnalyticsController.prototype, "getPredictionHistory", null);
__decorate([
    (0, common_1.Get)('models/:modelType/metrics'),
    __param(0, (0, common_1.Param)('modelType')),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], PredictiveAnalyticsController.prototype, "getModelMetrics", null);
__decorate([
    (0, common_1.Get)('confidence-scores/:campaignId'),
    __param(0, (0, common_1.Param)('campaignId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], PredictiveAnalyticsController.prototype, "getConfidenceScores", null);
__decorate([
    (0, common_1.Get)('accuracy-report'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Query)('timeframe')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], PredictiveAnalyticsController.prototype, "getAccuracyReport", null);
__decorate([
    (0, common_1.Get)('insights/:campaignId'),
    __param(0, (0, common_1.Param)('campaignId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], PredictiveAnalyticsController.prototype, "getPredictionInsights", null);
exports.PredictiveAnalyticsController = PredictiveAnalyticsController = __decorate([
    (0, common_1.Controller)('ai/analytics'),
    (0, common_1.UseGuards)(auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [predictive_analytics_service_1.PredictiveAnalyticsService])
], PredictiveAnalyticsController);
//# sourceMappingURL=predictive-analytics.controller.js.map