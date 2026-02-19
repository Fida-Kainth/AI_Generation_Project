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
var ABTestingService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ABTestingService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const prisma_service_1 = require("../../prisma/prisma.service");
const schedule_1 = require("@nestjs/schedule");
let ABTestingService = ABTestingService_1 = class ABTestingService {
    constructor(configService, prisma) {
        this.configService = configService;
        this.prisma = prisma;
        this.logger = new common_1.Logger(ABTestingService_1.name);
    }
    async createABTest(userId, config) {
        try {
            this.logger.log(`Creating A/B test: ${config.name} for campaign: ${config.campaignId}`);
            await this.validateTestConfig(config);
            const requiredSampleSize = this.calculateRequiredSampleSize(config);
            const abTest = await this.prisma.aBTest.create({
                data: {
                    adCampaignId: config.campaignId,
                    variantAId: config.variantAId,
                    variantBId: config.variantBId,
                    name: config.name,
                    hypothesis: config.hypothesis,
                    trafficSplit: config.trafficSplit || 0.5,
                    minSampleSize: requiredSampleSize,
                    testDuration: config.maxDuration || 30,
                    status: 'ACTIVE',
                    startDate: new Date(),
                },
            });
            await this.initializeTestMonitoring(abTest.id);
            this.logger.log(`A/B test created successfully: ${abTest.id}`);
            return abTest;
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            this.logger.error(`Failed to create A/B test: ${msg}`);
            throw error;
        }
    }
    async monitorActiveTests() {
        try {
            this.logger.log('Monitoring active A/B tests...');
            const activeTests = await this.prisma.aBTest.findMany({
                where: { status: 'ACTIVE' },
                include: {
                    variantA: true,
                    variantB: true,
                    adCampaign: true,
                },
            });
            for (const test of activeTests) {
                await this.updateTestResults(test);
            }
            this.logger.log(`Monitored ${activeTests.length} active tests`);
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            this.logger.error(`Error monitoring A/B tests: ${msg}`);
        }
    }
    async updateTestResults(test) {
        try {
            const variantAPerformance = await this.getVariantPerformance(test.variantAId);
            const variantBPerformance = await this.getVariantPerformance(test.variantBId);
            const statisticalAnalysis = this.performStatisticalAnalysis(variantAPerformance, variantBPerformance, test);
            const bayesianAnalysis = this.performBayesianAnalysis(variantAPerformance, variantBPerformance);
            const mlRecommendations = await this.applyMLWinnerSelection(variantAPerformance, variantBPerformance, statisticalAnalysis, bayesianAnalysis, test);
            const shouldConclude = this.shouldConcludeTest(statisticalAnalysis, bayesianAnalysis, test, variantAPerformance, variantBPerformance);
            const updatedTest = await this.updateTestInDatabase(test.id, {
                currentSampleSize: variantAPerformance.impressions + variantBPerformance.impressions,
                statisticalSignificance: statisticalAnalysis.significance,
                confidence: statisticalAnalysis.confidence,
                winnerId: shouldConclude ? this.determineWinner(statisticalAnalysis, bayesianAnalysis) : null,
                status: shouldConclude ? 'COMPLETED' : 'ACTIVE',
                results: {
                    statisticalAnalysis,
                    bayesianAnalysis,
                    mlRecommendations,
                    variantAPerformance,
                    variantBPerformance,
                },
                mlRecommendations: mlRecommendations,
            });
            return this.formatTestResult(updatedTest, variantAPerformance, variantBPerformance, mlRecommendations);
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            this.logger.error(`Error updating test results for ${test.id}: ${msg}`);
            throw error;
        }
    }
    async getVariantPerformance(variantId) {
        return this.simulateVariantPerformance(variantId);
    }
    simulateVariantPerformance(variantId) {
        const baseImpressions = 1000 + Math.random() * 2000;
        const baseCtr = 0.015 + Math.random() * 0.03;
        const baseConversionRate = 0.02 + Math.random() * 0.04;
        const baseCpc = 0.8 + Math.random() * 1.2;
        const impressions = Math.floor(baseImpressions);
        const clicks = Math.floor(impressions * baseCtr);
        const conversions = Math.floor(clicks * baseConversionRate);
        const spend = clicks * baseCpc;
        const revenue = conversions * 50;
        return {
            impressions,
            clicks,
            conversions,
            spend,
            revenue,
            ctr: baseCtr,
            conversionRate: baseConversionRate,
            cpa: conversions > 0 ? spend / conversions : 0,
            roas: revenue / spend,
            confidence: Math.min(0.95, 0.6 + Math.random() * 0.3),
            statisticalPower: Math.min(0.99, 0.7 + Math.random() * 0.25),
        };
    }
    performStatisticalAnalysis(variantA, variantB, test) {
        const conversionTest = this.performChiSquareTest(variantA.clicks, variantA.conversions, variantB.clicks, variantB.conversions);
        const ctrTest = this.performTTest(variantA.ctr, variantA.impressions, variantB.ctr, variantB.impressions);
        const roasTest = this.performTTest(variantA.roas, variantA.conversions, variantB.roas, variantB.conversions);
        const overallSignificance = Math.min(conversionTest.pValue, ctrTest.pValue, roasTest.pValue);
        return {
            conversionTest,
            ctrTest,
            roasTest,
            significance: 1 - overallSignificance,
            confidence: 1 - overallSignificance,
            power: this.calculateStatisticalPower(variantA, variantB),
            effectSize: this.calculateEffectSize(variantA, variantB),
        };
    }
    performBayesianAnalysis(variantA, variantB) {
        const alphaA = 1;
        const betaA = 1;
        const alphaB = 1;
        const betaB = 1;
        const posteriorAlphaA = alphaA + variantA.conversions;
        const posteriorBetaA = betaA + variantA.clicks - variantA.conversions;
        const posteriorAlphaB = alphaB + variantB.conversions;
        const posteriorBetaB = betaB + variantB.clicks - variantB.conversions;
        const meanA = posteriorAlphaA / (posteriorAlphaA + posteriorBetaA);
        const meanB = posteriorAlphaB / (posteriorAlphaB + posteriorBetaB);
        const varA = (posteriorAlphaA * posteriorBetaA) /
            ((posteriorAlphaA + posteriorBetaA) ** 2 * (posteriorAlphaA + posteriorBetaA + 1));
        const varB = (posteriorAlphaB * posteriorBetaB) /
            ((posteriorAlphaB + posteriorBetaB) ** 2 * (posteriorAlphaB + posteriorBetaB + 1));
        const probabilityOfABetter = this.monteCarloSimulation(posteriorAlphaA, posteriorBetaA, posteriorAlphaB, posteriorBetaB, 10000);
        return {
            variantA: {
                posteriorMean: meanA,
                posteriorVariance: varA,
                probabilityOfBeingBest: probabilityOfABetter,
                credibleInterval: this.calculateCredibleInterval(posteriorAlphaA, posteriorBetaA, 0.95),
            },
            variantB: {
                posteriorMean: meanB,
                posteriorVariance: varB,
                probabilityOfBeingBest: 1 - probabilityOfABetter,
                credibleInterval: this.calculateCredibleInterval(posteriorAlphaB, posteriorBetaB, 0.95),
            },
            probabilityOfDifference: Math.abs(probabilityOfABetter - 0.5) * 2,
            expectedLift: (meanA - meanB) / meanB,
            riskOfError: Math.min(probabilityOfABetter, 1 - probabilityOfABetter),
        };
    }
    async applyMLWinnerSelection(variantA, variantB, statisticalAnalysis, bayesianAnalysis, test) {
        const recommendations = [];
        const scores = this.calculateMultiCriteriaScores(variantA, variantB);
        if (this.shouldStopEarly(statisticalAnalysis, bayesianAnalysis, test)) {
            recommendations.push({
                type: 'STOP',
                confidence: Math.max(statisticalAnalysis.confidence, bayesianAnalysis.probabilityOfDifference),
                reasoning: 'Sufficient statistical evidence to conclude test early',
                expectedImpact: 'Save budget and implement winning variant sooner',
                priority: 'HIGH',
            });
        }
        if (statisticalAnalysis.confidence > 0.95 || bayesianAnalysis.probabilityOfDifference > 0.95) {
            const winner = scores.variantA > scores.variantB ? 'A' : 'B';
            recommendations.push({
                type: 'SCALE',
                confidence: Math.max(statisticalAnalysis.confidence, bayesianAnalysis.probabilityOfDifference),
                reasoning: `Variant ${winner} shows clear superiority with ${(Math.abs(scores.variantA - scores.variantB) * 100).toFixed(1)}% performance difference`,
                expectedImpact: `Implementing variant ${winner} could improve overall campaign performance by ${Math.abs(bayesianAnalysis.expectedLift * 100).toFixed(1)}%`,
                priority: 'HIGH',
            });
        }
        if (statisticalAnalysis.confidence < 0.8 && bayesianAnalysis.probabilityOfDifference < 0.8) {
            recommendations.push({
                type: 'CONTINUE',
                confidence: 0.7,
                reasoning: 'Insufficient statistical evidence to make a confident decision',
                expectedImpact: 'Continue testing to gather more data and reduce uncertainty',
                priority: 'MEDIUM',
            });
        }
        if (this.needsModification(variantA, variantB, statisticalAnalysis)) {
            recommendations.push({
                type: 'MODIFY',
                confidence: 0.8,
                reasoning: 'Test setup may need adjustment for better performance',
                expectedImpact: 'Improve test design for more reliable results',
                priority: 'MEDIUM',
            });
        }
        return recommendations;
    }
    calculateMultiCriteriaScores(variantA, variantB) {
        const weights = {
            ctr: 0.25,
            conversionRate: 0.35,
            roas: 0.25,
            cpa: 0.15,
        };
        const scoreA = variantA.ctr * weights.ctr * 100 +
            variantA.conversionRate * weights.conversionRate * 100 +
            variantA.roas * weights.roas * 10 +
            (1 / Math.max(variantA.cpa, 0.1)) * weights.cpa * 10;
        const scoreB = variantB.ctr * weights.ctr * 100 +
            variantB.conversionRate * weights.conversionRate * 100 +
            variantB.roas * weights.roas * 10 +
            (1 / Math.max(variantB.cpa, 0.1)) * weights.cpa * 10;
        return { variantA: scoreA, variantB: scoreB };
    }
    shouldConcludeTest(statisticalAnalysis, bayesianAnalysis, test, variantA, variantB) {
        const totalSampleSize = variantA.impressions + variantB.impressions;
        if (totalSampleSize < test.minSampleSize) {
            return false;
        }
        const daysRunning = (Date.now() - new Date(test.startDate).getTime()) / (1000 * 60 * 60 * 24);
        if (test.testDuration && daysRunning >= test.testDuration) {
            return true;
        }
        if (statisticalAnalysis.confidence >= 0.95 || bayesianAnalysis.probabilityOfDifference >= 0.95) {
            return true;
        }
        if (this.shouldStopEarly(statisticalAnalysis, bayesianAnalysis, test)) {
            return true;
        }
        return false;
    }
    determineWinner(statisticalAnalysis, bayesianAnalysis) {
        if (statisticalAnalysis.confidence < 0.8 && bayesianAnalysis.probabilityOfDifference < 0.8) {
            return null;
        }
        return bayesianAnalysis.variantA.probabilityOfBeingBest > 0.5 ? 'A' : 'B';
    }
    shouldStopEarly(statisticalAnalysis, bayesianAnalysis, test) {
        if (statisticalAnalysis.power < 0.3 && bayesianAnalysis.riskOfError > 0.4) {
            return true;
        }
        if (statisticalAnalysis.confidence > 0.99 || bayesianAnalysis.probabilityOfDifference > 0.99) {
            return true;
        }
        return false;
    }
    needsModification(variantA, variantB, statisticalAnalysis) {
        const ctrDifference = Math.abs(variantA.ctr - variantB.ctr) / Math.max(variantA.ctr, variantB.ctr);
        const conversionDifference = Math.abs(variantA.conversionRate - variantB.conversionRate) /
            Math.max(variantA.conversionRate, variantB.conversionRate);
        if (ctrDifference > 0.5 || conversionDifference > 0.5) {
            return true;
        }
        return false;
    }
    async updateTestInDatabase(testId, updateData) {
        return await this.prisma.aBTest.update({
            where: { id: testId },
            data: {
                ...updateData,
                updatedAt: new Date(),
            },
        });
    }
    formatTestResult(test, variantAPerformance, variantBPerformance, mlRecommendations) {
        const nextSteps = this.generateNextSteps(test, mlRecommendations);
        return {
            testId: test.id,
            status: test.status,
            currentSampleSize: test.currentSampleSize,
            requiredSampleSize: test.minSampleSize,
            statisticalSignificance: test.statisticalSignificance,
            confidence: test.confidence,
            winner: test.winnerId,
            variantA: {
                id: test.variantAId,
                performance: variantAPerformance,
            },
            variantB: {
                id: test.variantBId,
                performance: variantBPerformance,
            },
            mlRecommendations,
            nextSteps,
            estimatedCompletionDate: this.estimateCompletionDate(test, variantAPerformance, variantBPerformance),
        };
    }
    generateNextSteps(test, recommendations) {
        const steps = [];
        if (test.status === 'COMPLETED') {
            if (test.winnerId) {
                steps.push(`Implement winning variant ${test.winnerId} across the campaign`);
                steps.push('Scale budget allocation to the winning variant');
                steps.push('Monitor performance of the implemented variant');
            }
            else {
                steps.push('No clear winner found - consider testing different variations');
                steps.push('Analyze test setup for potential improvements');
                steps.push('Consider combining best elements from both variants');
            }
        }
        else {
            steps.push('Continue monitoring test performance');
            steps.push('Review ML recommendations for optimization opportunities');
            steps.push('Ensure sufficient sample size for statistical significance');
        }
        recommendations.forEach(rec => {
            if (rec.type === 'SCALE' && rec.priority === 'HIGH') {
                steps.push(`High priority: ${rec.reasoning}`);
            }
        });
        return steps;
    }
    estimateCompletionDate(test, variantA, variantB) {
        if (test.status === 'COMPLETED') {
            return undefined;
        }
        const currentSampleSize = variantA.impressions + variantB.impressions;
        const remainingSampleSize = test.minSampleSize - currentSampleSize;
        if (remainingSampleSize <= 0) {
            return new Date();
        }
        const dailyTrafficRate = currentSampleSize / Math.max(1, (Date.now() - new Date(test.startDate).getTime()) / (1000 * 60 * 60 * 24));
        const daysRemaining = Math.ceil(remainingSampleSize / dailyTrafficRate);
        const completionDate = new Date();
        completionDate.setDate(completionDate.getDate() + daysRemaining);
        return completionDate;
    }
    performChiSquareTest(clicksA, conversionsA, clicksB, conversionsB) {
        const nonConversionsA = clicksA - conversionsA;
        const nonConversionsB = clicksB - conversionsB;
        const totalClicks = clicksA + clicksB;
        const totalConversions = conversionsA + conversionsB;
        const totalNonConversions = nonConversionsA + nonConversionsB;
        const expectedConversionsA = (totalConversions * clicksA) / totalClicks;
        const expectedNonConversionsA = (totalNonConversions * clicksA) / totalClicks;
        const expectedConversionsB = (totalConversions * clicksB) / totalClicks;
        const expectedNonConversionsB = (totalNonConversions * clicksB) / totalClicks;
        const chiSquare = Math.pow(conversionsA - expectedConversionsA, 2) / expectedConversionsA +
            Math.pow(nonConversionsA - expectedNonConversionsA, 2) / expectedNonConversionsA +
            Math.pow(conversionsB - expectedConversionsB, 2) / expectedConversionsB +
            Math.pow(nonConversionsB - expectedNonConversionsB, 2) / expectedNonConversionsB;
        const pValue = Math.exp(-chiSquare / 2);
        return {
            chiSquare,
            pValue,
            degreesOfFreedom: 1,
            significant: pValue < 0.05,
        };
    }
    performTTest(meanA, nA, meanB, nB) {
        const pooledVariance = (nA + nB) / ((nA - 1) + (nB - 1));
        const standardError = Math.sqrt(pooledVariance * (1 / nA + 1 / nB));
        const tStatistic = (meanA - meanB) / standardError;
        const pValue = 2 * (1 - this.normalCDF(Math.abs(tStatistic)));
        return {
            tStatistic,
            pValue,
            degreesOfFreedom: nA + nB - 2,
            significant: pValue < 0.05,
        };
    }
    calculateStatisticalPower(variantA, variantB) {
        const effectSize = Math.abs(variantA.conversionRate - variantB.conversionRate);
        const sampleSize = variantA.clicks + variantB.clicks;
        const power = Math.min(0.99, 0.5 + effectSize * Math.sqrt(sampleSize) * 0.1);
        return power;
    }
    calculateEffectSize(variantA, variantB) {
        const pooledStd = Math.sqrt((variantA.conversionRate + variantB.conversionRate) / 2);
        return Math.abs(variantA.conversionRate - variantB.conversionRate) / pooledStd;
    }
    monteCarloSimulation(alphaA, betaA, alphaB, betaB, iterations) {
        let aWins = 0;
        for (let i = 0; i < iterations; i++) {
            const sampleA = this.sampleBeta(alphaA, betaA);
            const sampleB = this.sampleBeta(alphaB, betaB);
            if (sampleA > sampleB) {
                aWins++;
            }
        }
        return aWins / iterations;
    }
    sampleBeta(alpha, beta) {
        const gammaA = this.sampleGamma(alpha);
        const gammaB = this.sampleGamma(beta);
        return gammaA / (gammaA + gammaB);
    }
    sampleGamma(shape) {
        return Math.random() * shape * 2;
    }
    calculateCredibleInterval(alpha, beta, confidence) {
        const mean = alpha / (alpha + beta);
        const variance = (alpha * beta) / ((alpha + beta) ** 2 * (alpha + beta + 1));
        const stdDev = Math.sqrt(variance);
        const zScore = confidence === 0.95 ? 1.96 : 2.58;
        return [
            Math.max(0, mean - zScore * stdDev),
            Math.min(1, mean + zScore * stdDev),
        ];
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
    calculateRequiredSampleSize(config) {
        const expectedEffectSize = 0.1;
        const power = 0.8;
        const alpha = 0.05;
        const zAlpha = 1.96;
        const zBeta = 0.84;
        const sampleSize = Math.pow(zAlpha + zBeta, 2) * 2 * 0.5 * (1 - 0.5) / Math.pow(expectedEffectSize, 2);
        return Math.ceil(sampleSize);
    }
    validateTestConfig(config) {
        if (!config.campaignId || !config.variantAId || !config.variantBId) {
            throw new Error('Missing required test configuration');
        }
        if (config.trafficSplit && (config.trafficSplit < 0.1 || config.trafficSplit > 0.9)) {
            throw new Error('Traffic split must be between 0.1 and 0.9');
        }
        if (config.minSampleSize && config.minSampleSize < 100) {
            throw new Error('Minimum sample size must be at least 100');
        }
        return Promise.resolve();
    }
    initializeTestMonitoring(testId) {
        this.logger.log(`Initialized monitoring for test: ${testId}`);
        return Promise.resolve();
    }
    async getTestResults(testId) {
        const test = await this.prisma.aBTest.findUnique({
            where: { id: testId },
            include: {
                variantA: true,
                variantB: true,
            },
        });
        if (!test) {
            throw new Error('Test not found');
        }
        const variantAPerformance = await this.getVariantPerformance(test.variantAId);
        const variantBPerformance = await this.getVariantPerformance(test.variantBId);
        return this.formatTestResult(test, variantAPerformance, variantBPerformance, test.mlRecommendations || []);
    }
    async getCampaignTests(campaignId) {
        const tests = await this.prisma.aBTest.findMany({
            where: { adCampaignId: campaignId },
            include: {
                variantA: true,
                variantB: true,
            },
        });
        const results = [];
        for (const test of tests) {
            const variantAPerformance = await this.getVariantPerformance(test.variantAId);
            const variantBPerformance = await this.getVariantPerformance(test.variantBId);
            results.push(this.formatTestResult(test, variantAPerformance, variantBPerformance, test.mlRecommendations || []));
        }
        return results;
    }
    async cancelTest(testId, reason) {
        await this.prisma.aBTest.update({
            where: { id: testId },
            data: {
                status: 'CANCELLED',
                results: {
                    cancellationReason: reason || 'Test cancelled by user',
                },
            },
        });
        this.logger.log(`Test cancelled: ${testId}`);
    }
};
exports.ABTestingService = ABTestingService;
__decorate([
    (0, schedule_1.Cron)(schedule_1.CronExpression.EVERY_HOUR),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], ABTestingService.prototype, "monitorActiveTests", null);
exports.ABTestingService = ABTestingService = ABTestingService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService,
        prisma_service_1.PrismaService])
], ABTestingService);
//# sourceMappingURL=ab-testing.service.js.map