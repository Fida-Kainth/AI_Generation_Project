import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma/prisma.service';
export interface ABTestConfig {
    campaignId: string;
    variantAId: string;
    variantBId: string;
    name: string;
    hypothesis?: string;
    trafficSplit?: number;
    minSampleSize?: number;
    maxDuration?: number;
    significanceLevel?: number;
    primaryMetric?: 'CTR' | 'CONVERSION_RATE' | 'ROAS' | 'CPA';
    secondaryMetrics?: string[];
}
export interface ABTestResult {
    testId: string;
    status: 'ACTIVE' | 'COMPLETED' | 'CANCELLED' | 'PAUSED';
    currentSampleSize: number;
    requiredSampleSize: number;
    statisticalSignificance: number;
    confidence: number;
    winner: 'A' | 'B' | 'NO_WINNER' | 'INCONCLUSIVE';
    variantA: {
        id: string;
        performance: TestVariantPerformance;
    };
    variantB: {
        id: string;
        performance: TestVariantPerformance;
    };
    mlRecommendations: MLRecommendation[];
    nextSteps: string[];
    estimatedCompletionDate?: Date;
}
export interface TestVariantPerformance {
    impressions: number;
    clicks: number;
    conversions: number;
    spend: number;
    revenue?: number;
    ctr: number;
    conversionRate: number;
    cpa: number;
    roas: number;
    confidence: number;
    statisticalPower: number;
}
export interface MLRecommendation {
    type: 'CONTINUE' | 'STOP' | 'MODIFY' | 'SCALE';
    confidence: number;
    reasoning: string;
    expectedImpact: string;
    priority: 'HIGH' | 'MEDIUM' | 'LOW';
}
export interface BayesianAnalysis {
    variantA: {
        posteriorMean: number;
        posteriorVariance: number;
        probabilityOfBeingBest: number;
        credibleInterval: [number, number];
    };
    variantB: {
        posteriorMean: number;
        posteriorVariance: number;
        probabilityOfBeingBest: number;
        credibleInterval: [number, number];
    };
    probabilityOfDifference: number;
    expectedLift: number;
    riskOfError: number;
}
export declare class ABTestingService {
    private configService;
    private prisma;
    private readonly logger;
    constructor(configService: ConfigService, prisma: PrismaService);
    createABTest(userId: string, config: ABTestConfig): Promise<any>;
    monitorActiveTests(): Promise<void>;
    updateTestResults(test: any): Promise<ABTestResult>;
    private getVariantPerformance;
    private simulateVariantPerformance;
    private performStatisticalAnalysis;
    private performBayesianAnalysis;
    private applyMLWinnerSelection;
    private calculateMultiCriteriaScores;
    private shouldConcludeTest;
    private determineWinner;
    private shouldStopEarly;
    private needsModification;
    private updateTestInDatabase;
    private formatTestResult;
    private generateNextSteps;
    private estimateCompletionDate;
    private performChiSquareTest;
    private performTTest;
    private calculateStatisticalPower;
    private calculateEffectSize;
    private monteCarloSimulation;
    private sampleBeta;
    private sampleGamma;
    private calculateCredibleInterval;
    private normalCDF;
    private erf;
    private calculateRequiredSampleSize;
    private validateTestConfig;
    private initializeTestMonitoring;
    getTestResults(testId: string): Promise<ABTestResult>;
    getCampaignTests(campaignId: string): Promise<ABTestResult[]>;
    cancelTest(testId: string, reason?: string): Promise<void>;
}
