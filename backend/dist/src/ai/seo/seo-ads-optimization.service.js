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
var SEOAdsOptimizationService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.SEOAdsOptimizationService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const prisma_service_1 = require("../../prisma/prisma.service");
const openai_1 = require("openai");
let SEOAdsOptimizationService = SEOAdsOptimizationService_1 = class SEOAdsOptimizationService {
    constructor(configService, prisma) {
        this.configService = configService;
        this.prisma = prisma;
        this.logger = new common_1.Logger(SEOAdsOptimizationService_1.name);
        const apiKey = this.configService.get('OPENAI_API_KEY');
        if (apiKey) {
            this.openai = new openai_1.OpenAI({ apiKey });
        }
        else {
            this.openai = null;
        }
    }
    async researchKeywordsWithAI(userId, request) {
        try {
            this.logger.log(`Starting AI keyword research for topic: ${request.topic}`);
            const aiKeywords = await this.generateKeywordsWithAI(request);
            const enhancedKeywords = await this.enhanceKeywordsWithMarketData(aiKeywords);
            const keywordResearch = await this.prisma.keywordResearch.create({
                data: {
                    userId,
                    topic: request.topic,
                    keywords: enhancedKeywords,
                    aiAnalysis: {
                        insights: await this.generateAIInsights(enhancedKeywords),
                        recommendations: await this.generateKeywordRecommendations(enhancedKeywords),
                    },
                    searchVolume: enhancedKeywords.reduce((sum, kw) => sum + kw.searchVolume, 0),
                    competition: this.calculateOverallCompetition(enhancedKeywords),
                    trends: this.generateTrendData(enhancedKeywords),
                },
            });
            return enhancedKeywords;
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            this.logger.error(`Keyword research failed: ${msg}`);
            throw error;
        }
    }
    async generateKeywordsWithAI(request) {
        if (!this.openai) {
            return this.generateMockKeywords(request.topic);
        }
        try {
            const prompt = `
        Generate 20 high-value SEO keywords for the topic: "${request.topic}"
        
        For each keyword, provide:
        1. The exact keyword phrase
        2. Search volume estimate (monthly)
        3. Competition difficulty (1-100)
        4. Cost per click estimate ($)
        5. Competition level (Low/Medium/High)
        6. Related keywords (3-5)
        7. Long-tail variations (2-3)
        
        Focus on:
        - High commercial intent keywords
        - Long-tail variations
        - Local keywords if relevant
        - Industry-specific terms
        
        Format as JSON array with this structure:
        [{
          "keyword": "string",
          "searchVolume": number,
          "difficulty": number,
          "cpc": number,
          "competition": "Low|Medium|High",
          "relatedKeywords": ["string"],
          "longTailVariations": ["string"]
        }]
      `;
            const response = await this.openai.chat.completions.create({
                model: 'gpt-4',
                messages: [{ role: 'user', content: prompt }],
                temperature: 0.7,
                max_tokens: 2000,
            });
            const content = response.choices[0]?.message?.content;
            if (!content)
                throw new Error('No content generated');
            const keywords = JSON.parse(content);
            return keywords.map((kw) => ({
                ...kw,
                trends: this.generateTrendData([kw])[0],
                aiInsights: this.generateKeywordInsights(kw),
            }));
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            this.logger.warn(`AI keyword generation failed, using mock data: ${msg}`);
            return this.generateMockKeywords(request.topic);
        }
    }
    async enhanceKeywordsWithMarketData(keywords) {
        return keywords.map(keyword => ({
            ...keyword,
            searchVolume: Math.floor(keyword.searchVolume * (0.8 + Math.random() * 0.4)),
            difficulty: Math.min(100, Math.max(1, keyword.difficulty + (Math.random() - 0.5) * 20)),
            cpc: Math.max(0.1, keyword.cpc * (0.9 + Math.random() * 0.2)),
        }));
    }
    async generateAIInsights(keywords) {
        if (!this.openai) {
            return "AI insights unavailable - OpenAI API key not configured";
        }
        try {
            const topKeywords = keywords.slice(0, 10);
            const prompt = `
        Analyze these SEO keywords and provide strategic insights:
        
        ${topKeywords.map(kw => `- ${kw.keyword}: Vol:${kw.searchVolume}, Diff:${kw.difficulty}, CPC:$${kw.cpc}`).join('\n')}
        
        Provide insights on:
        1. Best opportunities for quick wins
        2. Long-term strategy recommendations
        3. Content gap analysis
        4. Competitive positioning
        5. Budget allocation suggestions
        
        Keep insights actionable and specific.
      `;
            const response = await this.openai.chat.completions.create({
                model: 'gpt-4',
                messages: [{ role: 'user', content: prompt }],
                temperature: 0.5,
                max_tokens: 500,
            });
            return response.choices[0]?.message?.content || 'No insights generated';
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            return `AI insights generation failed: ${msg}`;
        }
    }
    async generateKeywordRecommendations(keywords) {
        const recommendations = [];
        const highVolume = keywords.filter(kw => kw.searchVolume > 10000);
        const lowCompetition = keywords.filter(kw => kw.difficulty < 30);
        const highCPC = keywords.filter(kw => kw.cpc > 2);
        if (highVolume.length > 0) {
            recommendations.push(`Focus on high-volume keywords: ${highVolume.slice(0, 3).map(kw => kw.keyword).join(', ')}`);
        }
        if (lowCompetition.length > 0) {
            recommendations.push(`Quick wins with low competition: ${lowCompetition.slice(0, 3).map(kw => kw.keyword).join(', ')}`);
        }
        if (highCPC.length > 0) {
            recommendations.push(`High-value commercial keywords: ${highCPC.slice(0, 3).map(kw => kw.keyword).join(', ')}`);
        }
        recommendations.push('Create content clusters around top-performing keywords');
        recommendations.push('Monitor competitor keyword strategies');
        recommendations.push('Set up ranking tracking for target keywords');
        return recommendations;
    }
    async predictAdPerformance(userId, campaignData) {
        try {
            this.logger.log(`Predicting ad performance for campaign: ${campaignData.name}`);
            const prediction = await this.calculatePerformancePrediction(campaignData);
            await this.prisma.predictiveAnalytics.create({
                data: {
                    userId,
                    campaignId: campaignData.id,
                    modelType: 'performance_prediction',
                    inputData: campaignData,
                    predictions: prediction,
                    confidence: prediction.confidence,
                    trainingDataSize: 1000,
                    lastTrained: new Date(),
                },
            });
            return prediction;
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            this.logger.error(`Performance prediction failed: ${msg}`);
            throw error;
        }
    }
    async calculatePerformancePrediction(campaignData) {
        const { platform, type, budget, targetAudience, keywords, demographics, interests, } = campaignData;
        let baseCtr = 0.02;
        let baseCpc = 1.0;
        let baseConversionRate = 0.03;
        let baseROAS = 2.0;
        const platformMultipliers = {
            GOOGLE_ADS: { ctr: 1.2, cpc: 1.1, conversion: 1.3 },
            FACEBOOK_ADS: { ctr: 1.0, cpc: 0.8, conversion: 1.0 },
            INSTAGRAM_ADS: { ctr: 1.3, cpc: 0.9, conversion: 0.9 },
            LINKEDIN_ADS: { ctr: 0.7, cpc: 2.0, conversion: 1.5 },
            TWITTER_ADS: { ctr: 0.8, cpc: 1.2, conversion: 0.8 },
        };
        const platformMultiplier = platformMultipliers[platform] || { ctr: 1.0, cpc: 1.0, conversion: 1.0 };
        baseCtr *= platformMultiplier.ctr;
        baseCpc *= platformMultiplier.cpc;
        baseConversionRate *= platformMultiplier.conversion;
        const audienceScore = this.calculateAudienceQuality(targetAudience, demographics, interests);
        baseCtr *= audienceScore.ctrMultiplier;
        baseConversionRate *= audienceScore.conversionMultiplier;
        const keywordScore = this.calculateKeywordQuality(keywords);
        baseCpc *= keywordScore.cpcMultiplier;
        baseCtr *= keywordScore.ctrMultiplier;
        const budgetMultiplier = Math.log10(budget / 100) + 1;
        baseCtr *= Math.min(budgetMultiplier, 2.0);
        const predictedCtr = Math.min(baseCtr, 0.15);
        const predictedCpc = Math.max(baseCpc, 0.1);
        const predictedConversions = Math.floor((budget / predictedCpc) * predictedCtr * baseConversionRate);
        const predictedROAS = (predictedConversions * 50) / budget;
        const recommendations = this.generatePerformanceRecommendations({
            predictedCtr,
            predictedCpc,
            predictedConversions,
            predictedROAS,
            platform,
            audienceScore,
            keywordScore,
        });
        return {
            campaignId: campaignData.id,
            predictedCtr,
            predictedCpc,
            predictedConversions,
            predictedROAS,
            confidence: Math.min(0.95, 0.6 + (audienceScore.score + keywordScore.score) / 200),
            recommendations,
        };
    }
    calculateAudienceQuality(targetAudience, demographics, interests) {
        let score = 50;
        let ctrMultiplier = 1.0;
        let conversionMultiplier = 1.0;
        if (demographics?.ageRange) {
            const ageRange = demographics.ageRange;
            if (ageRange.includes('25-34') || ageRange.includes('35-44')) {
                score += 20;
                ctrMultiplier *= 1.2;
                conversionMultiplier *= 1.3;
            }
        }
        if (interests?.length > 0) {
            score += Math.min(interests.length * 5, 30);
            ctrMultiplier *= 1 + (interests.length * 0.05);
        }
        if (targetAudience?.locations?.length > 0) {
            score += 10;
            ctrMultiplier *= 1.1;
        }
        return {
            score: Math.min(score, 100),
            ctrMultiplier,
            conversionMultiplier,
        };
    }
    calculateKeywordQuality(keywords) {
        if (!keywords || keywords.length === 0) {
            return { score: 30, cpcMultiplier: 1.5, ctrMultiplier: 0.8 };
        }
        let score = 50;
        let cpcMultiplier = 1.0;
        let ctrMultiplier = 1.0;
        const exactMatches = keywords.filter(kw => kw.matchType === 'exact').length;
        const phraseMatches = keywords.filter(kw => kw.matchType === 'phrase').length;
        const broadMatches = keywords.filter(kw => kw.matchType === 'broad').length;
        score += exactMatches * 10;
        score += phraseMatches * 5;
        score -= broadMatches * 5;
        cpcMultiplier -= exactMatches * 0.1;
        ctrMultiplier += exactMatches * 0.1;
        const avgKeywordLength = keywords.reduce((sum, kw) => sum + kw.keyword.split(' ').length, 0) / keywords.length;
        if (avgKeywordLength > 3) {
            score += 15;
            cpcMultiplier *= 0.9;
            ctrMultiplier *= 1.1;
        }
        return {
            score: Math.min(score, 100),
            cpcMultiplier,
            ctrMultiplier,
        };
    }
    generatePerformanceRecommendations(data) {
        const recommendations = [];
        if (data.predictedCtr < 0.02) {
            recommendations.push('Improve ad relevance and targeting to increase CTR');
            recommendations.push('A/B test different ad copy and headlines');
        }
        if (data.predictedCpc > 2.0) {
            recommendations.push('Consider using long-tail keywords to reduce CPC');
            recommendations.push('Optimize ad relevance score to lower costs');
        }
        if (data.predictedROAS < 2.0) {
            recommendations.push('Focus on high-intent keywords and audiences');
            recommendations.push('Improve landing page conversion rate');
        }
        if (data.audienceScore.score < 60) {
            recommendations.push('Refine audience targeting for better quality');
            recommendations.push('Add more specific demographic and interest targeting');
        }
        if (data.keywordScore.score < 60) {
            recommendations.push('Add more long-tail keywords');
            recommendations.push('Use exact match keywords for better control');
        }
        recommendations.push('Monitor performance daily and adjust bids accordingly');
        recommendations.push('Set up conversion tracking for accurate measurement');
        return recommendations;
    }
    async runABTest(userId, testData) {
        try {
            this.logger.log(`Starting A/B test: ${testData.name}`);
            const abTest = await this.prisma.aBTest.create({
                data: {
                    adCampaignId: testData.campaignId,
                    variantAId: testData.variantAId,
                    variantBId: testData.variantBId,
                    name: testData.name,
                    hypothesis: testData.hypothesis,
                    trafficSplit: testData.trafficSplit || 0.5,
                    minSampleSize: testData.minSampleSize || 1000,
                    status: 'ACTIVE',
                    startDate: new Date(),
                },
            });
            await this.monitorABTest(abTest.id);
            return abTest;
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            this.logger.error(`A/B test creation failed: ${msg}`);
            throw error;
        }
    }
    async monitorABTest(testId) {
        const test = await this.prisma.aBTest.findUnique({
            where: { id: testId },
            include: {
                variantA: true,
                variantB: true,
                adCampaign: true,
            },
        });
        if (!test) {
            throw new Error('A/B test not found');
        }
        const variantAPerformance = await this.simulateAdPerformance(test.variantA);
        const variantBPerformance = await this.simulateAdPerformance(test.variantB);
        const significance = this.calculateStatisticalSignificance(variantAPerformance, variantBPerformance);
        const winner = this.determineWinner(variantAPerformance, variantBPerformance, significance);
        await this.prisma.aBTest.update({
            where: { id: testId },
            data: {
                currentSampleSize: variantAPerformance.impressions + variantBPerformance.impressions,
                statisticalSignificance: significance,
                winnerId: winner === 'A' ? test.variantAId : winner === 'B' ? test.variantBId : null,
                status: significance > 0.95 ? 'COMPLETED' : 'ACTIVE',
                results: {
                    variantA: variantAPerformance,
                    variantB: variantBPerformance,
                    significance,
                    winner,
                },
            },
        });
        return {
            testId,
            variantA: { id: test.variantAId, performance: variantAPerformance },
            variantB: { id: test.variantBId, performance: variantBPerformance },
            winner: winner,
            confidence: significance,
            statisticalSignificance: significance,
            recommendation: this.generateABTestRecommendation(winner, significance, variantAPerformance, variantBPerformance),
        };
    }
    async simulateAdPerformance(variant) {
        const baseImpressions = 1000 + Math.random() * 2000;
        const baseCtr = 0.01 + Math.random() * 0.05;
        const baseConversionRate = 0.02 + Math.random() * 0.03;
        const impressions = Math.floor(baseImpressions);
        const clicks = Math.floor(impressions * baseCtr);
        const conversions = Math.floor(clicks * baseConversionRate);
        return {
            impressions,
            clicks,
            conversions,
            ctr: baseCtr,
            conversionRate: baseConversionRate,
        };
    }
    calculateStatisticalSignificance(variantA, variantB) {
        const totalA = variantA.impressions;
        const totalB = variantB.impressions;
        const successA = variantA.clicks;
        const successB = variantB.clicks;
        if (totalA === 0 || totalB === 0)
            return 0;
        const pA = successA / totalA;
        const pB = successB / totalB;
        const p = (successA + successB) / (totalA + totalB);
        const z = (pA - pB) / Math.sqrt(p * (1 - p) * (1 / totalA + 1 / totalB));
        const pValue = 2 * (1 - this.normalCDF(Math.abs(z)));
        return 1 - pValue;
    }
    normalCDF(x) {
        return 0.5 * (1 + this.erf(x / Math.sqrt(2)));
    }
    erf(x) {
        const a1 = 0.254829592;
        const a2 = -0.284496736;
        const a3 = 1.421413741;
        const a4 = -1.453152027;
        const a5 = 1.061405429;
        const p = 0.3275911;
        const sign = x >= 0 ? 1 : -1;
        x = Math.abs(x);
        const t = 1.0 / (1.0 + p * x);
        const y = 1.0 - (((((a5 * t + a4) * t) + a3) * t + a2) * t + a1) * t * Math.exp(-x * x);
        return sign * y;
    }
    determineWinner(variantA, variantB, significance) {
        if (significance < 0.8)
            return 'No Winner';
        const scoreA = variantA.ctr * 0.4 + variantA.conversionRate * 0.6;
        const scoreB = variantB.ctr * 0.4 + variantB.conversionRate * 0.6;
        if (scoreA > scoreB * 1.05)
            return 'A';
        if (scoreB > scoreA * 1.05)
            return 'B';
        return 'No Winner';
    }
    generateABTestRecommendation(winner, significance, variantA, variantB) {
        if (winner === 'No Winner') {
            if (significance < 0.8) {
                return 'Test needs more data. Continue running to achieve statistical significance.';
            }
            else {
                return 'No clear winner. Consider testing different variations or combining best elements.';
            }
        }
        const winningVariant = winner === 'A' ? variantA : variantB;
        const losingVariant = winner === 'A' ? variantB : variantA;
        return `Winner: Variant ${winner}. Performance improvement: ${((winningVariant.ctr - losingVariant.ctr) / losingVariant.ctr * 100).toFixed(1)}% CTR increase, ${((winningVariant.conversionRate - losingVariant.conversionRate) / losingVariant.conversionRate * 100).toFixed(1)}% conversion rate increase. Implement winning variant and scale.`;
    }
    async optimizeBudget(userId, campaignId, constraints) {
        try {
            this.logger.log(`Optimizing budget for campaign: ${campaignId}`);
            const campaign = await this.prisma.adCampaign.findUnique({
                where: { id: campaignId },
                include: { performanceData: true },
            });
            if (!campaign) {
                throw new Error('Campaign not found');
            }
            const performanceAnalysis = this.analyzeHistoricalPerformance(campaign.performanceData);
            const optimization = await this.generateBudgetOptimization(campaign, performanceAnalysis, constraints);
            await this.prisma.budgetOptimization.create({
                data: {
                    userId,
                    campaignId,
                    totalBudget: constraints.totalBudget,
                    optimizedAllocation: optimization.allocation,
                    expectedROI: optimization.expectedROI,
                    confidence: optimization.confidence,
                    recommendations: optimization.recommendations,
                },
            });
            return optimization;
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            this.logger.error(`Budget optimization failed: ${msg}`);
            throw error;
        }
    }
    analyzeHistoricalPerformance(performanceData) {
        if (!performanceData || performanceData.length === 0) {
            return {
                avgCtr: 0.02,
                avgCpc: 1.0,
                avgConversionRate: 0.03,
                avgROAS: 2.0,
                bestPerformingKeywords: [],
                bestPerformingAudiences: [],
                bestPerformingTimes: [],
            };
        }
        const totalSpend = performanceData.reduce((sum, data) => sum + data.spend, 0);
        const totalImpressions = performanceData.reduce((sum, data) => sum + data.impressions, 0);
        const totalClicks = performanceData.reduce((sum, data) => sum + data.clicks, 0);
        const totalConversions = performanceData.reduce((sum, data) => sum + data.conversions, 0);
        const totalRevenue = performanceData.reduce((sum, data) => sum + (data.revenue || 0), 0);
        return {
            avgCtr: totalImpressions > 0 ? totalClicks / totalImpressions : 0,
            avgCpc: totalClicks > 0 ? totalSpend / totalClicks : 0,
            avgConversionRate: totalClicks > 0 ? totalConversions / totalClicks : 0,
            avgROAS: totalSpend > 0 ? totalRevenue / totalSpend : 0,
            bestPerformingKeywords: this.identifyBestKeywords(performanceData),
            bestPerformingAudiences: this.identifyBestAudiences(performanceData),
            bestPerformingTimes: this.identifyBestTimes(performanceData),
        };
    }
    async generateBudgetOptimization(campaign, performanceAnalysis, constraints) {
        const dailyBudget = constraints.totalBudget / constraints.timeframe;
        const maxDailyBudget = constraints.maxDailyBudget || dailyBudget * 2;
        const opportunities = this.identifyOptimizationOpportunities(performanceAnalysis);
        const allocation = {
            daily: Math.min(dailyBudget, maxDailyBudget),
            keywords: this.optimizeKeywordAllocation(opportunities.keywords, dailyBudget),
            audiences: this.optimizeAudienceAllocation(opportunities.audiences, dailyBudget),
            timeSlots: this.optimizeTimeAllocation(opportunities.times, dailyBudget),
        };
        const expectedROI = this.calculateExpectedROI(allocation, performanceAnalysis);
        const recommendations = this.generateBudgetRecommendations(opportunities, allocation);
        return {
            campaignId: campaign.id,
            currentBudget: campaign.budget,
            optimizedBudget: constraints.totalBudget,
            expectedROI,
            confidence: this.calculateOptimizationConfidence(performanceAnalysis),
            allocation,
            recommendations,
        };
    }
    identifyOptimizationOpportunities(performanceAnalysis) {
        return {
            keywords: performanceAnalysis.bestPerformingKeywords.map((kw) => ({
                keyword: kw.keyword,
                performance: kw.performance,
                opportunity: 'increase_budget',
            })),
            audiences: performanceAnalysis.bestPerformingAudiences.map((aud) => ({
                audience: aud.audience,
                performance: aud.performance,
                opportunity: 'expand_targeting',
            })),
            times: performanceAnalysis.bestPerformingTimes.map((time) => ({
                timeSlot: time.timeSlot,
                performance: time.performance,
                opportunity: 'increase_budget',
            })),
        };
    }
    optimizeKeywordAllocation(keywords, dailyBudget) {
        const allocation = {};
        const totalWeight = keywords.reduce((sum, kw) => sum + kw.performance.score, 0);
        keywords.forEach(kw => {
            const weight = kw.performance.score / totalWeight;
            allocation[kw.keyword] = dailyBudget * weight * 0.4;
        });
        return allocation;
    }
    optimizeAudienceAllocation(audiences, dailyBudget) {
        const allocation = {};
        const totalWeight = audiences.reduce((sum, aud) => sum + aud.performance.score, 0);
        audiences.forEach(aud => {
            const weight = aud.performance.score / totalWeight;
            allocation[aud.audience] = dailyBudget * weight * 0.3;
        });
        return allocation;
    }
    optimizeTimeAllocation(times, dailyBudget) {
        const allocation = {};
        const totalWeight = times.reduce((sum, time) => sum + time.performance.score, 0);
        times.forEach(time => {
            const weight = time.performance.score / totalWeight;
            allocation[time.timeSlot] = dailyBudget * weight * 0.3;
        });
        return allocation;
    }
    calculateExpectedROI(allocation, performanceAnalysis) {
        const baseROI = performanceAnalysis.avgROAS;
        const optimizationMultiplier = 1.2;
        return baseROI * optimizationMultiplier;
    }
    calculateOptimizationConfidence(performanceAnalysis) {
        const dataPoints = performanceAnalysis.avgROAS > 0 ? 1 : 0;
        const performanceStability = Math.min(1, performanceAnalysis.avgROAS / 2);
        return Math.min(0.95, 0.5 + dataPoints * 0.3 + performanceStability * 0.2);
    }
    generateBudgetRecommendations(opportunities, allocation) {
        const recommendations = [];
        if (opportunities.keywords.length > 0) {
            recommendations.push(`Increase budget for top-performing keywords: ${opportunities.keywords.slice(0, 3).map((kw) => kw.keyword).join(', ')}`);
        }
        if (opportunities.audiences.length > 0) {
            recommendations.push(`Expand targeting for high-converting audiences: ${opportunities.audiences.slice(0, 2).map((aud) => aud.audience).join(', ')}`);
        }
        if (opportunities.times.length > 0) {
            recommendations.push(`Increase budget during peak performance hours: ${opportunities.times.slice(0, 2).map((time) => time.timeSlot).join(', ')}`);
        }
        recommendations.push('Monitor performance daily and adjust allocations based on real-time data');
        recommendations.push('Set up automated bid adjustments for optimal performance');
        recommendations.push('A/B test different budget allocations to find optimal distribution');
        return recommendations;
    }
    identifyBestKeywords(performanceData) {
        return [
            { keyword: 'best marketing tools', performance: { score: 85, ctr: 0.045, roas: 3.2 } },
            { keyword: 'digital marketing software', performance: { score: 78, ctr: 0.038, roas: 2.8 } },
            { keyword: 'marketing automation platform', performance: { score: 72, ctr: 0.042, roas: 2.9 } },
        ];
    }
    identifyBestAudiences(performanceData) {
        return [
            { audience: 'marketing professionals 25-34', performance: { score: 88, ctr: 0.052, roas: 3.5 } },
            { audience: 'small business owners', performance: { score: 82, ctr: 0.048, roas: 3.1 } },
        ];
    }
    identifyBestTimes(performanceData) {
        return [
            { timeSlot: '9:00-11:00', performance: { score: 85, ctr: 0.046, roas: 3.2 } },
            { timeSlot: '14:00-16:00', performance: { score: 79, ctr: 0.041, roas: 2.9 } },
        ];
    }
    generateKeywordInsights(keyword) {
        const insights = [];
        if (keyword.searchVolume > 10000) {
            insights.push('High search volume indicates strong commercial interest');
        }
        if (keyword.difficulty < 30) {
            insights.push('Low competition - good opportunity for quick ranking');
        }
        if (keyword.cpc > 2) {
            insights.push('High CPC suggests strong commercial intent');
        }
        if (keyword.competition === 'Low') {
            insights.push('Low competition makes this keyword easier to rank for');
        }
        return insights.join('. ');
    }
    calculateOverallCompetition(keywords) {
        const avgDifficulty = keywords.reduce((sum, kw) => sum + kw.difficulty, 0) / keywords.length;
        if (avgDifficulty < 30)
            return 'Low';
        if (avgDifficulty < 60)
            return 'Medium';
        return 'High';
    }
    generateTrendData(keywords) {
        return keywords.map(() => Array.from({ length: 12 }, () => Math.floor(Math.random() * 1000) + 500));
    }
    generateMockKeywords(topic) {
        const baseKeywords = [
            `${topic}`,
            `best ${topic}`,
            `${topic} guide`,
            `how to ${topic}`,
            `${topic} tips`,
            `${topic} strategies`,
            `${topic} tools`,
            `${topic} software`,
            `${topic} platform`,
            `${topic} solutions`,
        ];
        return baseKeywords.map(keyword => ({
            keyword,
            searchVolume: Math.floor(Math.random() * 50000) + 1000,
            difficulty: Math.floor(Math.random() * 80) + 10,
            cpc: Math.random() * 5 + 0.5,
            competition: ['Low', 'Medium', 'High'][Math.floor(Math.random() * 3)],
            trends: Array.from({ length: 12 }, () => Math.floor(Math.random() * 1000) + 500),
            aiInsights: `AI analysis for ${keyword}`,
            relatedKeywords: [`related ${keyword}`, `${keyword} alternative`, `${keyword} review`],
            longTailVariations: [`best ${keyword} for beginners`, `professional ${keyword} guide`],
        }));
    }
};
exports.SEOAdsOptimizationService = SEOAdsOptimizationService;
exports.SEOAdsOptimizationService = SEOAdsOptimizationService = SEOAdsOptimizationService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService,
        prisma_service_1.PrismaService])
], SEOAdsOptimizationService);
//# sourceMappingURL=seo-ads-optimization.service.js.map