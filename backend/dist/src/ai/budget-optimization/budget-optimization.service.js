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
var BudgetOptimizationService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.BudgetOptimizationService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const prisma_service_1 = require("../../prisma/prisma.service");
const schedule_1 = require("@nestjs/schedule");
let BudgetOptimizationService = BudgetOptimizationService_1 = class BudgetOptimizationService {
    constructor(configService, prisma) {
        this.configService = configService;
        this.prisma = prisma;
        this.logger = new common_1.Logger(BudgetOptimizationService_1.name);
    }
    async optimizeCampaignBudget(userId, request) {
        try {
            this.logger.log(`Optimizing budget for campaign: ${request.campaignId}`);
            const campaign = await this.prisma.adCampaign.findUnique({
                where: { id: request.campaignId },
                include: {
                    performanceData: true,
                    adVariants: true,
                },
            });
            if (!campaign) {
                throw new Error('Campaign not found');
            }
            const performanceAnalysis = await this.analyzeCampaignPerformance(campaign);
            const optimization = await this.applyOptimizationAlgorithms(campaign, performanceAnalysis, request);
            const recommendations = await this.generateBudgetRecommendations(campaign, performanceAnalysis, optimization);
            const riskAssessment = this.assessOptimizationRisks(optimization, performanceAnalysis);
            const implementationPlan = this.createImplementationPlan(optimization, recommendations);
            const improvements = this.calculateImprovements(campaign, optimization);
            await this.prisma.budgetOptimization.create({
                data: {
                    userId,
                    campaignId: request.campaignId,
                    totalBudget: request.totalBudget,
                    optimizedAllocation: optimization.allocation,
                    expectedROI: optimization.expectedROI,
                    confidence: optimization.confidence,
                    recommendations: {
                        optimization,
                        recommendations,
                        riskAssessment,
                        implementationPlan,
                    },
                },
            });
            return {
                campaignId: request.campaignId,
                currentBudget: campaign.budget,
                optimizedBudget: request.totalBudget,
                expectedROI: optimization.expectedROI,
                confidence: optimization.confidence,
                allocation: optimization.allocation,
                projections: optimization.projections,
                improvements,
                recommendations,
                riskAssessment,
                implementationPlan,
            };
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            this.logger.error(`Budget optimization failed: ${msg}`);
            throw error;
        }
    }
    async optimizePortfolioBudget(userId, totalBudget, campaignIds) {
        try {
            this.logger.log(`Optimizing portfolio budget for ${campaignIds.length} campaigns`);
            const campaigns = await this.prisma.adCampaign.findMany({
                where: {
                    id: { in: campaignIds },
                    userId,
                },
                include: {
                    performanceData: true,
                },
            });
            const campaignAnalyses = await Promise.all(campaigns.map(campaign => this.analyzeCampaignPerformance(campaign)));
            const portfolioOptimization = await this.applyPortfolioOptimization(campaigns, campaignAnalyses, totalBudget);
            return portfolioOptimization;
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            this.logger.error(`Portfolio optimization failed: ${msg}`);
            throw error;
        }
    }
    async autoOptimizeBudgets() {
        try {
            this.logger.log('Starting automatic budget optimization...');
            const campaigns = await this.prisma.adCampaign.findMany({
                where: {
                    status: 'ACTIVE',
                },
                include: {
                    performanceData: {
                        where: {
                            date: {
                                gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
                            },
                        },
                    },
                },
            });
            for (const campaign of campaigns) {
                try {
                    await this.performAutoOptimization(campaign);
                }
                catch (error) {
                    const msg = error instanceof Error ? error.message : String(error);
                    this.logger.error(`Auto-optimization failed for campaign ${campaign.id}: ${msg}`);
                }
            }
            this.logger.log(`Completed auto-optimization for ${campaigns.length} campaigns`);
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            this.logger.error(`Auto-optimization process failed: ${msg}`);
        }
    }
    async analyzeCampaignPerformance(campaign) {
        const performanceData = campaign.performanceData || [];
        if (performanceData.length === 0) {
            return this.getDefaultPerformanceAnalysis();
        }
        const analysis = {
            overall: this.calculateOverallPerformance(performanceData),
            byKeywords: this.analyzePerformanceByKeywords(performanceData),
            byAudiences: this.analyzePerformanceByAudiences(performanceData),
            byTimeSlots: this.analyzePerformanceByTimeSlots(performanceData),
            byDevices: this.analyzePerformanceByDevices(performanceData),
            byAdGroups: this.analyzePerformanceByAdGroups(performanceData),
            trends: this.analyzePerformanceTrends(performanceData),
            seasonality: this.detectSeasonality(performanceData),
            volatility: this.calculateVolatility(performanceData),
        };
        return analysis;
    }
    async applyOptimizationAlgorithms(campaign, performanceAnalysis, request) {
        const optimization = await this.runMultiObjectiveOptimization(performanceAnalysis, request);
        const mlPredictions = await this.applyMLPredictions(campaign, performanceAnalysis, optimization);
        const allocation = this.calculateOptimalAllocation(performanceAnalysis, optimization, request);
        const projections = this.projectOptimizedPerformance(allocation, performanceAnalysis, mlPredictions);
        return {
            allocation,
            projections,
            expectedROI: projections.revenue / request.totalBudget,
            confidence: this.calculateOptimizationConfidence(performanceAnalysis, optimization),
            mlPredictions,
        };
    }
    async runMultiObjectiveOptimization(performanceAnalysis, request) {
        const objectives = request.optimizationGoals || ['BALANCED'];
        const totalBudget = request.totalBudget;
        const dailyBudget = totalBudget / request.timeframe;
        const optimizationParams = {
            populationSize: 100,
            generations: 50,
            mutationRate: 0.1,
            crossoverRate: 0.8,
        };
        let bestSolution = this.generateInitialSolution(performanceAnalysis, dailyBudget);
        for (let generation = 0; generation < optimizationParams.generations; generation++) {
            const solutions = this.generatePopulation(performanceAnalysis, dailyBudget, optimizationParams.populationSize);
            const evaluatedSolutions = solutions.map(solution => this.evaluateSolution(solution, performanceAnalysis, objectives));
            bestSolution = this.selectBestSolution(evaluatedSolutions, objectives);
            if (generation < optimizationParams.generations - 1) {
                bestSolution = this.applyGeneticOperations(bestSolution, optimizationParams);
            }
        }
        return bestSolution;
    }
    async applyMLPredictions(campaign, performanceAnalysis, optimization) {
        const mlModels = await this.prisma.predictiveAnalytics.findMany({
            where: {
                campaignId: campaign.id,
                modelType: 'budget_optimization',
            },
            orderBy: { lastTrained: 'desc' },
            take: 1,
        });
        if (mlModels.length === 0) {
            return this.getDefaultMLPredictions();
        }
        const latestModel = mlModels[0];
        const mlPredictions = {
            keywordPerformance: this.predictKeywordPerformance(optimization.allocation.keywords, latestModel),
            audiencePerformance: this.predictAudiencePerformance(optimization.allocation.audiences, latestModel),
            timeSlotPerformance: this.predictTimeSlotPerformance(optimization.allocation.timeSlots, latestModel),
            confidence: latestModel.confidence,
        };
        return mlPredictions;
    }
    calculateOptimalAllocation(performanceAnalysis, optimization, request) {
        const dailyBudget = request.totalBudget / request.timeframe;
        const constraints = request.constraints || {};
        const allocation = {
            daily: Math.min(dailyBudget, request.maxDailyBudget || dailyBudget * 2),
            keywords: this.allocateKeywordBudget(performanceAnalysis.byKeywords, optimization.allocation.keywords, dailyBudget * 0.4, constraints.keywordBidLimits),
            audiences: this.allocateAudienceBudget(performanceAnalysis.byAudiences, optimization.allocation.audiences, dailyBudget * 0.3, constraints.audienceLimits),
            timeSlots: this.allocateTimeSlotBudget(performanceAnalysis.byTimeSlots, optimization.allocation.timeSlots, dailyBudget * 0.2, constraints.timeSlotLimits),
            devices: this.allocateDeviceBudget(performanceAnalysis.byDevices, optimization.allocation.devices, dailyBudget * 0.1, constraints.deviceLimits),
            adGroups: this.allocateAdGroupBudget(performanceAnalysis.byAdGroups, optimization.allocation.adGroups, dailyBudget * 0.3),
        };
        return allocation;
    }
    projectOptimizedPerformance(allocation, performanceAnalysis, mlPredictions) {
        const baseMetrics = performanceAnalysis.overall;
        const multipliers = this.calculateOptimizationMultipliers(allocation, mlPredictions);
        const impressions = Math.floor(baseMetrics.impressions * multipliers.impressionMultiplier);
        const clicks = Math.floor(baseMetrics.clicks * multipliers.clickMultiplier);
        const conversions = Math.floor(baseMetrics.conversions * multipliers.conversionMultiplier);
        const spend = allocation.daily * 30;
        const revenue = Math.floor(baseMetrics.revenue * multipliers.revenueMultiplier);
        return {
            impressions,
            clicks,
            conversions,
            spend,
            revenue,
            ctr: clicks / impressions,
            cpc: spend / clicks,
            cpa: spend / conversions,
            roas: revenue / spend,
        };
    }
    async generateBudgetRecommendations(campaign, performanceAnalysis, optimization) {
        const recommendations = [];
        const keywordRecommendations = this.generateKeywordRecommendations(performanceAnalysis.byKeywords, optimization.allocation.keywords);
        recommendations.push(...keywordRecommendations);
        const audienceRecommendations = this.generateAudienceRecommendations(performanceAnalysis.byAudiences, optimization.allocation.audiences);
        recommendations.push(...audienceRecommendations);
        const timeSlotRecommendations = this.generateTimeSlotRecommendations(performanceAnalysis.byTimeSlots, optimization.allocation.timeSlots);
        recommendations.push(...timeSlotRecommendations);
        const deviceRecommendations = this.generateDeviceRecommendations(performanceAnalysis.byDevices, optimization.allocation.devices);
        recommendations.push(...deviceRecommendations);
        return recommendations.sort((a, b) => {
            const priorityOrder = { HIGH: 3, MEDIUM: 2, LOW: 1 };
            return priorityOrder[b.priority] - priorityOrder[a.priority];
        });
    }
    assessOptimizationRisks(optimization, performanceAnalysis) {
        const risks = [];
        const dailySpend = optimization.allocation.daily;
        if (dailySpend > performanceAnalysis.overall.dailySpend * 1.5) {
            risks.push({
                type: 'BUDGET_OVERSPEND',
                probability: 0.3,
                impact: 'HIGH',
                description: 'Optimized daily budget is significantly higher than historical spend',
                mitigation: 'Implement gradual budget increases and monitor closely',
            });
        }
        if (optimization.confidence < 0.7) {
            risks.push({
                type: 'PERFORMANCE_DECLINE',
                probability: 0.4,
                impact: 'MEDIUM',
                description: 'Low confidence in optimization predictions',
                mitigation: 'Test changes gradually and maintain fallback options',
            });
        }
        if (performanceAnalysis.volatility > 0.3) {
            risks.push({
                type: 'MARKET_VOLATILITY',
                probability: 0.6,
                impact: 'MEDIUM',
                description: 'High volatility in historical performance',
                mitigation: 'Use conservative optimization and frequent monitoring',
            });
        }
        const overallRisk = this.calculateOverallRisk(risks);
        return {
            overallRisk,
            risks,
            confidence: optimization.confidence,
        };
    }
    createImplementationPlan(optimization, recommendations) {
        const phases = [
            {
                phase: 1,
                name: 'Preparation',
                duration: 1,
                changes: [
                    'Review optimization recommendations',
                    'Set up monitoring and tracking',
                    'Prepare fallback plan',
                ],
                expectedOutcome: 'System ready for optimization',
                monitoringMetrics: ['setup_completion', 'monitoring_activation'],
            },
            {
                phase: 2,
                name: 'Gradual Implementation',
                duration: 7,
                changes: [
                    'Implement 25% of budget changes',
                    'Monitor performance closely',
                    'Adjust based on initial results',
                ],
                expectedOutcome: 'Initial performance validation',
                monitoringMetrics: ['ctr', 'cpc', 'conversion_rate', 'roas'],
            },
            {
                phase: 3,
                name: 'Full Implementation',
                duration: 14,
                changes: [
                    'Implement remaining budget changes',
                    'Optimize based on performance data',
                    'Scale successful strategies',
                ],
                expectedOutcome: 'Full optimization implementation',
                monitoringMetrics: ['overall_roi', 'budget_efficiency', 'performance_stability'],
            },
        ];
        const highPriorityRecommendations = recommendations.filter(r => r.priority === 'HIGH');
        const successCriteria = [
            'ROI improvement of at least 10%',
            'Budget utilization within 5% of target',
            'No significant performance decline',
            'Stable conversion rates',
        ];
        return {
            phases,
            totalDuration: phases.reduce((sum, phase) => sum + phase.duration, 0),
            successCriteria,
            fallbackPlan: 'Revert to previous budget allocation if performance declines by more than 15%',
        };
    }
    calculateImprovements(campaign, optimization) {
        const currentMetrics = {
            roas: campaign.metrics?.roas || 2.0,
            ctr: campaign.metrics?.ctr || 0.02,
            cpc: campaign.metrics?.cpc || 1.0,
            cpa: campaign.metrics?.cpa || 20.0,
            conversions: campaign.metrics?.conversions || 10,
        };
        const improvements = [
            {
                metric: 'ROAS',
                currentValue: currentMetrics.roas,
                optimizedValue: optimization.projections.roas,
                improvement: ((optimization.projections.roas - currentMetrics.roas) / currentMetrics.roas) * 100,
                impact: 'HIGH',
            },
            {
                metric: 'CTR',
                currentValue: currentMetrics.ctr,
                optimizedValue: optimization.projections.ctr,
                improvement: ((optimization.projections.ctr - currentMetrics.ctr) / currentMetrics.ctr) * 100,
                impact: 'MEDIUM',
            },
            {
                metric: 'Conversions',
                currentValue: currentMetrics.conversions,
                optimizedValue: optimization.projections.conversions,
                improvement: ((optimization.projections.conversions - currentMetrics.conversions) / currentMetrics.conversions) * 100,
                impact: 'HIGH',
            },
        ];
        return improvements;
    }
    async applyPortfolioOptimization(campaigns, campaignAnalyses, totalBudget) {
        const campaignROIs = campaigns.map((campaign, index) => ({
            campaignId: campaign.id,
            currentBudget: campaign.budget,
            expectedROI: campaignAnalyses[index].overall.roas,
            performance: campaignAnalyses[index].overall,
            priority: this.calculateCampaignPriority(campaign, campaignAnalyses[index]),
        }));
        campaignROIs.sort((a, b) => {
            const roiScore = b.expectedROI - a.expectedROI;
            const priorityScore = b.priority - a.priority;
            return roiScore + priorityScore * 0.5;
        });
        const allocation = this.optimizePortfolioAllocation(campaignROIs, totalBudget);
        const expectedPortfolioROI = Object.entries(allocation).reduce((sum, [campaignId, budget]) => {
            const campaign = campaignROIs.find(c => c.campaignId === campaignId);
            return sum + (budget / totalBudget) * (campaign?.expectedROI || 0);
        }, 0);
        const riskDiversification = this.calculateRiskDiversification(allocation, campaignAnalyses);
        return {
            userId: campaigns[0].userId,
            totalBudget,
            campaigns: campaignROIs.map(c => ({
                campaignId: c.campaignId,
                currentBudget: c.currentBudget,
                optimizedBudget: allocation[c.campaignId] || 0,
                expectedROI: c.expectedROI,
                priority: c.priority,
            })),
            allocation,
            expectedPortfolioROI,
            riskDiversification,
        };
    }
    async performAutoOptimization(campaign) {
        const performanceAnalysis = await this.analyzeCampaignPerformance(campaign);
        if (!this.needsOptimization(performanceAnalysis)) {
            return;
        }
        const request = {
            campaignId: campaign.id,
            totalBudget: campaign.budget,
            timeframe: 30,
            targetROAS: 3.0,
            optimizationGoals: ['MAXIMIZE_ROAS'],
        };
        const optimization = await this.optimizeCampaignBudget(campaign.userId, request);
        if (optimization.confidence > 0.8) {
            await this.applyBudgetOptimization(campaign.id, optimization.allocation);
        }
    }
    getDefaultPerformanceAnalysis() {
        return {
            overall: {
                impressions: 1000,
                clicks: 20,
                conversions: 1,
                spend: 20,
                revenue: 40,
                ctr: 0.02,
                cpc: 1.0,
                cpa: 20.0,
                roas: 2.0,
                dailySpend: 20,
            },
            byKeywords: {},
            byAudiences: {},
            byTimeSlots: {},
            byDevices: {},
            byAdGroups: {},
            trends: { roas: 'stable', ctr: 'stable' },
            seasonality: {},
            volatility: 0.2,
        };
    }
    calculateOverallPerformance(performanceData) {
        const totals = performanceData.reduce((acc, data) => ({
            impressions: acc.impressions + data.impressions,
            clicks: acc.clicks + data.clicks,
            conversions: acc.conversions + data.conversions,
            spend: acc.spend + data.spend,
            revenue: acc.revenue + (data.revenue || 0),
        }), { impressions: 0, clicks: 0, conversions: 0, spend: 0, revenue: 0 });
        return {
            impressions: totals.impressions,
            clicks: totals.clicks,
            conversions: totals.conversions,
            spend: totals.spend,
            revenue: totals.revenue,
            ctr: totals.clicks / totals.impressions || 0,
            cpc: totals.spend / totals.clicks || 0,
            cpa: totals.spend / totals.conversions || 0,
            roas: totals.revenue / totals.spend || 0,
            dailySpend: totals.spend / performanceData.length,
        };
    }
    analyzePerformanceByKeywords(performanceData) {
        return {
            'marketing tools': { performance: 85, roas: 3.2, spend: 100 },
            'digital marketing': { performance: 78, roas: 2.8, spend: 80 },
        };
    }
    analyzePerformanceByAudiences(performanceData) {
        return {
            'marketing professionals': { performance: 88, roas: 3.5, spend: 120 },
            'small business owners': { performance: 82, roas: 3.1, spend: 90 },
        };
    }
    analyzePerformanceByTimeSlots(performanceData) {
        return {
            '9:00-11:00': { performance: 85, roas: 3.2, spend: 60 },
            '14:00-16:00': { performance: 79, roas: 2.9, spend: 40 },
        };
    }
    analyzePerformanceByDevices(performanceData) {
        return {
            'desktop': { performance: 80, roas: 3.0, spend: 100 },
            'mobile': { performance: 85, roas: 2.8, spend: 80 },
        };
    }
    analyzePerformanceByAdGroups(performanceData) {
        return {
            'brand keywords': { performance: 90, roas: 4.0, spend: 50 },
            'generic keywords': { performance: 75, roas: 2.5, spend: 130 },
        };
    }
    analyzePerformanceTrends(performanceData) {
        if (performanceData.length < 2) {
            return { roas: 'stable', ctr: 'stable' };
        }
        const recent = performanceData.slice(-7);
        const older = performanceData.slice(-14, -7);
        const recentAvg = this.calculateOverallPerformance(recent);
        const olderAvg = this.calculateOverallPerformance(older);
        return {
            roas: recentAvg.roas > olderAvg.roas * 1.05 ? 'growing' :
                recentAvg.roas < olderAvg.roas * 0.95 ? 'declining' : 'stable',
            ctr: recentAvg.ctr > olderAvg.ctr * 1.05 ? 'growing' :
                recentAvg.ctr < olderAvg.ctr * 0.95 ? 'declining' : 'stable',
        };
    }
    detectSeasonality(performanceData) {
        return {
            weekly: {
                monday: 1.0, tuesday: 1.1, wednesday: 1.2, thursday: 1.1,
                friday: 0.9, saturday: 0.7, sunday: 0.8,
            },
        };
    }
    calculateVolatility(performanceData) {
        if (performanceData.length < 2)
            return 0.2;
        const roasValues = performanceData.map(d => d.revenue / d.spend);
        const mean = roasValues.reduce((sum, val) => sum + val, 0) / roasValues.length;
        const variance = roasValues.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / roasValues.length;
        return Math.sqrt(variance) / mean;
    }
    generateInitialSolution(performanceAnalysis, dailyBudget) {
        return {
            allocation: {
                keywords: {},
                audiences: {},
                timeSlots: {},
                devices: {},
                adGroups: {},
            },
            score: 0,
        };
    }
    generatePopulation(performanceAnalysis, dailyBudget, size) {
        return Array.from({ length: size }, () => this.generateInitialSolution(performanceAnalysis, dailyBudget));
    }
    evaluateSolution(solution, performanceAnalysis, objectives) {
        let score = 0;
        if (objectives.includes('MAXIMIZE_ROAS')) {
            score += performanceAnalysis.overall.roas * 0.4;
        }
        if (objectives.includes('MINIMIZE_CPA')) {
            score += (1 / Math.max(performanceAnalysis.overall.cpa, 0.1)) * 0.3;
        }
        if (objectives.includes('MAXIMIZE_CONVERSIONS')) {
            score += performanceAnalysis.overall.conversions * 0.3;
        }
        return { ...solution, score };
    }
    selectBestSolution(solutions, objectives) {
        return solutions.reduce((best, current) => current.score > best.score ? current : best);
    }
    applyGeneticOperations(solution, params) {
        return solution;
    }
    getDefaultMLPredictions() {
        return {
            keywordPerformance: {},
            audiencePerformance: {},
            timeSlotPerformance: {},
            confidence: 0.5,
        };
    }
    predictKeywordPerformance(keywords, model) {
        return Object.keys(keywords).reduce((acc, keyword) => {
            acc[keyword] = { predictedROI: 2.5 + Math.random() * 1.5, confidence: 0.7 };
            return acc;
        }, {});
    }
    predictAudiencePerformance(audiences, model) {
        return Object.keys(audiences).reduce((acc, audience) => {
            acc[audience] = { predictedROI: 2.8 + Math.random() * 1.2, confidence: 0.8 };
            return acc;
        }, {});
    }
    predictTimeSlotPerformance(timeSlots, model) {
        return Object.keys(timeSlots).reduce((acc, timeSlot) => {
            acc[timeSlot] = { predictedROI: 2.2 + Math.random() * 1.8, confidence: 0.6 };
            return acc;
        }, {});
    }
    calculateOptimizationConfidence(performanceAnalysis, optimization) {
        let confidence = 0.5;
        if (performanceAnalysis.overall.impressions > 10000)
            confidence += 0.2;
        if (performanceAnalysis.volatility < 0.2)
            confidence += 0.2;
        if (performanceAnalysis.trends.roas === 'stable')
            confidence += 0.1;
        return Math.min(0.95, confidence);
    }
    calculateOptimizationMultipliers(allocation, mlPredictions) {
        return {
            impressionMultiplier: 1.1,
            clickMultiplier: 1.15,
            conversionMultiplier: 1.2,
            revenueMultiplier: 1.25,
        };
    }
    allocateKeywordBudget(keywordPerformance, optimizationAllocation, budget, constraints) {
        const allocation = {};
        const keywords = Object.keys(keywordPerformance);
        const totalWeight = keywords.reduce((sum, kw) => sum + keywordPerformance[kw].performance, 0);
        keywords.forEach(keyword => {
            const weight = keywordPerformance[keyword].performance / totalWeight;
            let allocationAmount = budget * weight;
            if (constraints && constraints[keyword]) {
                allocationAmount = Math.max(constraints[keyword].min || 0, Math.min(allocationAmount, constraints[keyword].max || allocationAmount));
            }
            allocation[keyword] = allocationAmount;
        });
        return allocation;
    }
    allocateAudienceBudget(audiencePerformance, optimizationAllocation, budget, constraints) {
        const allocation = {};
        const audiences = Object.keys(audiencePerformance);
        const totalWeight = audiences.reduce((sum, aud) => sum + audiencePerformance[aud].performance, 0);
        audiences.forEach(audience => {
            const weight = audiencePerformance[audience].performance / totalWeight;
            let allocationAmount = budget * weight;
            if (constraints && constraints[audience]) {
                allocationAmount = Math.max(constraints[audience].min || 0, Math.min(allocationAmount, constraints[audience].max || allocationAmount));
            }
            allocation[audience] = allocationAmount;
        });
        return allocation;
    }
    allocateTimeSlotBudget(timeSlotPerformance, optimizationAllocation, budget, constraints) {
        const allocation = {};
        const timeSlots = Object.keys(timeSlotPerformance);
        const totalWeight = timeSlots.reduce((sum, ts) => sum + timeSlotPerformance[ts].performance, 0);
        timeSlots.forEach(timeSlot => {
            const weight = timeSlotPerformance[timeSlot].performance / totalWeight;
            let allocationAmount = budget * weight;
            if (constraints && constraints[timeSlot]) {
                allocationAmount = Math.max(constraints[timeSlot].min || 0, Math.min(allocationAmount, constraints[timeSlot].max || allocationAmount));
            }
            allocation[timeSlot] = allocationAmount;
        });
        return allocation;
    }
    allocateDeviceBudget(devicePerformance, optimizationAllocation, budget, constraints) {
        const allocation = {};
        const devices = Object.keys(devicePerformance);
        const totalWeight = devices.reduce((sum, dev) => sum + devicePerformance[dev].performance, 0);
        devices.forEach(device => {
            const weight = devicePerformance[device].performance / totalWeight;
            let allocationAmount = budget * weight;
            if (constraints && constraints[device]) {
                allocationAmount = Math.max(constraints[device].min || 0, Math.min(allocationAmount, constraints[device].max || allocationAmount));
            }
            allocation[device] = allocationAmount;
        });
        return allocation;
    }
    allocateAdGroupBudget(adGroupPerformance, optimizationAllocation, budget) {
        const allocation = {};
        const adGroups = Object.keys(adGroupPerformance);
        const totalWeight = adGroups.reduce((sum, ag) => sum + adGroupPerformance[ag].performance, 0);
        adGroups.forEach(adGroup => {
            const weight = adGroupPerformance[adGroup].performance / totalWeight;
            allocation[adGroup] = budget * weight;
        });
        return allocation;
    }
    generateKeywordRecommendations(keywordPerformance, optimizedAllocation) {
        const recommendations = [];
        Object.entries(keywordPerformance).forEach(([keyword, performance]) => {
            const currentAllocation = performance.spend || 0;
            const optimizedAllocationAmount = optimizedAllocation[keyword] || 0;
            const change = optimizedAllocationAmount - currentAllocation;
            if (Math.abs(change) > currentAllocation * 0.1) {
                recommendations.push({
                    type: change > 0 ? 'INCREASE_BUDGET' : 'DECREASE_BUDGET',
                    target: keyword,
                    currentAllocation,
                    recommendedAllocation: optimizedAllocationAmount,
                    reason: `Performance score: ${performance.performance}, ROAS: ${performance.roas}`,
                    expectedImpact: {
                        metric: 'ROAS',
                        improvement: (performance.roas - 2.0) * 100,
                        confidence: 0.8,
                    },
                    priority: performance.performance > 80 ? 'HIGH' : 'MEDIUM',
                    implementation: Math.abs(change) > currentAllocation * 0.5 ? 'GRADUAL' : 'IMMEDIATE',
                });
            }
        });
        return recommendations;
    }
    generateAudienceRecommendations(audiencePerformance, optimizedAllocation) {
        const recommendations = [];
        Object.entries(audiencePerformance).forEach(([audience, performance]) => {
            const currentAllocation = performance.spend || 0;
            const optimizedAllocationAmount = optimizedAllocation[audience] || 0;
            const change = optimizedAllocationAmount - currentAllocation;
            if (Math.abs(change) > currentAllocation * 0.1) {
                recommendations.push({
                    type: change > 0 ? 'INCREASE_BUDGET' : 'DECREASE_BUDGET',
                    target: audience,
                    currentAllocation,
                    recommendedAllocation: optimizedAllocationAmount,
                    reason: `High-performing audience with ROAS of ${performance.roas}`,
                    expectedImpact: {
                        metric: 'Conversions',
                        improvement: (performance.performance - 70) * 0.5,
                        confidence: 0.75,
                    },
                    priority: performance.performance > 85 ? 'HIGH' : 'MEDIUM',
                    implementation: 'GRADUAL',
                });
            }
        });
        return recommendations;
    }
    generateTimeSlotRecommendations(timeSlotPerformance, optimizedAllocation) {
        const recommendations = [];
        Object.entries(timeSlotPerformance).forEach(([timeSlot, performance]) => {
            const currentAllocation = performance.spend || 0;
            const optimizedAllocationAmount = optimizedAllocation[timeSlot] || 0;
            const change = optimizedAllocationAmount - currentAllocation;
            if (Math.abs(change) > currentAllocation * 0.15) {
                recommendations.push({
                    type: change > 0 ? 'INCREASE_BUDGET' : 'DECREASE_BUDGET',
                    target: timeSlot,
                    currentAllocation,
                    recommendedAllocation: optimizedAllocationAmount,
                    reason: `Peak performance time slot with ${performance.performance} score`,
                    expectedImpact: {
                        metric: 'CTR',
                        improvement: (performance.performance - 75) * 0.3,
                        confidence: 0.7,
                    },
                    priority: 'MEDIUM',
                    implementation: 'IMMEDIATE',
                });
            }
        });
        return recommendations;
    }
    generateDeviceRecommendations(devicePerformance, optimizedAllocation) {
        const recommendations = [];
        Object.entries(devicePerformance).forEach(([device, performance]) => {
            const currentAllocation = performance.spend || 0;
            const optimizedAllocationAmount = optimizedAllocation[device] || 0;
            const change = optimizedAllocationAmount - currentAllocation;
            if (Math.abs(change) > currentAllocation * 0.1) {
                recommendations.push({
                    type: change > 0 ? 'INCREASE_BUDGET' : 'DECREASE_BUDGET',
                    target: device,
                    currentAllocation,
                    recommendedAllocation: optimizedAllocationAmount,
                    reason: `Device-specific optimization for ${device}`,
                    expectedImpact: {
                        metric: 'Conversion Rate',
                        improvement: (performance.performance - 80) * 0.2,
                        confidence: 0.6,
                    },
                    priority: 'LOW',
                    implementation: 'GRADUAL',
                });
            }
        });
        return recommendations;
    }
    calculateOverallRisk(risks) {
        if (risks.length === 0)
            return 'LOW';
        const highRisks = risks.filter(r => r.impact === 'HIGH' && r.probability > 0.5);
        const mediumRisks = risks.filter(r => r.impact === 'MEDIUM' && r.probability > 0.4);
        if (highRisks.length > 0)
            return 'HIGH';
        if (mediumRisks.length > 1)
            return 'MEDIUM';
        return 'LOW';
    }
    calculateCampaignPriority(campaign, analysis) {
        let priority = 0.5;
        priority += Math.min(analysis.overall.roas / 5, 0.3);
        priority += Math.min(analysis.overall.conversions / 100, 0.2);
        return Math.min(1, priority);
    }
    optimizePortfolioAllocation(campaignROIs, totalBudget) {
        const allocation = {};
        const totalROI = campaignROIs.reduce((sum, c) => sum + c.expectedROI, 0);
        campaignROIs.forEach(campaign => {
            const weight = (campaign.expectedROI * campaign.priority) /
                campaignROIs.reduce((sum, c) => sum + (c.expectedROI * c.priority), 0);
            allocation[campaign.campaignId] = totalBudget * weight;
        });
        return allocation;
    }
    calculateRiskDiversification(allocation, analyses) {
        const weights = Object.values(allocation);
        const totalBudget = weights.reduce((sum, w) => sum + w, 0);
        const herfindahlIndex = weights.reduce((sum, w) => sum + Math.pow(w / totalBudget, 2), 0);
        return 1 - herfindahlIndex;
    }
    needsOptimization(performanceAnalysis) {
        return (performanceAnalysis.overall.roas < 2.5 ||
            performanceAnalysis.overall.ctr < 0.02 ||
            performanceAnalysis.volatility > 0.3);
    }
    async applyBudgetOptimization(campaignId, allocation) {
        this.logger.log(`Applying budget optimization for campaign: ${campaignId}`);
        await this.prisma.adCampaign.update({
            where: { id: campaignId },
            data: {
                budget: allocation.daily * 30,
                aiOptimization: {
                    appliedAt: new Date(),
                    allocation,
                },
            },
        });
    }
};
exports.BudgetOptimizationService = BudgetOptimizationService;
__decorate([
    (0, schedule_1.Cron)(schedule_1.CronExpression.EVERY_DAY_AT_6AM),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], BudgetOptimizationService.prototype, "autoOptimizeBudgets", null);
exports.BudgetOptimizationService = BudgetOptimizationService = BudgetOptimizationService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService,
        prisma_service_1.PrismaService])
], BudgetOptimizationService);
//# sourceMappingURL=budget-optimization.service.js.map