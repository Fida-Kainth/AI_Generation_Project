import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma/prisma.service';
export interface KeywordResearchResult {
    keyword: string;
    searchVolume: number;
    difficulty: number;
    cpc: number;
    competition: 'Low' | 'Medium' | 'High';
    trends: number[];
    aiInsights?: string;
    relatedKeywords?: string[];
    longTailVariations?: string[];
}
export interface KeywordResearchRequest {
    topic: string;
    language?: string;
    location?: string;
    maxKeywords?: number;
    includeLongTail?: boolean;
    includeRelated?: boolean;
}
export interface AdPerformancePrediction {
    campaignId: string;
    predictedCtr: number;
    predictedCpc: number;
    predictedConversions: number;
    predictedROAS: number;
    confidence: number;
    recommendations: string[];
}
export interface ABTestResult {
    testId: string;
    variantA: {
        id: string;
        performance: {
            impressions: number;
            clicks: number;
            conversions: number;
            ctr: number;
            conversionRate: number;
        };
    };
    variantB: {
        id: string;
        performance: {
            impressions: number;
            clicks: number;
            conversions: number;
            ctr: number;
            conversionRate: number;
        };
    };
    winner: 'A' | 'B' | 'No Winner';
    confidence: number;
    statisticalSignificance: number;
    recommendation: string;
}
export interface BudgetOptimizationResult {
    campaignId: string;
    currentBudget: number;
    optimizedBudget: number;
    expectedROI: number;
    confidence: number;
    allocation: {
        daily: number;
        keywords: Record<string, number>;
        audiences: Record<string, number>;
        timeSlots: Record<string, number>;
    };
    recommendations: string[];
}
export declare class SEOAdsOptimizationService {
    private configService;
    private prisma;
    private readonly logger;
    private openai;
    constructor(configService: ConfigService, prisma: PrismaService);
    researchKeywordsWithAI(userId: string, request: KeywordResearchRequest): Promise<KeywordResearchResult[]>;
    private generateKeywordsWithAI;
    private enhanceKeywordsWithMarketData;
    private generateAIInsights;
    private generateKeywordRecommendations;
    predictAdPerformance(userId: string, campaignData: any): Promise<AdPerformancePrediction>;
    private calculatePerformancePrediction;
    private calculateAudienceQuality;
    private calculateKeywordQuality;
    private generatePerformanceRecommendations;
    runABTest(userId: string, testData: {
        campaignId: string;
        variantAId: string;
        variantBId: string;
        name: string;
        hypothesis?: string;
        trafficSplit?: number;
        minSampleSize?: number;
    }): Promise<any>;
    monitorABTest(testId: string): Promise<ABTestResult>;
    private simulateAdPerformance;
    private calculateStatisticalSignificance;
    private normalCDF;
    private erf;
    private determineWinner;
    private generateABTestRecommendation;
    optimizeBudget(userId: string, campaignId: string, constraints: {
        totalBudget: number;
        timeframe: number;
        targetROAS?: number;
        maxDailyBudget?: number;
    }): Promise<BudgetOptimizationResult>;
    private analyzeHistoricalPerformance;
    private generateBudgetOptimization;
    private identifyOptimizationOpportunities;
    private optimizeKeywordAllocation;
    private optimizeAudienceAllocation;
    private optimizeTimeAllocation;
    private calculateExpectedROI;
    private calculateOptimizationConfidence;
    private generateBudgetRecommendations;
    private identifyBestKeywords;
    private identifyBestAudiences;
    private identifyBestTimes;
    private generateKeywordInsights;
    private calculateOverallCompetition;
    private generateTrendData;
    private generateMockKeywords;
}
