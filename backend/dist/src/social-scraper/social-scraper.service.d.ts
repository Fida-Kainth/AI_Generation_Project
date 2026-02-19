import { PrismaService } from '../prisma/prisma.service';
import { PythonScraperService } from './python-scraper.service';
import { CreateScraperJobDto } from './dto/create-scraper-job.dto';
export declare class SocialScraperService {
    private prisma;
    private pythonScraper;
    private readonly logger;
    constructor(prisma: PrismaService, pythonScraper: PythonScraperService);
    createJob(userId: string, dto: CreateScraperJobDto): Promise<{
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
    getJob(jobId: string, userId: string): Promise<({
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
    getUserJobs(userId: string, limit?: number): Promise<({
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
    cancelJob(jobId: string, userId: string): Promise<{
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
    deleteJob(jobId: string, userId: string): Promise<{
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
    private startScrapingJob;
    getJobStats(userId: string): Promise<{
        total: number;
        pending: number;
        running: number;
        completed: number;
        failed: number;
        totalComments: number;
        totalReplies: number;
    }>;
    setupChromeProfile(userId: string): Promise<any>;
}
