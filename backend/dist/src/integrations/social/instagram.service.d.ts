import { ConfigService } from '@nestjs/config';
export interface InstagramPostPayload {
    caption: string;
    imageUrl?: string;
    videoUrl?: string;
    scheduledPublishTime?: Date;
}
export declare class InstagramService {
    private readonly config;
    private readonly logger;
    private readonly graphBaseUrl;
    private readonly graphVersion;
    constructor(config: ConfigService);
    publishPost(accessToken: string, instagramBusinessAccountId: string, payload: InstagramPostPayload): Promise<any>;
    searchPostsByKeyword(keyword: string, maxResults?: number): Promise<any[]>;
    private getAccessToken;
    searchHashtags(keyword: string, accessToken?: string, options?: {
        maxResults?: number;
        instagramBusinessAccountId?: string;
    }): Promise<any[]>;
    private searchHashtagMedia;
    private getHashtagId;
    private searchMediaByKeyword;
    private searchAccounts;
    private getAccountMedia;
    searchPosts(query: string, accessToken?: string, options?: {
        maxResults?: number;
        instagramBusinessAccountId?: string;
    }): Promise<any[]>;
    getPostComments(postId: string, accessToken?: string, options?: {
        maxResults?: number;
    }): Promise<any[]>;
    private constructInstagramUrl;
    extractHashtags(text: string): string[];
    postComment(accessToken: string, mediaId: string, text: string): Promise<{
        id: string;
    }>;
    replyToComment(accessToken: string, commentId: string, text: string): Promise<{
        id: string;
    }>;
}
