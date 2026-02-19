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
var PredictiveAnalyticsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.PredictiveAnalyticsService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const prisma_service_1 = require("../../prisma/prisma.service");
const openai_1 = require("openai");
let PredictiveAnalyticsService = PredictiveAnalyticsService_1 = class PredictiveAnalyticsService {
    constructor(configService, prisma) {
        this.configService = configService;
        this.prisma = prisma;
        this.logger = new common_1.Logger(PredictiveAnalyticsService_1.name);
        const apiKey = this.configService.get('OPENAI_API_KEY');
        if (apiKey) {
            this.openai = new openai_1.OpenAI({ apiKey });
        }
        else {
            this.openai = null;
        }
    }
    async predictCampaignPerformance(userId, campaignId, timeHorizon = 30) {
        try {
            this.logger.log(`Predicting performance for campaign: ${campaignId} over ${timeHorizon} days`);
            const campaign = await this.prisma.adCampaign.findUnique({
                where: { id: campaignId },
                include: {
                    performanceData: true,
                    adVariants: true,
                },
            });
            if (!campaign) {
                throw new Error('Campaign not found');
            }
            const historicalAnalysis = this.analyzeHistoricalPerformance(campaign.performanceData);
            const predictions = await this.applyMLPredictionModels(campaign, historicalAnalysis, timeHorizon);
            const insights = await this.generatePerformanceInsights(campaign, predictions);
            await this.prisma.predictiveAnalytics.create({
                data: {
                    userId,
                    campaignId,
                    modelType: 'performance_prediction',
                    inputData: {
                        campaign: campaign,
                        historicalAnalysis,
                        timeHorizon,
                    },
                    predictions: {
                        predictions,
                        insights,
                    },
                    confidence: predictions.confidence,
                    trainingDataSize: campaign.performanceData.length,
                    lastTrained: new Date(),
                },
            });
            return predictions;
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            this.logger.error(`Performance prediction failed: ${msg}`);
            throw error;
        }
    }
    async predictAudiencePerformance(userId, campaignId, targetAudience) {
        try {
            this.logger.log(`Predicting audience performance for campaign: ${campaignId}`);
            const campaign = await this.prisma.adCampaign.findUnique({
                where: { id: campaignId },
                include: { performanceData: true },
            });
            if (!campaign) {
                throw new Error('Campaign not found');
            }
            const similarAudiences = await this.findSimilarAudiences(campaign, targetAudience);
            const predictedPerformance = this.calculateAudiencePerformance(targetAudience, similarAudiences);
            const recommendations = await this.generateAudienceRecommendations(targetAudience, predictedPerformance);
            return {
                campaignId,
                targetAudience,
                predictedPerformance,
                similarAudiences,
                recommendations,
            };
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            this.logger.error(`Audience prediction failed: ${msg}`);
            throw error;
        }
    }
    async predictBudgetOptimization(userId, campaignId, totalBudget) {
        try {
            this.logger.log(`Predicting budget optimization for campaign: ${campaignId}`);
            const campaign = await this.prisma.adCampaign.findUnique({
                where: { id: campaignId },
                include: {
                    performanceData: true,
                    adVariants: true,
                },
            });
            if (!campaign) {
                throw new Error('Campaign not found');
            }
            const performanceAnalysis = this.analyzePerformanceByDimensions(campaign.performanceData);
            const optimalAllocation = this.calculateOptimalAllocation(performanceAnalysis, totalBudget);
            const projections = this.projectOptimizedPerformance(optimalAllocation, performanceAnalysis);
            const recommendations = await this.generateBudgetRecommendations(optimalAllocation, projections);
            return {
                campaignId,
                currentBudget: campaign.budget,
                optimizedBudget: totalBudget,
                expectedROI: projections.revenue / totalBudget,
                confidence: this.calculateOptimizationConfidence(performanceAnalysis),
                allocation: optimalAllocation,
                projections,
                recommendations,
            };
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            this.logger.error(`Budget optimization prediction failed: ${msg}`);
            throw error;
        }
    }
    async analyzeCompetitiveLandscape(userId, campaignId, keywords) {
        try {
            this.logger.log(`Analyzing competitive landscape for campaign: ${campaignId}`);
            const campaign = await this.prisma.adCampaign.findUnique({
                where: { id: campaignId },
                include: { performanceData: true },
            });
            if (!campaign) {
                throw new Error('Campaign not found');
            }
            const competitors = await this.identifyCompetitors(keywords, campaign.platform);
            const competitivePositioning = this.analyzeCompetitivePositioning(campaign, competitors);
            const opportunities = this.identifyMarketOpportunities(competitors, campaign);
            const recommendations = await this.generateCompetitiveRecommendations(competitivePositioning, opportunities);
            return {
                campaignId,
                competitors,
                marketOpportunities: opportunities.marketOpportunities,
                competitiveGaps: opportunities.competitiveGaps,
                recommendations,
            };
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            this.logger.error(`Competitive analysis failed: ${msg}`);
            throw error;
        }
    }
    async trainMLModels(userId, modelType) {
        try {
            this.logger.log(`Training ML model: ${modelType} for user: ${userId}`);
            const trainingData = await this.getTrainingData(userId, modelType);
            const modelMetrics = await this.simulateModelTraining(trainingData, modelType);
            await this.prisma.predictiveAnalytics.updateMany({
                where: {
                    userId,
                    modelType,
                },
                data: {
                    accuracy: modelMetrics.accuracy,
                    lastTrained: new Date(),
                },
            });
            return modelMetrics;
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            this.logger.error(`ML model training failed: ${msg}`);
            throw error;
        }
    }
    analyzeHistoricalPerformance(performanceData) {
        if (!performanceData || performanceData.length === 0) {
            return {
                trends: {
                    impressions: 'stable',
                    clicks: 'stable',
                    conversions: 'stable',
                    spend: 'stable',
                },
                averages: {
                    ctr: 0.02,
                    cpc: 1.0,
                    conversionRate: 0.03,
                    roas: 2.0,
                },
                seasonality: {},
                volatility: {
                    impressions: 0.2,
                    clicks: 0.25,
                    conversions: 0.3,
                },
            };
        }
        const trends = this.calculateTrends(performanceData);
        const averages = this.calculateAverages(performanceData);
        const seasonality = this.detectSeasonality(performanceData);
        const volatility = this.calculateVolatility(performanceData);
        return {
            trends,
            averages,
            seasonality,
            volatility,
        };
    }
    async applyMLPredictionModels(campaign, historicalAnalysis, timeHorizon) {
        const predictions = {
            campaignId: campaign.id,
            timeHorizon,
            predictions: {
                impressions: this.generateTimeSeries(historicalAnalysis.averages.impressions || 1000, timeHorizon, historicalAnalysis.trends.impressions),
                clicks: this.generateTimeSeries(historicalAnalysis.averages.clicks || 20, timeHorizon, historicalAnalysis.trends.clicks),
                conversions: this.generateTimeSeries(historicalAnalysis.averages.conversions || 1, timeHorizon, historicalAnalysis.trends.conversions),
                spend: this.generateTimeSeries(historicalAnalysis.averages.spend || 20, timeHorizon, historicalAnalysis.trends.spend),
                revenue: this.generateTimeSeries(historicalAnalysis.averages.revenue || 40, timeHorizon, historicalAnalysis.trends.revenue),
                ctr: this.generateTimeSeries(historicalAnalysis.averages.ctr || 0.02, timeHorizon, 'stable'),
                cpc: this.generateTimeSeries(historicalAnalysis.averages.cpc || 1.0, timeHorizon, 'stable'),
                roas: this.generateTimeSeries(historicalAnalysis.averages.roas || 2.0, timeHorizon, 'stable'),
            },
            confidence: this.calculatePredictionConfidence(historicalAnalysis),
            riskFactors: this.identifyRiskFactors(historicalAnalysis),
            opportunities: this.identifyOpportunities(historicalAnalysis),
            recommendations: await this.generatePerformanceRecommendations(campaign, historicalAnalysis),
        };
        return predictions;
    }
    async generatePerformanceInsights(campaign, predictions) {
        if (!this.openai) {
            return {
                summary: 'AI insights unavailable - OpenAI API key not configured',
                keyFindings: [],
                actionableInsights: [],
            };
        }
        try {
            const prompt = `
        Analyze this campaign performance prediction and provide strategic insights:
        
        Campaign: ${campaign.name}
        Platform: ${campaign.platform}
        Budget: $${campaign.budget}
        
        Predicted Performance (${predictions.timeHorizon} days):
        - Impressions: ${predictions.predictions.impressions[predictions.timeHorizon - 1]}
        - Clicks: ${predictions.predictions.clicks[predictions.timeHorizon - 1]}
        - Conversions: ${predictions.predictions.conversions[predictions.timeHorizon - 1]}
        - Spend: $${predictions.predictions.spend[predictions.timeHorizon - 1]}
        - Revenue: $${predictions.predictions.revenue[predictions.timeHorizon - 1]}
        - CTR: ${(predictions.predictions.ctr[predictions.timeHorizon - 1] * 100).toFixed(2)}%
        - ROAS: ${predictions.predictions.roas[predictions.timeHorizon - 1]}
        
        Confidence: ${(predictions.confidence * 100).toFixed(1)}%
        
        Provide:
        1. Executive summary of performance outlook
        2. Key risk factors to monitor
        3. Growth opportunities to pursue
        4. Specific actionable recommendations
      `;
            const response = await this.openai.chat.completions.create({
                model: 'gpt-4',
                messages: [{ role: 'user', content: prompt }],
                temperature: 0.5,
                max_tokens: 800,
            });
            return {
                summary: response.choices[0]?.message?.content || 'No insights generated',
                keyFindings: predictions.opportunities,
                actionableInsights: predictions.recommendations,
            };
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            return {
                summary: `AI insights generation failed: ${msg}`,
                keyFindings: predictions.opportunities,
                actionableInsights: predictions.recommendations,
            };
        }
    }
    async findSimilarAudiences(campaign, targetAudience) {
        return [
            {
                audience: 'Marketing Professionals 25-34',
                similarity: 0.85,
                expectedPerformance: {
                    ctr: 0.045,
                    conversionRate: 0.042,
                    cpa: 12.5,
                    roas: 3.2,
                },
            },
            {
                audience: 'Small Business Owners',
                similarity: 0.72,
                expectedPerformance: {
                    ctr: 0.038,
                    conversionRate: 0.035,
                    cpa: 15.2,
                    roas: 2.8,
                },
            },
        ];
    }
    calculateAudiencePerformance(targetAudience, similarAudiences) {
        if (similarAudiences.length === 0) {
            return {
                ctr: 0.02,
                conversionRate: 0.03,
                cpa: 20.0,
                roas: 2.0,
                confidence: 0.5,
            };
        }
        let totalWeight = 0;
        let weightedCtr = 0;
        let weightedConversionRate = 0;
        let weightedCpa = 0;
        let weightedRoas = 0;
        similarAudiences.forEach(similar => {
            const weight = similar.similarity;
            totalWeight += weight;
            weightedCtr += similar.expectedPerformance.ctr * weight;
            weightedConversionRate += similar.expectedPerformance.conversionRate * weight;
            weightedCpa += similar.expectedPerformance.cpa * weight;
            weightedRoas += similar.expectedPerformance.roas * weight;
        });
        const avgSimilarity = totalWeight / similarAudiences.length;
        return {
            ctr: weightedCtr / totalWeight,
            conversionRate: weightedConversionRate / totalWeight,
            cpa: weightedCpa / totalWeight,
            roas: weightedRoas / totalWeight,
            confidence: avgSimilarity,
        };
    }
    async generateAudienceRecommendations(targetAudience, predictedPerformance) {
        const recommendations = [];
        if (predictedPerformance.ctr < 0.02) {
            recommendations.push('Consider refining audience targeting to improve click-through rate');
            recommendations.push('Test different demographic segments within your target audience');
        }
        if (predictedPerformance.conversionRate < 0.03) {
            recommendations.push('Focus on high-intent audiences with strong purchase intent');
            recommendations.push('Consider lookalike audiences based on your best customers');
        }
        if (predictedPerformance.cpa > 20) {
            recommendations.push('Audience may have high acquisition cost - consider excluding low-value segments');
            recommendations.push('Test more specific interest targeting to improve efficiency');
        }
        if (predictedPerformance.roas < 2.0) {
            recommendations.push('Focus on audiences with higher lifetime value potential');
            recommendations.push('Consider retargeting campaigns for this audience');
        }
        recommendations.push('Monitor audience performance closely and adjust targeting as needed');
        recommendations.push('A/B test different audience variations to optimize performance');
        return recommendations;
    }
    analyzePerformanceByDimensions(performanceData) {
        return {
            keywords: this.analyzeKeywordPerformance(performanceData),
            audiences: this.analyzeAudiencePerformance(performanceData),
            timeSlots: this.analyzeTimeSlotPerformance(performanceData),
            devices: this.analyzeDevicePerformance(performanceData),
            demographics: this.analyzeDemographicPerformance(performanceData),
        };
    }
    calculateOptimalAllocation(performanceAnalysis, totalBudget) {
        const dailyBudget = totalBudget / 30;
        return {
            daily: dailyBudget,
            keywords: this.allocateKeywordBudget(performanceAnalysis.keywords, dailyBudget * 0.4),
            audiences: this.allocateAudienceBudget(performanceAnalysis.audiences, dailyBudget * 0.3),
            timeSlots: this.allocateTimeSlotBudget(performanceAnalysis.timeSlots, dailyBudget * 0.2),
            devices: this.allocateDeviceBudget(performanceAnalysis.devices, dailyBudget * 0.1),
        };
    }
    projectOptimizedPerformance(allocation, performanceAnalysis) {
        const baseImpressions = 1000;
        const baseCtr = 0.02;
        const baseConversionRate = 0.03;
        const avgOrderValue = 50;
        const impressionMultiplier = this.calculateOptimizationMultiplier(allocation);
        const ctrMultiplier = 1.1;
        const conversionMultiplier = 1.15;
        const impressions = Math.floor(baseImpressions * impressionMultiplier);
        const clicks = Math.floor(impressions * baseCtr * ctrMultiplier);
        const conversions = Math.floor(clicks * baseConversionRate * conversionMultiplier);
        const spend = allocation.daily * 30;
        const revenue = conversions * avgOrderValue;
        return {
            impressions,
            clicks,
            conversions,
            spend,
            revenue,
        };
    }
    async generateBudgetRecommendations(allocation, projections) {
        const recommendations = [];
        if (projections.roas < 2.0) {
            recommendations.push('Consider reallocating budget to higher-ROAS channels');
            recommendations.push('Focus on proven high-performing keywords and audiences');
        }
        if (projections.conversions < 50) {
            recommendations.push('Increase budget for top-converting keywords');
            recommendations.push('Expand audience targeting to capture more qualified traffic');
        }
        recommendations.push('Monitor daily performance and adjust allocations based on real-time data');
        recommendations.push('Set up automated bid adjustments for optimal performance');
        recommendations.push('Consider seasonal adjustments based on historical trends');
        return recommendations;
    }
    async identifyCompetitors(keywords, platform) {
        return [
            {
                name: 'Competitor A',
                estimatedSpend: 50000,
                estimatedCtr: 0.045,
                estimatedPosition: 1.2,
                strengths: ['Strong brand recognition', 'High ad spend', 'Good ad relevance'],
                weaknesses: ['High cost structure', 'Limited targeting'],
            },
            {
                name: 'Competitor B',
                estimatedSpend: 30000,
                estimatedCtr: 0.038,
                estimatedPosition: 2.1,
                strengths: ['Creative ad copy', 'Good landing page experience'],
                weaknesses: ['Lower budget', 'Limited keyword coverage'],
            },
        ];
    }
    analyzeCompetitivePositioning(campaign, competitors) {
        return {
            marketShare: this.calculateMarketShare(campaign, competitors),
            competitiveGaps: this.identifyCompetitiveGaps(campaign, competitors),
            opportunities: this.identifyCompetitiveOpportunities(campaign, competitors),
        };
    }
    identifyMarketOpportunities(competitors, campaign) {
        return {
            marketOpportunities: [
                'Under-served keyword niches with high commercial intent',
                'Emerging audience segments with growing purchasing power',
                'Time slots with lower competition but good performance potential',
                'Mobile-first ad formats with higher engagement rates',
            ],
            competitiveGaps: [
                'Limited use of video advertising',
                'Poor mobile experience',
                'Weak retargeting strategies',
                'Limited use of automation',
            ],
        };
    }
    async generateCompetitiveRecommendations(positioning, opportunities) {
        const recommendations = [];
        recommendations.push('Focus on under-served keyword niches to avoid direct competition');
        recommendations.push('Develop mobile-optimized ad formats for better user experience');
        recommendations.push('Implement advanced retargeting strategies to capture missed conversions');
        recommendations.push('Use automation tools to optimize bids and targeting in real-time');
        recommendations.push('Monitor competitor strategies and adapt accordingly');
        return recommendations;
    }
    calculateTrends(performanceData) {
        if (performanceData.length < 2) {
            return {
                impressions: 'stable',
                clicks: 'stable',
                conversions: 'stable',
                spend: 'stable',
                revenue: 'stable',
            };
        }
        const firstHalf = performanceData.slice(0, Math.floor(performanceData.length / 2));
        const secondHalf = performanceData.slice(Math.floor(performanceData.length / 2));
        const calculateTrend = (metric) => {
            const firstAvg = firstHalf.reduce((sum, data) => sum + data[metric], 0) / firstHalf.length;
            const secondAvg = secondHalf.reduce((sum, data) => sum + data[metric], 0) / secondHalf.length;
            const change = (secondAvg - firstAvg) / firstAvg;
            if (change > 0.1)
                return 'growing';
            if (change < -0.1)
                return 'declining';
            return 'stable';
        };
        return {
            impressions: calculateTrend('impressions'),
            clicks: calculateTrend('clicks'),
            conversions: calculateTrend('conversions'),
            spend: calculateTrend('spend'),
            revenue: calculateTrend('revenue'),
        };
    }
    calculateAverages(performanceData) {
        const totals = performanceData.reduce((acc, data) => ({
            impressions: acc.impressions + data.impressions,
            clicks: acc.clicks + data.clicks,
            conversions: acc.conversions + data.conversions,
            spend: acc.spend + data.spend,
            revenue: acc.revenue + (data.revenue || 0),
        }), { impressions: 0, clicks: 0, conversions: 0, spend: 0, revenue: 0 });
        const count = performanceData.length;
        return {
            impressions: totals.impressions / count,
            clicks: totals.clicks / count,
            conversions: totals.conversions / count,
            spend: totals.spend / count,
            revenue: totals.revenue / count,
            ctr: totals.clicks / totals.impressions || 0,
            cpc: totals.spend / totals.clicks || 0,
            conversionRate: totals.conversions / totals.clicks || 0,
            roas: totals.revenue / totals.spend || 0,
        };
    }
    detectSeasonality(performanceData) {
        return {
            weekly: {
                monday: 1.0,
                tuesday: 1.1,
                wednesday: 1.2,
                thursday: 1.1,
                friday: 0.9,
                saturday: 0.7,
                sunday: 0.8,
            },
            monthly: {},
        };
    }
    calculateVolatility(performanceData) {
        const metrics = ['impressions', 'clicks', 'conversions', 'spend'];
        const volatility = {};
        metrics.forEach(metric => {
            const values = performanceData.map(data => data[metric]);
            const mean = values.reduce((sum, val) => sum + val, 0) / values.length;
            const variance = values.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / values.length;
            volatility[metric] = Math.sqrt(variance) / mean;
        });
        return volatility;
    }
    generateTimeSeries(baseValue, length, trend) {
        const series = [];
        let currentValue = baseValue;
        for (let i = 0; i < length; i++) {
            series.push(Math.max(0, Math.floor(currentValue + (Math.random() - 0.5) * currentValue * 0.1)));
            switch (trend) {
                case 'growing':
                    currentValue *= 1.001;
                    break;
                case 'declining':
                    currentValue *= 0.999;
                    break;
                default:
                    break;
            }
        }
        return series;
    }
    calculatePredictionConfidence(historicalAnalysis) {
        let confidence = 0.5;
        confidence += Math.min(0.3, historicalAnalysis.volatility ? 0.3 : 0);
        if (historicalAnalysis.volatility) {
            const avgVolatility = Object.values(historicalAnalysis.volatility).reduce((sum, vol) => sum + vol, 0) / Object.keys(historicalAnalysis.volatility).length;
            confidence += Math.max(0, 0.2 - avgVolatility * 0.5);
        }
        return Math.min(0.95, confidence);
    }
    identifyRiskFactors(historicalAnalysis) {
        const risks = [];
        if (historicalAnalysis.volatility?.conversions > 0.5) {
            risks.push('High conversion volatility may indicate unstable performance');
        }
        if (historicalAnalysis.trends?.spend === 'growing' && historicalAnalysis.trends?.revenue === 'declining') {
            risks.push('Increasing spend with declining revenue suggests efficiency issues');
        }
        if (historicalAnalysis.averages?.roas < 2.0) {
            risks.push('Low ROAS indicates potential profitability concerns');
        }
        return risks;
    }
    identifyOpportunities(historicalAnalysis) {
        const opportunities = [];
        if (historicalAnalysis.trends?.clicks === 'growing') {
            opportunities.push('Growing click volume suggests increasing market interest');
        }
        if (historicalAnalysis.averages?.ctr > 0.03) {
            opportunities.push('High CTR indicates strong ad relevance and targeting');
        }
        if (historicalAnalysis.averages?.conversionRate > 0.04) {
            opportunities.push('High conversion rate suggests strong audience quality');
        }
        return opportunities;
    }
    async generatePerformanceRecommendations(campaign, historicalAnalysis) {
        const recommendations = [];
        if (historicalAnalysis.averages?.ctr < 0.02) {
            recommendations.push('Improve ad relevance and targeting to increase CTR');
        }
        if (historicalAnalysis.averages?.cpc > 2.0) {
            recommendations.push('Optimize keywords and improve Quality Score to reduce CPC');
        }
        if (historicalAnalysis.averages?.roas < 2.0) {
            recommendations.push('Focus on high-intent keywords and improve conversion optimization');
        }
        recommendations.push('Continue monitoring performance and adjust strategy based on trends');
        recommendations.push('Consider A/B testing different ad variations for optimization');
        return recommendations;
    }
    analyzeKeywordPerformance(performanceData) {
        return [
            { keyword: 'marketing tools', performance: 85, roas: 3.2 },
            { keyword: 'digital marketing', performance: 78, roas: 2.8 },
        ];
    }
    analyzeAudiencePerformance(performanceData) {
        return [
            { audience: 'marketing professionals', performance: 88, roas: 3.5 },
            { audience: 'small business owners', performance: 82, roas: 3.1 },
        ];
    }
    analyzeTimeSlotPerformance(performanceData) {
        return [
            { timeSlot: '9:00-11:00', performance: 85, roas: 3.2 },
            { timeSlot: '14:00-16:00', performance: 79, roas: 2.9 },
        ];
    }
    analyzeDevicePerformance(performanceData) {
        return [
            { device: 'desktop', performance: 80, roas: 3.0 },
            { device: 'mobile', performance: 85, roas: 2.8 },
        ];
    }
    analyzeDemographicPerformance(performanceData) {
        return [
            { demographic: '25-34', performance: 88, roas: 3.4 },
            { demographic: '35-44', performance: 82, roas: 3.0 },
        ];
    }
    allocateKeywordBudget(keywords, budget) {
        const allocation = {};
        const totalWeight = keywords.reduce((sum, kw) => sum + kw.performance, 0);
        keywords.forEach(kw => {
            allocation[kw.keyword] = (kw.performance / totalWeight) * budget;
        });
        return allocation;
    }
    allocateAudienceBudget(audiences, budget) {
        const allocation = {};
        const totalWeight = audiences.reduce((sum, aud) => sum + aud.performance, 0);
        audiences.forEach(aud => {
            allocation[aud.audience] = (aud.performance / totalWeight) * budget;
        });
        return allocation;
    }
    allocateTimeSlotBudget(timeSlots, budget) {
        const allocation = {};
        const totalWeight = timeSlots.reduce((sum, ts) => sum + ts.performance, 0);
        timeSlots.forEach(ts => {
            allocation[ts.timeSlot] = (ts.performance / totalWeight) * budget;
        });
        return allocation;
    }
    allocateDeviceBudget(devices, budget) {
        const allocation = {};
        const totalWeight = devices.reduce((sum, dev) => sum + dev.performance, 0);
        devices.forEach(dev => {
            allocation[dev.device] = (dev.performance / totalWeight) * budget;
        });
        return allocation;
    }
    calculateOptimizationMultiplier(allocation) {
        return 1.2;
    }
    calculateOptimizationConfidence(performanceAnalysis) {
        return 0.85;
    }
    calculateMarketShare(campaign, competitors) {
        const totalSpend = competitors.reduce((sum, comp) => sum + comp.estimatedSpend, 0) + campaign.budget;
        return campaign.budget / totalSpend;
    }
    identifyCompetitiveGaps(campaign, competitors) {
        return [
            'Limited use of video advertising',
            'Weak retargeting strategies',
            'Poor mobile optimization',
        ];
    }
    identifyCompetitiveOpportunities(campaign, competitors) {
        return [
            'Under-served keyword niches',
            'Emerging audience segments',
            'Time slots with lower competition',
        ];
    }
    async getTrainingData(userId, modelType) {
        const analytics = await this.prisma.predictiveAnalytics.findMany({
            where: { userId, modelType },
        });
        return analytics.map(analytics => ({
            input: analytics.inputData,
            output: analytics.predictions,
            accuracy: analytics.accuracy,
        }));
    }
    async simulateModelTraining(trainingData, modelType) {
        await new Promise(resolve => setTimeout(resolve, 1000));
        return {
            accuracy: 0.85 + Math.random() * 0.1,
            precision: 0.82 + Math.random() * 0.1,
            recall: 0.80 + Math.random() * 0.1,
            f1Score: 0.81 + Math.random() * 0.1,
            trainingTime: '2.5 minutes',
            dataPoints: trainingData.length,
        };
    }
};
exports.PredictiveAnalyticsService = PredictiveAnalyticsService;
exports.PredictiveAnalyticsService = PredictiveAnalyticsService = PredictiveAnalyticsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService,
        prisma_service_1.PrismaService])
], PredictiveAnalyticsService);
//# sourceMappingURL=predictive-analytics.service.js.map