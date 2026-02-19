import { PredictiveAnalyticsService } from './predictive-analytics.service';
import { PerformancePrediction, AudiencePrediction, BudgetOptimizationPrediction, CompetitiveAnalysis } from './predictive-analytics.service';
export declare class PredictiveAnalyticsController {
    private readonly predictiveAnalyticsService;
    constructor(predictiveAnalyticsService: PredictiveAnalyticsService);
    predictCampaignPerformance(req: any, body: {
        campaignId: string;
        timeHorizon?: number;
    }): Promise<PerformancePrediction>;
    predictAudiencePerformance(req: any, body: {
        campaignId: string;
        targetAudience: any;
    }): Promise<AudiencePrediction>;
    predictBudgetOptimization(req: any, body: {
        campaignId: string;
        totalBudget: number;
    }): Promise<BudgetOptimizationPrediction>;
    analyzeCompetitiveLandscape(req: any, body: {
        campaignId: string;
        keywords: string[];
    }): Promise<CompetitiveAnalysis>;
    trainMLModels(req: any, body: {
        modelType: string;
    }): Promise<any>;
    getPredictionHistory(req: any, campaignId?: string, modelType?: string, page?: number, limit?: number): Promise<any>;
    getModelMetrics(modelType: string, req: any): Promise<any>;
    getConfidenceScores(campaignId: string): Promise<any>;
    getAccuracyReport(req: any, timeframe?: string): Promise<any>;
    getPredictionInsights(campaignId: string): Promise<any>;
}
