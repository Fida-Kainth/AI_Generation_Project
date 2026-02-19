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
exports.BudgetOptimizationController = void 0;
const common_1 = require("@nestjs/common");
const auth_guard_1 = require("../../auth/auth.guard");
const budget_optimization_service_1 = require("./budget-optimization.service");
let BudgetOptimizationController = class BudgetOptimizationController {
    constructor(budgetOptimizationService) {
        this.budgetOptimizationService = budgetOptimizationService;
    }
    async optimizeCampaignBudget(req, request) {
        return this.budgetOptimizationService.optimizeCampaignBudget(req.user.id, request);
    }
    async optimizePortfolioBudget(req, body) {
        return this.budgetOptimizationService.optimizePortfolioBudget(req.user.id, body.totalBudget, body.campaignIds);
    }
    async getOptimizationHistory(req, campaignId, page = 1, limit = 10) {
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
    async getOptimizationResult(optimizationId) {
        return {
            optimizationId,
            status: 'completed',
            results: {},
            applied: false,
        };
    }
    async applyOptimization(optimizationId, req) {
        return;
    }
    async getBudgetRecommendations(campaignId, budget, timeframe = 30) {
        return {
            campaignId,
            recommendations: [
                {
                    type: 'INCREASE_BUDGET',
                    target: 'marketing tools',
                    currentAllocation: 100,
                    recommendedAllocation: 150,
                    reason: 'High-performing keyword with 3.2 ROAS',
                    expectedImpact: {
                        metric: 'ROAS',
                        improvement: 25,
                        confidence: 0.8,
                    },
                    priority: 'HIGH',
                    implementation: 'IMMEDIATE',
                },
                {
                    type: 'DECREASE_BUDGET',
                    target: 'free marketing tools',
                    currentAllocation: 80,
                    recommendedAllocation: 50,
                    reason: 'Low conversion rate, high cost',
                    expectedImpact: {
                        metric: 'CPA',
                        improvement: -30,
                        confidence: 0.9,
                    },
                    priority: 'MEDIUM',
                    implementation: 'GRADUAL',
                },
            ],
            riskAssessment: {
                overallRisk: 'LOW',
                risks: [
                    {
                        type: 'BUDGET_OVERSPEND',
                        probability: 0.2,
                        impact: 'MEDIUM',
                        description: 'Small risk of overspending with increased allocation',
                        mitigation: 'Monitor daily spend closely',
                    },
                ],
                confidence: 0.85,
            },
            implementationPlan: {
                phases: [
                    {
                        phase: 1,
                        name: 'Preparation',
                        duration: 1,
                        changes: ['Review recommendations', 'Set up monitoring'],
                        expectedOutcome: 'System ready',
                        monitoringMetrics: ['setup_completion'],
                    },
                    {
                        phase: 2,
                        name: 'Gradual Implementation',
                        duration: 7,
                        changes: ['Implement 25% of changes', 'Monitor performance'],
                        expectedOutcome: 'Initial validation',
                        monitoringMetrics: ['ctr', 'cpc', 'roas'],
                    },
                ],
                totalDuration: 8,
                successCriteria: ['ROI improvement > 10%', 'No performance decline'],
                fallbackPlan: 'Revert to previous allocation if needed',
            },
        };
    }
    async getPerformanceAnalysis(campaignId, days = 30) {
        return {
            campaignId,
            timeframe: `${days} days`,
            currentPerformance: {
                totalSpend: 1500,
                totalRevenue: 4500,
                roas: 3.0,
                ctr: 0.035,
                cpc: 1.2,
                cpa: 15.0,
                conversions: 100,
            },
            budgetEfficiency: {
                dailyAverage: 50,
                utilizationRate: 0.95,
                wastePercentage: 0.05,
                efficiencyScore: 85,
            },
            allocationBreakdown: {
                keywords: {
                    'marketing tools': { allocation: 600, performance: 85, roas: 3.2 },
                    'digital marketing': { allocation: 400, performance: 78, roas: 2.8 },
                    'free marketing tools': { allocation: 300, performance: 45, roas: 1.8 },
                },
                audiences: {
                    'marketing professionals': { allocation: 800, performance: 88, roas: 3.5 },
                    'small business owners': { allocation: 500, performance: 82, roas: 3.1 },
                },
                timeSlots: {
                    '9:00-11:00': { allocation: 400, performance: 85, roas: 3.2 },
                    '14:00-16:00': { allocation: 300, performance: 79, roas: 2.9 },
                    '18:00-20:00': { allocation: 200, performance: 65, roas: 2.3 },
                },
            },
            optimizationOpportunities: [
                {
                    dimension: 'keywords',
                    opportunity: 'Increase budget for "marketing tools" keyword',
                    expectedImpact: '15-20% ROAS improvement',
                    confidence: 0.85,
                },
                {
                    dimension: 'timeSlots',
                    opportunity: 'Reduce budget for evening hours',
                    expectedImpact: '10-15% cost reduction',
                    confidence: 0.78,
                },
            ],
        };
    }
    async getBudgetTrends(campaignId, period = '30d') {
        return {
            campaignId,
            period,
            trends: {
                spend: Array.from({ length: 30 }, (_, i) => ({
                    date: new Date(Date.now() - (29 - i) * 24 * 60 * 60 * 1000),
                    value: 45 + Math.random() * 10,
                })),
                revenue: Array.from({ length: 30 }, (_, i) => ({
                    date: new Date(Date.now() - (29 - i) * 24 * 60 * 60 * 1000),
                    value: 135 + Math.random() * 30,
                })),
                roas: Array.from({ length: 30 }, (_, i) => ({
                    date: new Date(Date.now() - (29 - i) * 24 * 60 * 60 * 1000),
                    value: 2.8 + Math.random() * 0.4,
                })),
            },
            insights: [
                'Spend has been consistent over the past 30 days',
                'Revenue shows upward trend with some volatility',
                'ROAS remains stable around 3.0',
            ],
        };
    }
    async getBudgetAlerts(req) {
        return {
            alerts: [
                {
                    type: 'BUDGET_EXHAUSTED',
                    campaignId: 'campaign_1',
                    message: 'Campaign budget will be exhausted in 2 days',
                    severity: 'HIGH',
                    timestamp: new Date(),
                },
                {
                    type: 'PERFORMANCE_DECLINE',
                    campaignId: 'campaign_2',
                    message: 'ROAS has declined by 20% in the last 3 days',
                    severity: 'MEDIUM',
                    timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000),
                },
            ],
        };
    }
    async setBudgetAlerts(req, body) {
        return;
    }
    async getOptimizationInsights(req) {
        return {
            insights: [
                {
                    type: 'EFFICIENCY',
                    message: 'Your campaigns show 15% budget efficiency improvement potential',
                    impact: 'HIGH',
                    confidence: 0.85,
                },
                {
                    type: 'ALLOCATION',
                    message: 'Redistributing 20% of budget to top-performing keywords could increase ROAS by 25%',
                    impact: 'HIGH',
                    confidence: 0.78,
                },
                {
                    type: 'TIMING',
                    message: 'Adjusting ad schedule could reduce CPA by 12%',
                    impact: 'MEDIUM',
                    confidence: 0.72,
                },
            ],
            recommendations: [
                'Focus budget on high-ROAS keywords',
                'Implement time-based bid adjustments',
                'Consider audience expansion for top performers',
            ],
        };
    }
    async getPortfolioPerformance(req) {
        return {
            totalBudget: 10000,
            totalSpend: 8500,
            totalRevenue: 25500,
            portfolioROAS: 3.0,
            campaigns: [
                {
                    campaignId: 'campaign_1',
                    name: 'Marketing Tools Campaign',
                    budget: 3000,
                    spend: 2500,
                    revenue: 8000,
                    roas: 3.2,
                    performance: 'EXCELLENT',
                },
                {
                    campaignId: 'campaign_2',
                    name: 'Digital Marketing Campaign',
                    budget: 4000,
                    spend: 3500,
                    revenue: 9500,
                    roas: 2.7,
                    performance: 'GOOD',
                },
                {
                    campaignId: 'campaign_3',
                    name: 'SEO Services Campaign',
                    budget: 3000,
                    spend: 2500,
                    revenue: 8000,
                    roas: 3.2,
                    performance: 'EXCELLENT',
                },
            ],
            optimizationOpportunities: [
                {
                    action: 'INCREASE_BUDGET',
                    campaignId: 'campaign_1',
                    amount: 1000,
                    expectedROI: 3.5,
                    reason: 'Consistently high performance',
                },
                {
                    action: 'OPTIMIZE_TARGETING',
                    campaignId: 'campaign_2',
                    amount: 0,
                    expectedROI: 3.0,
                    reason: 'Audience targeting needs refinement',
                },
            ],
        };
    }
};
exports.BudgetOptimizationController = BudgetOptimizationController;
__decorate([
    (0, common_1.Post)('campaigns/optimize'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], BudgetOptimizationController.prototype, "optimizeCampaignBudget", null);
__decorate([
    (0, common_1.Post)('portfolio/optimize'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], BudgetOptimizationController.prototype, "optimizePortfolioBudget", null);
__decorate([
    (0, common_1.Get)('optimizations'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Query)('campaignId')),
    __param(2, (0, common_1.Query)('page')),
    __param(3, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Number, Number]),
    __metadata("design:returntype", Promise)
], BudgetOptimizationController.prototype, "getOptimizationHistory", null);
__decorate([
    (0, common_1.Get)('optimizations/:optimizationId'),
    __param(0, (0, common_1.Param)('optimizationId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], BudgetOptimizationController.prototype, "getOptimizationResult", null);
__decorate([
    (0, common_1.Post)('optimizations/:optimizationId/apply'),
    __param(0, (0, common_1.Param)('optimizationId')),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], BudgetOptimizationController.prototype, "applyOptimization", null);
__decorate([
    (0, common_1.Get)('campaigns/:campaignId/recommendations'),
    __param(0, (0, common_1.Param)('campaignId')),
    __param(1, (0, common_1.Query)('budget')),
    __param(2, (0, common_1.Query)('timeframe')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Number, Number]),
    __metadata("design:returntype", Promise)
], BudgetOptimizationController.prototype, "getBudgetRecommendations", null);
__decorate([
    (0, common_1.Get)('campaigns/:campaignId/performance-analysis'),
    __param(0, (0, common_1.Param)('campaignId')),
    __param(1, (0, common_1.Query)('days')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Number]),
    __metadata("design:returntype", Promise)
], BudgetOptimizationController.prototype, "getPerformanceAnalysis", null);
__decorate([
    (0, common_1.Get)('campaigns/:campaignId/budget-trends'),
    __param(0, (0, common_1.Param)('campaignId')),
    __param(1, (0, common_1.Query)('period')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], BudgetOptimizationController.prototype, "getBudgetTrends", null);
__decorate([
    (0, common_1.Get)('alerts'),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BudgetOptimizationController.prototype, "getBudgetAlerts", null);
__decorate([
    (0, common_1.Post)('alerts'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], BudgetOptimizationController.prototype, "setBudgetAlerts", null);
__decorate([
    (0, common_1.Get)('insights'),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BudgetOptimizationController.prototype, "getOptimizationInsights", null);
__decorate([
    (0, common_1.Get)('portfolio/performance'),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BudgetOptimizationController.prototype, "getPortfolioPerformance", null);
exports.BudgetOptimizationController = BudgetOptimizationController = __decorate([
    (0, common_1.Controller)('ai/budget-optimization'),
    (0, common_1.UseGuards)(auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [budget_optimization_service_1.BudgetOptimizationService])
], BudgetOptimizationController);
//# sourceMappingURL=budget-optimization.controller.js.map