import { KeywordMonitoringService } from './keyword-monitoring.service';
import { AutomatedEngagementService, EngagementConfig } from './automated-engagement.service';
export declare class KeywordMonitoringController {
    private readonly keywordMonitoringService;
    private readonly automatedEngagementService;
    constructor(keywordMonitoringService: KeywordMonitoringService, automatedEngagementService: AutomatedEngagementService);
    createCampaign(req: any, body: {
        businessName: string;
        businessDescription: string;
        keywords: string[];
        platforms?: string[];
    }): Promise<{
        success: boolean;
        message: string;
        data: import("./keyword-monitoring.service").KeywordCampaign;
    }>;
    getUserCampaigns(req: any): Promise<{
        success: boolean;
        data: import("./keyword-monitoring.service").KeywordCampaign[];
    }>;
    getCampaignDetails(req: any, campaignId: string): Promise<{
        success: boolean;
        data: import("./keyword-monitoring.service").CampaignStatistics;
    }>;
    getCampaignStatistics(req: any, campaignId: string): Promise<{
        success: boolean;
        data: import("./keyword-monitoring.service").CampaignStatistics;
    }>;
    scanCampaign(req: any, campaignId: string): Promise<{
        success: boolean;
        message: string;
        data: {
            matchesFound: number;
            matches: import("./keyword-monitoring.service").KeywordMatch[];
        };
    }>;
    updateCampaignStatus(req: any, campaignId: string, body: {
        isActive: boolean;
    }): Promise<{
        success: boolean;
        message: string;
    }>;
    deleteCampaign(req: any, campaignId: string): Promise<{
        success: boolean;
        message: string;
    }>;
    startAutomatedEngagement(req: any, campaignId: string, body: EngagementConfig): Promise<{
        success: boolean;
        message: string;
    }>;
    stopAutomatedEngagement(req: any, campaignId: string): Promise<{
        success: boolean;
        message: string;
    }>;
    engagePendingMatches(req: any, campaignId: string): Promise<{
        success: boolean;
        message: string;
        data: {
            totalProcessed: number;
            successful: number;
            failed: number;
            skipped: number;
            results: import("./automated-engagement.service").EngagementResult[];
        };
    }>;
    getEngagementAnalytics(req: any, campaignId: string): Promise<{
        success: boolean;
        data: import("./automated-engagement.service").EngagementAnalytics;
    }>;
    getDashboardOverview(req: any): Promise<{
        success: boolean;
        data: {
            totalCampaigns: number;
            activeCampaigns: number;
            inactiveCampaigns: number;
            campaignsWithAutoEngagement: number;
            recentCampaigns: import("./keyword-monitoring.service").KeywordCampaign[];
        };
    }>;
}
