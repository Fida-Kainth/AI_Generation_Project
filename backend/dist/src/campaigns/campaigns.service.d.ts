import { PrismaService } from "../prisma/prisma.service";
import { CreateCampaignDto } from "./dto/create-campaign.dto";
import { UpdateCampaignDto } from "./dto/update-campaign.dto";
import { WorkflowsService } from "../workflows/workflows.service";
import { ChatbotService } from "../ai/chatbot/chatbot.service";
export declare class CampaignsService {
    private prisma;
    private readonly workflows;
    private readonly chatbotService?;
    private readonly logger;
    constructor(prisma: PrismaService, workflows: WorkflowsService, chatbotService?: ChatbotService | undefined);
    list(userId: string, isAdmin?: boolean): import(".prisma/client").Prisma.PrismaPromise<({
        user: {
            id: string;
            email: string;
            name: string | null;
            company: string | null;
        };
    } & {
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
        description: string | null;
        type: import(".prisma/client").$Enums.CampaignType;
        plan: string | null;
        status: string;
        startDate: Date | null;
        endDate: Date | null;
        budget: number | null;
        metrics: import("@prisma/client/runtime/library").JsonValue | null;
        settings: import("@prisma/client/runtime/library").JsonValue | null;
        clientId: string | null;
    })[]>;
    findOne(id: string, authenticatedUserId: string, isAdmin?: boolean): Promise<{
        user: {
            id: string;
            email: string;
            name: string | null;
            company: string | null;
        };
    } & {
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
        description: string | null;
        type: import(".prisma/client").$Enums.CampaignType;
        plan: string | null;
        status: string;
        startDate: Date | null;
        endDate: Date | null;
        budget: number | null;
        metrics: import("@prisma/client/runtime/library").JsonValue | null;
        settings: import("@prisma/client/runtime/library").JsonValue | null;
        clientId: string | null;
    }>;
    create(dto: CreateCampaignDto, authenticatedUserId?: string): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
        description: string | null;
        type: import(".prisma/client").$Enums.CampaignType;
        plan: string | null;
        status: string;
        startDate: Date | null;
        endDate: Date | null;
        budget: number | null;
        metrics: import("@prisma/client/runtime/library").JsonValue | null;
        settings: import("@prisma/client/runtime/library").JsonValue | null;
        clientId: string | null;
    }>;
    update(authenticatedUserId: string, id: string, dto: UpdateCampaignDto, isAdmin?: boolean): Promise<{
        chatbots: {
            analytics: import("@prisma/client/runtime/library").JsonValue | null;
            id: string;
            name: string;
            createdAt: Date;
            updatedAt: Date;
            userId: string;
            description: string | null;
            status: import(".prisma/client").$Enums.ChatbotStatus;
            apiKey: string | null;
            settings: import("@prisma/client/runtime/library").JsonValue | null;
            clientId: string | null;
            campaignId: string | null;
            platform: string | null;
            webhookUrl: string | null;
            trainingData: import("@prisma/client/runtime/library").JsonValue | null;
        }[];
    } & {
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
        description: string | null;
        type: import(".prisma/client").$Enums.CampaignType;
        plan: string | null;
        status: string;
        startDate: Date | null;
        endDate: Date | null;
        budget: number | null;
        metrics: import("@prisma/client/runtime/library").JsonValue | null;
        settings: import("@prisma/client/runtime/library").JsonValue | null;
        clientId: string | null;
    }>;
    delete(id: string, authenticatedUserId: string, isAdmin?: boolean): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
        description: string | null;
        type: import(".prisma/client").$Enums.CampaignType;
        plan: string | null;
        status: string;
        startDate: Date | null;
        endDate: Date | null;
        budget: number | null;
        metrics: import("@prisma/client/runtime/library").JsonValue | null;
        settings: import("@prisma/client/runtime/library").JsonValue | null;
        clientId: string | null;
    }>;
    getInstagramPostsForDashboard(userId: string, refresh?: boolean): Promise<{
        posts: {
            id: string;
            content: string;
            hashtags: string;
            platform: import(".prisma/client").$Enums.SocialPlatform;
            metrics: import("@prisma/client/runtime/library").JsonValue;
            postedAt: Date | null;
            createdAt: Date;
            platformPostId: string | null;
            permalink: any;
            mediaUrls: string;
            campaign: {
                id: string;
                name: string;
                status: string;
            } | null;
            comments: {
                id: string;
                content: string;
                authorName: string;
                authorAvatar: string | null;
                createdAt: Date;
                sentiment: import(".prisma/client").$Enums.CommentSentiment | null;
            }[];
            commentCount: number;
        }[];
        hashtags: {
            tag: string;
            volume: number;
            relevanceScore: number;
        }[];
    }>;
    getFacebookPostsForDashboard(userId: string, refresh?: boolean): Promise<{
        posts: {
            id: string;
            content: string;
            hashtags: string;
            platform: import(".prisma/client").$Enums.SocialPlatform;
            metrics: import("@prisma/client/runtime/library").JsonValue;
            postedAt: Date | null;
            createdAt: Date;
            platformPostId: string | null;
            permalink: any;
            campaign: {
                id: string;
                name: string;
                status: string;
            } | null;
            comments: {
                id: string;
                content: string;
                authorName: string;
                authorAvatar: string | null;
                createdAt: Date;
                sentiment: import(".prisma/client").$Enums.CommentSentiment | null;
            }[];
            commentCount: number;
        }[];
        hashtags: {
            tag: string;
            volume: number;
            relevanceScore: number;
        }[];
    }>;
    private cleanupEndedCampaignPosts;
    private refreshSocialMediaPosts;
}
