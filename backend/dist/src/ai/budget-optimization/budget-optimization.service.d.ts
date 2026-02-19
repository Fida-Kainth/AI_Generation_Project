import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma/prisma.service';
export interface BudgetOptimizationRequest {
    campaignId: string;
    totalBudget: number;
    timeframe: number;
    targetROAS?: number;
    maxDailyBudget?: number;
    minDailyBudget?: number;
    optimizationGoals?: ('MAXIMIZE_CONVERSIONS' | 'MINIMIZE_CPA' | 'MAXIMIZE_ROAS' | 'BALANCED')[];
    constraints?: {
        keywordBidLimits?: Record<string, {
            min: number;
            max: number;
        }>;
        audienceLimits?: Record<string, {
            min: number;
            max: number;
        }>;
        timeSlotLimits?: Record<string, {
            min: number;
            max: number;
        }>;
        deviceLimits?: Record<string, {
            min: number;
            max: number;
        }>;
    };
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
        devices: Record<string, number>;
        adGroups: Record<string, number>;
    };
    projections: {
        impressions: number;
        clicks: number;
        conversions: number;
        spend: number;
        revenue: number;
        ctr: number;
        cpc: number;
        cpa: number;
        roas: number;
    };
    improvements: {
        metric: string;
        currentValue: number;
        optimizedValue: number;
        improvement: number;
        impact: 'HIGH' | 'MEDIUM' | 'LOW';
    }[];
    recommendations: BudgetRecommendation[];
    riskAssessment: RiskAssessment;
    implementationPlan: ImplementationPlan;
}
export interface BudgetRecommendation {
    type: 'INCREASE_BUDGET' | 'DECREASE_BUDGET' | 'REALLOCATE_BUDGET' | 'ADD_TARGETING' | 'REMOVE_TARGETING';
    target: string;
    currentAllocation: number;
    recommendedAllocation: number;
    reason: string;
    expectedImpact: {
        metric: string;
        improvement: number;
        confidence: number;
    };
    priority: 'HIGH' | 'MEDIUM' | 'LOW';
    implementation: 'IMMEDIATE' | 'GRADUAL' | 'TEST_FIRST';
}
export interface RiskAssessment {
    overallRisk: 'LOW' | 'MEDIUM' | 'HIGH';
    risks: Array<{
        type: 'BUDGET_OVERSPEND' | 'PERFORMANCE_DECLINE' | 'MARKET_VOLATILITY' | 'COMPETITION_INCREASE';
        probability: number;
        impact: 'LOW' | 'MEDIUM' | 'HIGH';
        description: string;
        mitigation: string;
    }>;
    confidence: number;
}
export interface ImplementationPlan {
    phases: Array<{
        phase: number;
        name: string;
        duration: number;
        changes: string[];
        expectedOutcome: string;
        monitoringMetrics: string[];
    }>;
    totalDuration: number;
    successCriteria: string[];
    fallbackPlan: string;
}
export interface PortfolioOptimization {
    userId: string;
    totalBudget: number;
    campaigns: Array<{
        campaignId: string;
        currentBudget: number;
        optimizedBudget: number;
        expectedROI: number;
        priority: number;
    }>;
    allocation: Record<string, number>;
    expectedPortfolioROI: number;
    riskDiversification: number;
}
export declare class BudgetOptimizationService {
    private configService;
    private prisma;
    private readonly logger;
    constructor(configService: ConfigService, prisma: PrismaService);
    optimizeCampaignBudget(userId: string, request: BudgetOptimizationRequest): Promise<BudgetOptimizationResult>;
    optimizePortfolioBudget(userId: string, totalBudget: number, campaignIds: string[]): Promise<PortfolioOptimization>;
    autoOptimizeBudgets(): Promise<void>;
    private analyzeCampaignPerformance;
    private applyOptimizationAlgorithms;
    private runMultiObjectiveOptimization;
    private applyMLPredictions;
    private calculateOptimalAllocation;
    private projectOptimizedPerformance;
    private generateBudgetRecommendations;
    private assessOptimizationRisks;
    private createImplementationPlan;
    private calculateImprovements;
    private applyPortfolioOptimization;
    private performAutoOptimization;
    private getDefaultPerformanceAnalysis;
    private calculateOverallPerformance;
    private analyzePerformanceByKeywords;
    private analyzePerformanceByAudiences;
    private analyzePerformanceByTimeSlots;
    private analyzePerformanceByDevices;
    private analyzePerformanceByAdGroups;
    private analyzePerformanceTrends;
    private detectSeasonality;
    private calculateVolatility;
    private generateInitialSolution;
    private generatePopulation;
    private evaluateSolution;
    private selectBestSolution;
    private applyGeneticOperations;
    private getDefaultMLPredictions;
    private predictKeywordPerformance;
    private predictAudiencePerformance;
    private predictTimeSlotPerformance;
    private calculateOptimizationConfidence;
    private calculateOptimizationMultipliers;
    private allocateKeywordBudget;
    private allocateAudienceBudget;
    private allocateTimeSlotBudget;
    private allocateDeviceBudget;
    private allocateAdGroupBudget;
    private generateKeywordRecommendations;
    private generateAudienceRecommendations;
    private generateTimeSlotRecommendations;
    private generateDeviceRecommendations;
    private calculateOverallRisk;
    private calculateCampaignPriority;
    private optimizePortfolioAllocation;
    private calculateRiskDiversification;
    private needsOptimization;
    private applyBudgetOptimization;
}
