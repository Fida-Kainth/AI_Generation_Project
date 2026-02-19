import { SEOAdsOptimizationService } from './seo-ads-optimization.service';
import { KeywordResearchRequest, KeywordResearchResult, AdPerformancePrediction, ABTestResult, BudgetOptimizationResult } from './seo-ads-optimization.service';
export declare class SEOAdsOptimizationController {
    private readonly seoAdsOptimizationService;
    constructor(seoAdsOptimizationService: SEOAdsOptimizationService);
    researchKeywords(req: any, request: KeywordResearchRequest): Promise<KeywordResearchResult[]>;
    predictPerformance(req: any, campaignData: any): Promise<AdPerformancePrediction>;
    runABTest(req: any, testData: {
        campaignId: string;
        variantAId: string;
        variantBId: string;
        name: string;
        hypothesis?: string;
        trafficSplit?: number;
        minSampleSize?: number;
    }): Promise<any>;
    getABTestResults(testId: string): Promise<ABTestResult>;
    optimizeBudget(req: any, constraints: {
        campaignId: string;
        totalBudget: number;
        timeframe: number;
        targetROAS?: number;
        maxDailyBudget?: number;
    }): Promise<BudgetOptimizationResult>;
    getKeywordResearchHistory(req: any, page?: number, limit?: number): Promise<any>;
    getPredictionsHistory(req: any, campaignId?: string, page?: number, limit?: number): Promise<any>;
    getCampaignABTests(campaignId: string): Promise<any[]>;
    cancelABTest(testId: string, body: {
        reason?: string;
    }): Promise<void>;
    getBudgetOptimizationHistory(req: any, campaignId?: string, page?: number, limit?: number): Promise<any>;
    applyBudgetOptimization(optimizationId: string, req: any): Promise<void>;
    getOptimizationInsights(campaignId: string): Promise<any>;
}
