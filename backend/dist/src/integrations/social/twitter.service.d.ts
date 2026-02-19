import { ConfigService } from '@nestjs/config';
export interface TwitterPost {
    id: string;
    text: string;
    createdAt: Date;
    metrics: {
        retweets: number;
        likes: number;
        replies: number;
        impressions?: number;
    };
}
export interface TwitterUser {
    id: string;
    username: string;
    name: string;
    followersCount: number;
    followingCount: number;
    tweetCount: number;
}
export declare class TwitterService {
    private configService;
    private readonly logger;
    private isConfigured;
    constructor(configService: ConfigService);
    private initializeTwitter;
    postTweet(text: string, options?: {
        replyTo?: string;
        mediaIds?: string[];
        scheduledAt?: Date;
    }): Promise<TwitterPost>;
    getUserTimeline(userId: string, options?: {
        maxResults?: number;
        sinceId?: string;
        untilId?: string;
    }): Promise<TwitterPost[]>;
    getUser(userId: string): Promise<TwitterUser>;
    searchTweets(accessToken: string, query: string, options?: {
        maxResults?: number;
        sinceId?: string;
        untilId?: string;
    }): Promise<any[]>;
    searchHashtags(accessToken: string, keyword: string, options?: {
        maxResults?: number;
        sinceId?: string;
        untilId?: string;
    }): Promise<any[]>;
    getTrendingTopics(woeid?: number): Promise<any[]>;
    uploadMedia(mediaData: Buffer, mediaType: string): Promise<{
        mediaId: string;
        mediaUrl: string;
    }>;
    getTweetAnalytics(tweetId: string): Promise<any>;
    followUser(userId: string): Promise<boolean>;
    private createMockTweet;
    private getMockTimeline;
    private getMockUser;
    private searchMockTweets;
    private getMockTrendingTopics;
    private uploadMockMedia;
    private getMockTweetAnalytics;
    private mockFollowUser;
    replyToTweet(accessToken: string, tweetId: string, text: string): Promise<{
        id: string;
    }>;
}
