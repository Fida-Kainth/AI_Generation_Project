import { PrismaService } from '../prisma/prisma.service';
import { CreateClientDto } from './dto/create-client.dto';
import { UpdateClientDto } from './dto/update-client.dto';
import { CreateLeadDto } from './dto/create-lead.dto';
export declare class ClientsService {
    private prisma;
    private readonly logger;
    constructor(prisma: PrismaService);
    createLead(createLeadDto: CreateLeadDto): Promise<{
        success: boolean;
        message: string;
        data: {
            id: string;
            name: string;
            email: string;
        };
    } | {
        success: boolean;
        message: string;
        data?: undefined;
    }>;
    private parseBudgetValue;
    create(userId: string, createClientDto: CreateClientDto): Promise<{
        success: boolean;
        data: {
            campaigns: {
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
            }[];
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
            reports: {
                id: string;
                createdAt: Date;
                updatedAt: Date;
                userId: string;
                metrics: import("@prisma/client/runtime/library").JsonValue;
                clientId: string | null;
                periodStart: Date;
                periodEnd: Date;
                pdfUrl: string | null;
            }[];
        } & {
            id: string;
            email: string;
            name: string;
            company: string | null;
            phone: string | null;
            isActive: boolean;
            createdAt: Date;
            updatedAt: Date;
            userId: string;
            industry: string | null;
            website: string | null;
            budget: number | null;
            notes: string | null;
        };
    }>;
    findAll(userId: string, options?: {
        page?: number;
        limit?: number;
    }, isAdmin?: boolean): Promise<{
        success: boolean;
        data: ({
            user: {
                id: string;
                email: string;
                password: string | null;
                name: string | null;
                role: import(".prisma/client").$Enums.Role;
                company: string | null;
                phone: string | null;
                avatar: string | null;
                isActive: boolean;
                lastLoginAt: Date | null;
                createdAt: Date;
                updatedAt: Date;
            };
            campaigns: {
                id: string;
                name: string;
                createdAt: Date;
                type: import(".prisma/client").$Enums.CampaignType;
                status: string;
            }[];
            _count: {
                campaigns: number;
                chatbots: number;
                reports: number;
            };
        } & {
            id: string;
            email: string;
            name: string;
            company: string | null;
            phone: string | null;
            isActive: boolean;
            createdAt: Date;
            updatedAt: Date;
            userId: string;
            industry: string | null;
            website: string | null;
            budget: number | null;
            notes: string | null;
        })[];
        pagination: {
            page: number;
            limit: number;
            total: number;
            pages: number;
        };
    }>;
    findOne(userId: string, clientId: string): Promise<{
        success: boolean;
        data: {
            campaigns: ({
                aiContent: {
                    id: string;
                    createdAt: Date;
                    type: import(".prisma/client").$Enums.ContentType;
                    title: string | null;
                }[];
                socialPosts: {
                    id: string;
                    createdAt: Date;
                    status: import(".prisma/client").$Enums.PostStatus;
                    content: string;
                    platform: import(".prisma/client").$Enums.SocialPlatform;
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
            })[];
            chatbots: {
                id: string;
                name: string;
                createdAt: Date;
                status: import(".prisma/client").$Enums.ChatbotStatus;
                platform: string | null;
            }[];
            reports: {
                id: string;
                createdAt: Date;
                periodStart: Date;
                periodEnd: Date;
            }[];
        } & {
            id: string;
            email: string;
            name: string;
            company: string | null;
            phone: string | null;
            isActive: boolean;
            createdAt: Date;
            updatedAt: Date;
            userId: string;
            industry: string | null;
            website: string | null;
            budget: number | null;
            notes: string | null;
        };
    }>;
    update(userId: string, clientId: string, updateClientDto: UpdateClientDto): Promise<{
        success: boolean;
        data: {
            campaigns: {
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
            }[];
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
            reports: {
                id: string;
                createdAt: Date;
                updatedAt: Date;
                userId: string;
                metrics: import("@prisma/client/runtime/library").JsonValue;
                clientId: string | null;
                periodStart: Date;
                periodEnd: Date;
                pdfUrl: string | null;
            }[];
        } & {
            id: string;
            email: string;
            name: string;
            company: string | null;
            phone: string | null;
            isActive: boolean;
            createdAt: Date;
            updatedAt: Date;
            userId: string;
            industry: string | null;
            website: string | null;
            budget: number | null;
            notes: string | null;
        };
    }>;
    remove(userId: string, clientId: string): Promise<{
        success: boolean;
        message: string;
    }>;
    getAnalytics(userId: string, clientId: string): Promise<{
        success: boolean;
        data: {
            totalCampaigns: number;
            activeCampaigns: number;
            totalContent: number;
            totalSocialPosts: number;
            totalReports: number;
            totalChatbots: number;
            activeChatbots: number;
            monthlyGrowth: number;
            lastActivity: Date | null;
        };
    }>;
    getDashboard(userId: string, clientId: string): Promise<{
        success: boolean;
        data: {
            client: {
                campaigns: ({
                    aiContent: {
                        id: string;
                        createdAt: Date;
                        type: import(".prisma/client").$Enums.ContentType;
                        title: string | null;
                    }[];
                    socialPosts: {
                        id: string;
                        createdAt: Date;
                        status: import(".prisma/client").$Enums.PostStatus;
                        content: string;
                        platform: import(".prisma/client").$Enums.SocialPlatform;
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
                })[];
                chatbots: {
                    id: string;
                    name: string;
                    createdAt: Date;
                    status: import(".prisma/client").$Enums.ChatbotStatus;
                    platform: string | null;
                }[];
                reports: {
                    id: string;
                    createdAt: Date;
                    periodStart: Date;
                    periodEnd: Date;
                }[];
            } & {
                id: string;
                email: string;
                name: string;
                company: string | null;
                phone: string | null;
                isActive: boolean;
                createdAt: Date;
                updatedAt: Date;
                userId: string;
                industry: string | null;
                website: string | null;
                budget: number | null;
                notes: string | null;
            };
            recentActivity: any[];
            performanceMetrics: any;
            upcomingTasks: any[];
        };
    }>;
    private calculateMonthlyGrowth;
    private getLastActivity;
    private getRecentActivity;
    private getPerformanceMetrics;
    private getUpcomingTasks;
}
