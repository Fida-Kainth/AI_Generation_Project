import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma/prisma.service';
export interface SocialContentResult {
    content: string;
    hashtags: string[];
    engagement: {
        expectedLikes: number;
        expectedShares: number;
        expectedComments: number;
        engagementRate: number;
    };
    metrics: any;
}
export interface TrendData {
    hashtag: string;
    mentions: number;
    engagement: number;
    trending: boolean;
    category: string;
}
export interface OptimalPostingTime {
    platform: string;
    bestTimes: string[];
    bestDays: string[];
    timezone: string;
}
export declare class SocialService {
    private configService;
    private prisma;
    private readonly logger;
    constructor(configService: ConfigService, prisma: PrismaService);
    generateSocialContent(platform: string, options?: any): Promise<SocialContentResult>;
    generateHashtags(platform: string, topic: string): Promise<string[]>;
    analyzeTrends(platform: string): Promise<TrendData[]>;
    getOptimalPostingTimes(platform: string, userId?: string): Promise<OptimalPostingTime>;
    schedulePost(platform: string, content: string, scheduledTime: Date, options?: any): Promise<any>;
    getEngagementInsights(platform: string, postId: string, userId: string): Promise<any>;
    autoRespondToComments(platform: string, postId: string, comments: any[]): Promise<any>;
    private generateMockSocialContent;
    private generateMockHashtags;
    private predictEngagement;
    private generateMockTrends;
    private getMockOptimalTimes;
    private generateMockEngagementInsights;
    private generateAutoResponse;
}
