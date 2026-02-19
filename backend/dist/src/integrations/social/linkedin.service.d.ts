import { ConfigService } from '@nestjs/config';
export interface LinkedInPostPayload {
    authorUrn: string;
    text: string;
    media?: Array<{
        media: string;
        status?: 'READY' | 'PROCESSING';
        description?: string;
        title?: string;
    }>;
    visibility?: 'PUBLIC' | 'CONNECTIONS';
}
export interface LinkedInMessagePayload {
    recipients: string[];
    subject?: string;
    text: string;
}
export declare class LinkedInService {
    private readonly config;
    private readonly logger;
    private readonly apiBase;
    constructor(config: ConfigService);
    publishPost(accessToken: string, payload: LinkedInPostPayload): Promise<any>;
    sendMessage(accessToken: string, payload: LinkedInMessagePayload): Promise<any>;
    searchHashtags(keyword: string, accessToken?: string, options?: {
        maxResults?: number;
    }): Promise<any[]>;
    private searchMockHashtags;
    searchPosts(accessToken: string, keyword: string, options?: {
        maxResults?: number;
    }): Promise<any[]>;
    postComment(accessToken: string, postId: string, text: string): Promise<{
        id: string;
    }>;
}
