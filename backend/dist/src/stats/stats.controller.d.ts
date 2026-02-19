import { StatsService } from './stats.service';
export declare class StatsController {
    private readonly statsService;
    constructor(statsService: StatsService);
    getStats(req: any): Promise<{
        userId: string;
        totalCampaigns: number;
        totalClients: number;
        totalContent: number;
        totalSocialPosts: number;
        activeCampaigns: number;
    }>;
    getSystemStats(): Promise<{
        totalUsers: number;
        totalClients: number;
        totalCampaigns: number;
        totalContent: number;
        totalSocialPosts: number;
        totalChatbots: number;
        totalRevenue: number;
    }>;
    getUserStats(userId: string): Promise<{
        userId: string;
        totalCampaigns: number;
        totalClients: number;
        totalContent: number;
        totalSocialPosts: number;
        activeCampaigns: number;
    }>;
}
