import { ConfigService } from '@nestjs/config';
export interface FacebookPostPayload {
    message: string;
    link?: string;
    imageUrl?: string;
    scheduledPublishTime?: Date;
}
export declare class FacebookService {
    private readonly config;
    private readonly logger;
    private readonly graphBaseUrl;
    private readonly graphVersion;
    constructor(config: ConfigService);
    publishPagePost(accessToken: string, pageId: string, payload: FacebookPostPayload): Promise<any>;
    private publishPhoto;
    private getAccessToken;
    searchPosts(query: string, accessToken?: string, options?: {
        maxResults?: number;
        pageId?: string;
    }): Promise<any[]>;
    private searchPagePosts;
    private searchPublicPosts;
    private searchPages;
    searchPostsByKeyword(keyword: string, maxResults?: number): Promise<any[]>;
    private getPagePosts;
    searchHashtags(keyword: string, accessToken?: string, options?: {
        maxResults?: number;
        pageId?: string;
    }): Promise<any[]>;
    private searchHashtagPosts;
    getPostComments(postId: string, accessToken?: string, options?: {
        maxResults?: number;
    }): Promise<any[]>;
    private constructFacebookUrl;
    extractHashtags(text: string): string[];
    extractHashtagsFromPosts(posts: any[]): string[];
    postComment(accessToken: string, postOrCommentId: string, message: string): Promise<{
        id: string;
    }>;
}
