import { SocialScraperService } from './social-scraper.service';
import { CreateScraperJobDto } from './dto/create-scraper-job.dto';
interface AuthRequest extends Request {
    user: {
        id: string;
    };
}
export declare class SocialScraperController {
    private readonly scraperService;
    constructor(scraperService: SocialScraperService);
    createJob(req: AuthRequest, dto: CreateScraperJobDto): Promise<{
        comments: {
            id: string;
            createdAt: Date;
            platform: import(".prisma/client").$Enums.SocialPlatform;
            comment: string;
            username: string | null;
            postUrl: string;
            jobId: string;
            timePosted: string | null;
            hoursAgo: number | null;
        }[];
        replies: {
            id: string;
            createdAt: Date;
            status: import(".prisma/client").$Enums.ReplyStatus;
            commentId: string;
            username: string;
            errorMessage: string | null;
            jobId: string;
            replyText: string;
            repliedAt: Date | null;
        }[];
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
        status: import(".prisma/client").$Enums.ScraperStatus;
        platform: import(".prisma/client").$Enums.SocialPlatform;
        progress: number;
        startedAt: Date | null;
        completedAt: Date | null;
        errorMessage: string | null;
        keyword: string;
        totalComments: number;
        googlePages: number;
        replyLimit: number;
        totalReplies: number;
    }>;
    getJobs(req: AuthRequest, limit?: string): Promise<({
        _count: {
            comments: number;
            replies: number;
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
        status: import(".prisma/client").$Enums.ScraperStatus;
        platform: import(".prisma/client").$Enums.SocialPlatform;
        progress: number;
        startedAt: Date | null;
        completedAt: Date | null;
        errorMessage: string | null;
        keyword: string;
        totalComments: number;
        googlePages: number;
        replyLimit: number;
        totalReplies: number;
    })[]>;
    getJob(req: AuthRequest, id: string): Promise<({
        comments: ({
            reply: {
                id: string;
                createdAt: Date;
                status: import(".prisma/client").$Enums.ReplyStatus;
                commentId: string;
                username: string;
                errorMessage: string | null;
                jobId: string;
                replyText: string;
                repliedAt: Date | null;
            } | null;
        } & {
            id: string;
            createdAt: Date;
            platform: import(".prisma/client").$Enums.SocialPlatform;
            comment: string;
            username: string | null;
            postUrl: string;
            jobId: string;
            timePosted: string | null;
            hoursAgo: number | null;
        })[];
        replies: {
            id: string;
            createdAt: Date;
            status: import(".prisma/client").$Enums.ReplyStatus;
            commentId: string;
            username: string;
            errorMessage: string | null;
            jobId: string;
            replyText: string;
            repliedAt: Date | null;
        }[];
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
        status: import(".prisma/client").$Enums.ScraperStatus;
        platform: import(".prisma/client").$Enums.SocialPlatform;
        progress: number;
        startedAt: Date | null;
        completedAt: Date | null;
        errorMessage: string | null;
        keyword: string;
        totalComments: number;
        googlePages: number;
        replyLimit: number;
        totalReplies: number;
    }) | null>;
    cancelJob(req: AuthRequest, id: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
        status: import(".prisma/client").$Enums.ScraperStatus;
        platform: import(".prisma/client").$Enums.SocialPlatform;
        progress: number;
        startedAt: Date | null;
        completedAt: Date | null;
        errorMessage: string | null;
        keyword: string;
        totalComments: number;
        googlePages: number;
        replyLimit: number;
        totalReplies: number;
    }>;
    deleteJob(req: AuthRequest, id: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
        status: import(".prisma/client").$Enums.ScraperStatus;
        platform: import(".prisma/client").$Enums.SocialPlatform;
        progress: number;
        startedAt: Date | null;
        completedAt: Date | null;
        errorMessage: string | null;
        keyword: string;
        totalComments: number;
        googlePages: number;
        replyLimit: number;
        totalReplies: number;
    }>;
    getStats(req: AuthRequest): Promise<{
        total: number;
        pending: number;
        running: number;
        completed: number;
        failed: number;
        totalComments: number;
        totalReplies: number;
    }>;
    setupChromeProfile(req: AuthRequest): Promise<any>;
}
export {};
