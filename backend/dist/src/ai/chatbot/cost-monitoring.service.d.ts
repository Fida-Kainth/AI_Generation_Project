import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma/prisma.service';
export declare class CostMonitoringService {
    private configService;
    private prisma;
    private readonly logger;
    constructor(configService: ConfigService, prisma: PrismaService);
    getUserCostSummary(userId: string, period?: 'day' | 'week' | 'month'): Promise<{
        period: "week" | "day" | "month";
        totalCost: number;
        totalTokens: number;
        totalRequests: number;
        averageCostPerRequest: number;
        averageTokensPerRequest: number;
        limits: {
            daily: any;
            monthly: any;
        };
        usage: {
            dailyPercentage: number;
            monthlyPercentage: number;
        };
        isOverLimit: {
            daily: boolean;
            monthly: boolean;
        };
    }>;
    getAllUsersCostSummary(period?: 'day' | 'week' | 'month'): Promise<{
        period: "week" | "day" | "month";
        totalCost: number;
        totalTokens: number;
        totalRequests: number;
        uniqueUsers: number;
        averageCostPerRequest: number;
        averageTokensPerRequest: number;
        averageCostPerUser: number;
    }>;
    getTopUsersByCost(limit?: number, period?: 'day' | 'week' | 'month'): Promise<{
        user: {
            id: string;
            email: string;
            name: string | null;
        };
        totalCost: number;
        totalTokens: number;
        totalRequests: number;
    }[]>;
    checkUsersApproachingLimits(): Promise<{
        dailyAlerts: {
            userId: string;
            cost: number;
            limit: any;
            percentage: number;
        }[];
        monthlyAlerts: {
            userId: string;
            cost: number;
            limit: any;
            percentage: number;
        }[];
    }>;
    dailyCostMonitoring(): Promise<void>;
    private getCostConfig;
}
