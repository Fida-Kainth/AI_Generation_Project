import { ConfigService } from '@nestjs/config';
export interface TikTokPost {
    id: string;
    text: string;
    createdAt: Date;
    author: {
        id: string;
        username: string;
        displayName: string;
        avatarUrl?: string;
    };
    metrics: {
        likes: number;
        comments: number;
        shares: number;
        views: number;
    };
    videoUrl?: string;
    thumbnailUrl?: string;
    hashtags?: string[];
}
export declare class TikTokService {
    private configService;
    private readonly logger;
    private isConfigured;
    constructor(configService: ConfigService);
    private initializeTikTok;
    searchHashtags(keyword: string, options?: {
        maxResults?: number;
        cursor?: string;
    }): Promise<{
        posts: TikTokPost[];
        nextCursor?: string;
    }>;
    getTrendingHashtags(region?: string): Promise<any[]>;
    private searchMockHashtags;
    private getMockTrendingHashtags;
}
