import { BudgetOptimizationService } from './budget-optimization.service';
import { BudgetOptimizationRequest, BudgetOptimizationResult, PortfolioOptimization } from './budget-optimization.service';
export declare class BudgetOptimizationController {
    private readonly budgetOptimizationService;
    constructor(budgetOptimizationService: BudgetOptimizationService);
    optimizeCampaignBudget(req: any, request: BudgetOptimizationRequest): Promise<BudgetOptimizationResult>;
    optimizePortfolioBudget(req: any, body: {
        totalBudget: number;
        campaignIds: string[];
    }): Promise<PortfolioOptimization>;
    getOptimizationHistory(req: any, campaignId?: string, page?: number, limit?: number): Promise<any>;
    getOptimizationResult(optimizationId: string): Promise<any>;
    applyOptimization(optimizationId: string, req: any): Promise<void>;
    getBudgetRecommendations(campaignId: string, budget?: number, timeframe?: number): Promise<any>;
    getPerformanceAnalysis(campaignId: string, days?: number): Promise<any>;
    getBudgetTrends(campaignId: string, period?: string): Promise<any>;
    getBudgetAlerts(req: any): Promise<any>;
    setBudgetAlerts(req: any, body: {
        campaignId: string;
        alertType: string;
        threshold: number;
        enabled: boolean;
    }): Promise<void>;
    getOptimizationInsights(req: any): Promise<any>;
    getPortfolioPerformance(req: any): Promise<any>;
}
