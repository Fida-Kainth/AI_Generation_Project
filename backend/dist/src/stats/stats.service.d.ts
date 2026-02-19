import { PrismaService } from '../prisma/prisma.service';
export declare class StatsService {
    private prisma;
    constructor(prisma: PrismaService);
    getStats(): Promise<{
        userCount: number;
        campaignCount: number;
        clientCount: number;
        activeCampaigns: number;
    }>;
    getUserStats(userId: string): Promise<{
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
}
