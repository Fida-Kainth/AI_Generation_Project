import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma/prisma.service';
import { FacebookService } from '../../integrations/social/facebook.service';
import { InstagramService } from '../../integrations/social/instagram.service';
import { TwitterService } from '../../integrations/social/twitter.service';
import { LinkedInService } from '../../integrations/social/linkedin.service';
export interface KeywordCampaign {
    id: string;
    userId: string;
    businessName: string;
    businessDescription: string;
    keywords: string[];
    platforms: string[];
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}
export interface KeywordMatch {
    id: string;
    campaignId: string;
    platform: string;
    postId: string;
    commentId?: string;
    content: string;
    author: string;
    authorId: string;
    authorProfileUrl?: string;
    postUrl: string;
    matchedKeywords: string[];
    timestamp: Date;
    engagementStatus: 'PENDING' | 'ENGAGED' | 'SKIPPED' | 'FAILED';
    sentimentScore?: number;
}
export interface PlatformStatistics {
    platform: string;
    totalMatches: number;
    last1Hour: number;
    last24Hours: number;
    last7Days: number;
    last30Days: number;
    engagedCount: number;
    pendingCount: number;
    topKeywords: {
        keyword: string;
        count: number;
    }[];
}
export interface CampaignStatistics {
    campaignId: string;
    totalMatches: number;
    platformStats: PlatformStatistics[];
    recentMatches: KeywordMatch[];
    engagementRate: number;
    averageSentiment: number;
    lastScannedAt: Date;
}
export declare class KeywordMonitoringService {
    private readonly prisma;
    private readonly config;
    private readonly facebookService;
    private readonly instagramService;
    private readonly twitterService;
    private readonly linkedinService;
    private readonly logger;
    private activeCampaigns;
    constructor(prisma: PrismaService, config: ConfigService, facebookService: FacebookService, instagramService: InstagramService, twitterService: TwitterService, linkedinService: LinkedInService);
    createCampaign(userId: string, businessName: string, businessDescription: string, keywords: string[], platforms?: string[]): Promise<KeywordCampaign>;
    getUserCampaigns(userId: string): Promise<KeywordCampaign[]>;
    getCampaignStatistics(campaignId: string): Promise<CampaignStatistics>;
    scanAllCampaigns(): Promise<void>;
    scanCampaignKeywords(campaignId: string): Promise<KeywordMatch[]>;
    private scanPlatform;
    private scanFacebook;
    private scanInstagram;
    private scanTwitter;
    private scanLinkedIn;
    private scanReddit;
    private calculateTopKeywords;
    updateCampaignStatus(campaignId: string, isActive: boolean): Promise<void>;
    deleteCampaign(campaignId: string): Promise<void>;
}
