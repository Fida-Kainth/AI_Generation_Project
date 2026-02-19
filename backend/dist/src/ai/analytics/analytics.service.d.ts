import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma/prisma.service';
export interface AnalyticsData {
    metrics: {
        totalCampaigns: number;
        activeCampaigns: number;
        totalClients: number;
        totalRevenue: number;
        monthlyGrowth: number;
    };
    performance: {
        campaignPerformance: any[];
        topPerformingContent: any[];
        clientSatisfaction: number;
        aiUsageStats: any;
    };
    predictions: {
        revenueForecast: any[];
        clientGrowth: any[];
        campaignROI: any[];
    };
    insights: string[];
}
export interface CampaignAnalytics {
    campaignId: string;
    name: string;
    type: string;
    metrics: {
        impressions: number;
        clicks: number;
        conversions: number;
        ctr: number;
        conversionRate: number;
        cost: number;
        roi: number;
    };
    trends: {
        daily: any[];
        weekly: any[];
        monthly: any[];
    };
}
export declare class AnalyticsService {
    private configService;
    private prisma;
    private readonly logger;
    constructor(configService: ConfigService, prisma: PrismaService);
    getAnalytics(userId: string, campaignId?: string, dateRange?: {
        start: Date;
        end: Date;
    }): Promise<AnalyticsData>;
    getCampaignAnalytics(campaignId: string, dateRange?: {
        start: Date;
        end: Date;
    }): Promise<CampaignAnalytics>;
    getAIUsageStats(userId: string, dateRange?: {
        start: Date;
        end: Date;
    }): Promise<any>;
    getClientAnalytics(userId: string): Promise<any>;
    getPredictiveAnalytics(userId: string): Promise<any>;
    getRealTimeMetrics(userId: string): Promise<any>;
    exportAnalytics(userId: string, format: 'csv' | 'json' | 'pdf', dateRange?: {
        start: Date;
        end: Date;
    }): Promise<any>;
    private getMetrics;
    private getPerformanceData;
    private getPredictions;
    private generateInsights;
    private calculateGrowth;
    private calculateUsageStats;
    private calculateClientAnalytics;
    private generateMockCampaignMetrics;
    private generateMockTrends;
    private generateMockCampaignPerformance;
    private generateMockTopContent;
    private generateMockAIUsageStats;
    private generateMockRevenueForecast;
    private generateMockClientGrowth;
    private generateMockCampaignROI;
    private generateMockPredictions;
    private generateMockRealTimeMetrics;
    private formatExportData;
}
