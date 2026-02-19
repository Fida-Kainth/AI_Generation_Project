import { HashtagSearchService } from './hashtag-search.service';
import { SocialPlatform } from '@prisma/client';
interface AuthenticatedRequest extends Request {
    user: {
        sub: string;
        email: string;
    };
}
export declare class HashtagSearchController {
    private readonly hashtagSearchService;
    constructor(hashtagSearchService: HashtagSearchService);
    searchHashtags(req: AuthenticatedRequest, body: {
        keyword: string;
        maxResultsPerPlatform?: number;
        platforms?: SocialPlatform[];
    }): Promise<import("./hashtag-search.service").HashtagSearchResponse>;
    getSearchHistory(req: AuthenticatedRequest, limit?: string, offset?: string): Promise<{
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
    getSearchResults(req: AuthenticatedRequest, searchId: string): Promise<{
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
}
export {};
