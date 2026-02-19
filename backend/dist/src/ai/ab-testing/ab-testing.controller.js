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
exports.ABTestingController = void 0;
const common_1 = require("@nestjs/common");
const auth_guard_1 = require("../../auth/auth.guard");
const ab_testing_service_1 = require("./ab-testing.service");
let ABTestingController = class ABTestingController {
    constructor(abTestingService) {
        this.abTestingService = abTestingService;
    }
    async createABTest(req, config) {
        return this.abTestingService.createABTest(req.user.id, config);
    }
    async getTestResults(testId) {
        return this.abTestingService.getTestResults(testId);
    }
    async getCampaignTests(campaignId) {
        return this.abTestingService.getCampaignTests(campaignId);
    }
    async cancelTest(testId, body) {
        return this.abTestingService.cancelTest(testId, body.reason);
    }
    async getTestMonitoring(testId) {
        const test = await this.abTestingService.getTestResults(testId);
        return {
            testId,
            status: test.status,
            currentSampleSize: test.currentSampleSize,
            requiredSampleSize: test.requiredSampleSize,
            statisticalSignificance: test.statisticalSignificance,
            confidence: test.confidence,
            estimatedCompletion: test.estimatedCompletionDate,
            isMonitoring: test.status === 'ACTIVE',
            lastUpdated: new Date(),
        };
    }
    async getTestAnalytics(testId) {
        const test = await this.abTestingService.getTestResults(testId);
        return {
            testId,
            performanceComparison: {
                variantA: {
                    id: test.variantA.id,
                    ctr: test.variantA.performance.ctr,
                    conversionRate: test.variantA.performance.conversionRate,
                    cpa: test.variantA.performance.cpa,
                    roas: test.variantA.performance.roas,
                },
                variantB: {
                    id: test.variantB.id,
                    ctr: test.variantB.performance.ctr,
                    conversionRate: test.variantB.performance.conversionRate,
                    cpa: test.variantB.performance.cpa,
                    roas: test.variantB.performance.roas,
                },
            },
            statisticalAnalysis: {
                significance: test.statisticalSignificance,
                confidence: test.confidence,
                winner: test.winner,
                power: Math.min(0.99, 0.7 + test.confidence * 0.3),
            },
            mlRecommendations: test.mlRecommendations,
            nextSteps: test.nextSteps,
        };
    }
    async getActiveTests(req) {
        return [];
    }
    async getTestTrends(testId, days = 7) {
        return {
            testId,
            timeframe: `${days} days`,
            trends: {
                variantA: {
                    impressions: Array.from({ length: days }, (_, i) => ({
                        date: new Date(Date.now() - (days - i) * 24 * 60 * 60 * 1000),
                        value: 1000 + Math.random() * 500,
                    })),
                    clicks: Array.from({ length: days }, (_, i) => ({
                        date: new Date(Date.now() - (days - i) * 24 * 60 * 60 * 1000),
                        value: 20 + Math.random() * 10,
                    })),
                    conversions: Array.from({ length: days }, (_, i) => ({
                        date: new Date(Date.now() - (days - i) * 24 * 60 * 60 * 1000),
                        value: 1 + Math.random() * 2,
                    })),
                },
                variantB: {
                    impressions: Array.from({ length: days }, (_, i) => ({
                        date: new Date(Date.now() - (days - i) * 24 * 60 * 60 * 1000),
                        value: 950 + Math.random() * 500,
                    })),
                    clicks: Array.from({ length: days }, (_, i) => ({
                        date: new Date(Date.now() - (days - i) * 24 * 60 * 60 * 1000),
                        value: 18 + Math.random() * 10,
                    })),
                    conversions: Array.from({ length: days }, (_, i) => ({
                        date: new Date(Date.now() - (days - i) * 24 * 60 * 60 * 1000),
                        value: 0.8 + Math.random() * 2,
                    })),
                },
            },
        };
    }
    async getTestRecommendations(testId) {
        const test = await this.abTestingService.getTestResults(testId);
        return {
            testId,
            mlRecommendations: test.mlRecommendations,
            statisticalRecommendations: [
                {
                    type: 'SAMPLE_SIZE',
                    message: test.currentSampleSize < test.requiredSampleSize
                        ? `Need ${test.requiredSampleSize - test.currentSampleSize} more samples for statistical significance`
                        : 'Sample size is sufficient for reliable results',
                    priority: test.currentSampleSize < test.requiredSampleSize ? 'HIGH' : 'LOW',
                },
                {
                    type: 'CONFIDENCE',
                    message: test.confidence < 0.8
                        ? 'Test needs more data to reach statistical significance'
                        : 'Test has sufficient statistical significance',
                    priority: test.confidence < 0.8 ? 'MEDIUM' : 'LOW',
                },
            ],
            businessRecommendations: test.nextSteps.map(step => ({
                type: 'BUSINESS_ACTION',
                message: step,
                priority: step.includes('implement') ? 'HIGH' : 'MEDIUM',
            })),
        };
    }
    async pauseTest(testId, body) {
        return;
    }
    async resumeTest(testId) {
        return;
    }
    async getTestSummary(testId) {
        const test = await this.abTestingService.getTestResults(testId);
        return {
            testId,
            name: 'Test Name',
            status: test.status,
            duration: '7 days',
            winner: test.winner,
            improvement: test.winner !== 'NO_WINNER' && test.winner !== 'INCONCLUSIVE'
                ? `${((Math.max(test.variantA.performance.roas, test.variantB.performance.roas) -
                    Math.min(test.variantA.performance.roas, test.variantB.performance.roas)) /
                    Math.min(test.variantA.performance.roas, test.variantB.performance.roas) * 100).toFixed(1)}%`
                : 'No significant improvement',
            confidence: `${(test.confidence * 100).toFixed(1)}%`,
            nextAction: test.nextSteps[0] || 'Continue monitoring',
        };
    }
    async exportTestResults(testId, format = 'json') {
        const test = await this.abTestingService.getTestResults(testId);
        if (format === 'csv') {
            return {
                format: 'csv',
                data: 'testId,variant,impressions,clicks,conversions,ctr,conversionRate,cpa,roas\n' +
                    `${testId},A,${test.variantA.performance.impressions},${test.variantA.performance.clicks},${test.variantA.performance.conversions},${test.variantA.performance.ctr},${test.variantA.performance.conversionRate},${test.variantA.performance.cpa},${test.variantA.performance.roas}\n` +
                    `${testId},B,${test.variantB.performance.impressions},${test.variantB.performance.clicks},${test.variantB.performance.conversions},${test.variantB.performance.ctr},${test.variantB.performance.conversionRate},${test.variantB.performance.cpa},${test.variantB.performance.roas}`,
            };
        }
        return {
            format: 'json',
            data: test,
        };
    }
};
exports.ABTestingController = ABTestingController;
__decorate([
    (0, common_1.Post)('tests'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], ABTestingController.prototype, "createABTest", null);
__decorate([
    (0, common_1.Get)('tests/:testId'),
    __param(0, (0, common_1.Param)('testId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ABTestingController.prototype, "getTestResults", null);
__decorate([
    (0, common_1.Get)('campaigns/:campaignId/tests'),
    __param(0, (0, common_1.Param)('campaignId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ABTestingController.prototype, "getCampaignTests", null);
__decorate([
    (0, common_1.Put)('tests/:testId/cancel'),
    __param(0, (0, common_1.Param)('testId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], ABTestingController.prototype, "cancelTest", null);
__decorate([
    (0, common_1.Get)('tests/:testId/monitoring'),
    __param(0, (0, common_1.Param)('testId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ABTestingController.prototype, "getTestMonitoring", null);
__decorate([
    (0, common_1.Get)('tests/:testId/analytics'),
    __param(0, (0, common_1.Param)('testId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ABTestingController.prototype, "getTestAnalytics", null);
__decorate([
    (0, common_1.Get)('tests/active'),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ABTestingController.prototype, "getActiveTests", null);
__decorate([
    (0, common_1.Get)('tests/:testId/trends'),
    __param(0, (0, common_1.Param)('testId')),
    __param(1, (0, common_1.Query)('days')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Number]),
    __metadata("design:returntype", Promise)
], ABTestingController.prototype, "getTestTrends", null);
__decorate([
    (0, common_1.Get)('tests/:testId/recommendations'),
    __param(0, (0, common_1.Param)('testId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ABTestingController.prototype, "getTestRecommendations", null);
__decorate([
    (0, common_1.Put)('tests/:testId/pause'),
    __param(0, (0, common_1.Param)('testId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], ABTestingController.prototype, "pauseTest", null);
__decorate([
    (0, common_1.Put)('tests/:testId/resume'),
    __param(0, (0, common_1.Param)('testId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ABTestingController.prototype, "resumeTest", null);
__decorate([
    (0, common_1.Get)('tests/:testId/summary'),
    __param(0, (0, common_1.Param)('testId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ABTestingController.prototype, "getTestSummary", null);
__decorate([
    (0, common_1.Get)('tests/:testId/export'),
    __param(0, (0, common_1.Param)('testId')),
    __param(1, (0, common_1.Query)('format')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], ABTestingController.prototype, "exportTestResults", null);
exports.ABTestingController = ABTestingController = __decorate([
    (0, common_1.Controller)('ai/ab-testing'),
    (0, common_1.UseGuards)(auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [ab_testing_service_1.ABTestingService])
], ABTestingController);
//# sourceMappingURL=ab-testing.controller.js.map