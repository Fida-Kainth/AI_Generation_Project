import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma/prisma.service';
export interface PerformancePrediction {
    campaignId: string;
    timeHorizon: number;
    predictions: {
        impressions: number[];
        clicks: number[];
        conversions: number[];
        spend: number[];
        revenue: number[];
        ctr: number[];
        cpc: number[];
        roas: number[];
    };
    confidence: number;
    riskFactors: string[];
    opportunities: string[];
    recommendations: string[];
}
export interface AudiencePrediction {
    campaignId: string;
    targetAudience: any;
    predictedPerformance: {
        ctr: number;
        conversionRate: number;
        cpa: number;
        roas: number;
        confidence: number;
    };
    similarAudiences: Array<{
        audience: string;
        similarity: number;
        expectedPerformance: any;
    }>;
    recommendations: string[];
}
export interface BudgetOptimizationPrediction {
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
        devices: Record<string, number>;
    };
    projections: {
        impressions: number;
        clicks: number;
        conversions: number;
        spend: number;
        revenue: number;
    };
    recommendations: string[];
}
export interface CompetitiveAnalysis {
    campaignId: string;
    competitors: Array<{
        name: string;
        estimatedSpend: number;
        estimatedCtr: number;
        estimatedPosition: number;
        strengths: string[];
        weaknesses: string[];
    }>;
    marketOpportunities: string[];
    competitiveGaps: string[];
    recommendations: string[];
}
export declare class PredictiveAnalyticsService {
    private configService;
    private prisma;
    private readonly logger;
    private openai;
    constructor(configService: ConfigService, prisma: PrismaService);
    predictCampaignPerformance(userId: string, campaignId: string, timeHorizon?: number): Promise<PerformancePrediction>;
    predictAudiencePerformance(userId: string, campaignId: string, targetAudience: any): Promise<AudiencePrediction>;
    predictBudgetOptimization(userId: string, campaignId: string, totalBudget: number): Promise<BudgetOptimizationPrediction>;
    analyzeCompetitiveLandscape(userId: string, campaignId: string, keywords: string[]): Promise<CompetitiveAnalysis>;
    trainMLModels(userId: string, modelType: string): Promise<any>;
    private analyzeHistoricalPerformance;
    private applyMLPredictionModels;
    private generatePerformanceInsights;
    private findSimilarAudiences;
    private calculateAudiencePerformance;
    private generateAudienceRecommendations;
    private analyzePerformanceByDimensions;
    private calculateOptimalAllocation;
    private projectOptimizedPerformance;
    private generateBudgetRecommendations;
    private identifyCompetitors;
    private analyzeCompetitivePositioning;
    private identifyMarketOpportunities;
    private generateCompetitiveRecommendations;
    private calculateTrends;
    private calculateAverages;
    private detectSeasonality;
    private calculateVolatility;
    private generateTimeSeries;
    private calculatePredictionConfidence;
    private identifyRiskFactors;
    private identifyOpportunities;
    private generatePerformanceRecommendations;
    private analyzeKeywordPerformance;
    private analyzeAudiencePerformance;
    private analyzeTimeSlotPerformance;
    private analyzeDevicePerformance;
    private analyzeDemographicPerformance;
    private allocateKeywordBudget;
    private allocateAudienceBudget;
    private allocateTimeSlotBudget;
    private allocateDeviceBudget;
    private calculateOptimizationMultiplier;
    private calculateOptimizationConfidence;
    private calculateMarketShare;
    private identifyCompetitiveGaps;
    private identifyCompetitiveOpportunities;
    private getTrainingData;
    private simulateModelTraining;
}
