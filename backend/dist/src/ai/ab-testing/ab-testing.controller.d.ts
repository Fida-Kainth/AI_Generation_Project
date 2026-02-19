import { ABTestingService } from './ab-testing.service';
import { ABTestConfig, ABTestResult } from './ab-testing.service';
export declare class ABTestingController {
    private readonly abTestingService;
    constructor(abTestingService: ABTestingService);
    createABTest(req: any, config: ABTestConfig): Promise<any>;
    getTestResults(testId: string): Promise<ABTestResult>;
    getCampaignTests(campaignId: string): Promise<ABTestResult[]>;
    cancelTest(testId: string, body: {
        reason?: string;
    }): Promise<void>;
    getTestMonitoring(testId: string): Promise<any>;
    getTestAnalytics(testId: string): Promise<any>;
    getActiveTests(req: any): Promise<any[]>;
    getTestTrends(testId: string, days?: number): Promise<any>;
    getTestRecommendations(testId: string): Promise<any>;
    pauseTest(testId: string, body: {
        reason?: string;
    }): Promise<void>;
    resumeTest(testId: string): Promise<void>;
    getTestSummary(testId: string): Promise<any>;
    exportTestResults(testId: string, format?: 'json' | 'csv'): Promise<any>;
}
