import { PrismaService } from '../../prisma/prisma.service';
import { TwitterService } from '../../integrations/social/twitter.service';
import { InstagramService } from '../../integrations/social/instagram.service';
import { FacebookService } from '../../integrations/social/facebook.service';
import { LinkedInService } from '../../integrations/social/linkedin.service';
import { TikTokService } from '../../integrations/social/tiktok.service';
import { SocialPlatform } from '@prisma/client';
export interface HashtagSearchResult {
    platform: SocialPlatform;
    keyword: string;
    results: any[];
    totalCount: number;
    error?: string;
}
export interface HashtagSearchResponse {
    searchId: string;
    keyword: string;
    status: string;
    totalResults: number;
    platformResults: {
        [key: string]: HashtagSearchResult;
    };
    createdAt: Date;
    completedAt?: Date;
}
export declare class HashtagSearchService {
    private prisma;
    private twitterService;
    private instagramService;
    private facebookService;
    private linkedinService;
    private tiktokService;
    private readonly logger;
    constructor(prisma: PrismaService, twitterService: TwitterService, instagramService: InstagramService, facebookService: FacebookService, linkedinService: LinkedInService, tiktokService: TikTokService);
    searchHashtags(userId: string, keyword: string, options?: {
        maxResultsPerPlatform?: number;
        platforms?: SocialPlatform[];
    }): Promise<HashtagSearchResponse>;
    private searchPlatform;
    private savePlatformResults;
    private calculateEngagementRate;
    getSearchHistory(userId: string, options?: {
        limit?: number;
        offset?: number;
    }): Promise<{
        id: string;
        keyword: string;
        status: string;
        totalResults: number | null;
        createdAt: Date;
        completedAt: Date | null;
        platformCounts: {
            [key: string]: number;
        };
    }[]>;
    getSearchResults(searchId: string, userId: string): Promise<{
        searchId: string;
        keyword: string;
        status: string;
        totalResults: number | null;
        platformResults: {
            [key: string]: any[];
        };
        createdAt: Date;
        completedAt: Date | null;
    }>;
    private groupResultsByPlatform;
}
