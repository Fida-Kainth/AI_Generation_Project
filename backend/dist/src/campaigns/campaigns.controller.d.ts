import { CampaignsService } from "./campaigns.service";
import { CreateCampaignDto } from "./dto/create-campaign.dto";
import { UpdateCampaignDto } from "./dto/update-campaign.dto";
export declare class CampaignsController {
    private readonly service;
    constructor(service: CampaignsService);
    list(req: any): import(".prisma/client").Prisma.PrismaPromise<({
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
    getInstagramPosts(req: any): Promise<{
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
    getFacebookPosts(req: any): Promise<{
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
    findOne(id: string, req: any): Promise<{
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
    create(dto: CreateCampaignDto, req: any): Promise<{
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
    update(id: string, dto: UpdateCampaignDto, req: any): Promise<{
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
    delete(id: string, req: any): Promise<{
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
}
