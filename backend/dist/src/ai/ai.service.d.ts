import { PrismaService } from '../prisma/prisma.service';
import { ContentService } from './content/content.service';
import { ContentTemplatesService } from './content/content-templates.service';
import { SEOService } from './seo/seo.service';
import { SocialService } from './social/social.service';
import { ChatbotService, ChatbotConfig } from './chatbot/chatbot.service';
import { AnalyticsService } from './analytics/analytics.service';
export declare class AIService {
    private readonly prisma;
    private readonly contentService;
    private readonly contentTemplatesService;
    private readonly seoService;
    private readonly socialService;
    private readonly chatbotService;
    private readonly analyticsService;
    private readonly logger;
    constructor(prisma: PrismaService, contentService: ContentService, contentTemplatesService: ContentTemplatesService, seoService: SEOService, socialService: SocialService, chatbotService: ChatbotService, analyticsService: AnalyticsService);
    generateContent(userId: string, type: string, prompt: string, options?: any): Promise<{
        success: boolean;
        data: any;
        usage: {
            tokensUsed: number;
            cost: number;
        };
    }>;
    generateSEOContent(userId: string, keywords: string[], contentType: string, options?: any): Promise<{
        success: boolean;
        data: any;
        seoAnalysis: import("./seo/seo.service").SEOAnalysis;
    }>;
    generateSocialContent(userId: string, platform: string, campaignId?: string, options?: any): Promise<{
        success: boolean;
        data: any;
        engagement: {
            expectedLikes: number;
            expectedShares: number;
            expectedComments: number;
            engagementRate: number;
        };
    }>;
    getAnalytics(userId: string, campaignId?: string, dateRange?: {
        start: Date;
        end: Date;
    }): Promise<import("./analytics/analytics.service").AnalyticsData>;
    private trackAPIUsage;
    getUsageStats(userId: string, period?: {
        start: Date;
        end: Date;
    }): Promise<{
        success: boolean;
        data: {
            totalRequests: any;
            totalTokens: any;
            totalCost: any;
            byProvider: any;
            recentUsage: any;
        };
    }>;
    createChatbot(userId: string, clientId: string | undefined, config: ChatbotConfig, campaignId?: string | undefined): Promise<{
        success: boolean;
        data: any;
        integration: {
            webhookUrl: string;
            apiEndpoint: string;
            documentation: string;
        };
    }>;
    processChatbotMessage(userId: string, chatbotId: string, message: string, sessionId: string, context?: any): Promise<{
        success: boolean;
        data: any;
    }>;
    getUserChatbots(userId: string): Promise<{
        success: boolean;
        data: any[];
    }>;
    generateBlogPost(userId: string, topic: string, options?: any): Promise<{
        success: boolean;
        data: any;
        usage: {
            tokensUsed: number;
            cost: number;
        };
    }>;
    generateAdCopy(userId: string, product: string, targetAudience: string, options?: any): Promise<{
        success: boolean;
        data: any;
        usage: {
            tokensUsed: number;
            cost: number;
        };
    }>;
    generateEmailContent(userId: string, purpose: string, recipient: string, options?: any): Promise<{
        success: boolean;
        data: any;
        usage: {
            tokensUsed: number;
            cost: number;
        };
    }>;
    generateProductDescription(userId: string, productName: string, features: string[], options?: any): Promise<{
        success: boolean;
        data: any;
        usage: {
            tokensUsed: number;
            cost: number;
        };
    }>;
    generateVideoScript(userId: string, topic: string, duration: number, options?: any): Promise<{
        success: boolean;
        data: any;
        usage: {
            tokensUsed: number;
            cost: number;
        };
    }>;
    generateCaptions(userId: string, platform: string, content: string, options?: any): Promise<{
        success: boolean;
        data: any;
        usage: {
            tokensUsed: number;
            cost: number;
        };
    }>;
    generateHeadlines(userId: string, topic: string, count: number, options?: any): Promise<{
        success: boolean;
        data: any;
        usage: {
            tokensUsed: number;
            cost: number;
        };
    }>;
    getUserContent(userId: string, type?: string, limit?: number, offset?: number, campaignId?: string): Promise<{
        success: boolean;
        data: {
            content: {
                id: string;
                userId: string;
                campaignId: string;
                type: string;
                title: string | undefined;
                content: string;
                prompt: any;
                provider: any;
                model: any;
                tokensUsed: any;
                cost: any;
                status: import(".prisma/client").$Enums.CampaignAssetStatus;
                metadata: {
                    imageUrl: string | null;
                    imageType: any;
                    source: any;
                    revisedPrompt: any;
                };
                createdAt: string;
                updatedAt: string;
                campaign: {
                    id: string;
                    name: string;
                };
            }[];
            pagination: {
                total: number;
                limit: number;
                offset: number;
                hasMore: boolean;
            };
        };
    } | {
        success: boolean;
        data: {
            content: ({
                campaign: {
                    id: string;
                    name: string;
                } | null;
            } & {
                id: string;
                isActive: boolean;
                createdAt: Date;
                updatedAt: Date;
                userId: string;
                type: import(".prisma/client").$Enums.ContentType;
                status: string;
                version: number;
                content: string;
                title: string | null;
                tokensUsed: number | null;
                cost: number | null;
                metadata: import("@prisma/client/runtime/library").JsonValue | null;
                model: string | null;
                provider: import(".prisma/client").$Enums.AIServiceProvider;
                campaignId: string | null;
                prompt: string;
                approvalStatus: string;
                approvedAt: Date | null;
                approvedBy: string | null;
                rejectionReason: string | null;
                reviewerNotes: string | null;
                parentId: string | null;
            })[];
            pagination: {
                total: number;
                limit: number;
                offset: number;
                hasMore: boolean;
            };
        };
    }>;
    getContentById(userId: string, contentId: string): Promise<{
        success: boolean;
        data: any;
    }>;
    updateContent(userId: string, contentId: string, updateData: {
        title?: string;
        content?: string;
        metadata?: any;
    }): Promise<{
        success: boolean;
        data: any;
    }>;
    deleteContent(userId: string, contentId: string): Promise<{
        success: boolean;
        message: string;
    }>;
    getTemplates(type?: string, industry?: string, search?: string): Promise<{
        success: boolean;
        data: import("./content/content-templates.service").ContentTemplate[];
    }>;
    getTemplateById(id: string): Promise<{
        success: boolean;
        data: import("./content/content-templates.service").ContentTemplate;
    }>;
    getIndustryPresets(): Promise<{
        success: boolean;
        data: import("./content/content-templates.service").IndustryPreset[];
    }>;
    generateFromTemplate(userId: string, templateId: string, variables: Record<string, string>, customOptions?: any): Promise<{
        success: boolean;
        data: any;
        usage: {
            tokensUsed: number;
            cost: number;
        };
        template: {
            id: string;
            name: any;
        };
    }>;
    getRecommendedTemplates(type: string, industry?: string, tags?: string[]): Promise<{
        success: boolean;
        data: import("./content/content-templates.service").ContentTemplate[];
    }>;
    createContentVersion(userId: string, contentId: string, updateData: {
        title?: string;
        content?: string;
        metadata?: any;
    }): Promise<{
        success: boolean;
        data: any;
        version: any;
    }>;
    getContentVersions(userId: string, contentId: string): Promise<{
        success: boolean;
        data: {
            contentId: any;
            versions: any;
        };
    }>;
    restoreContentVersion(userId: string, contentId: string, version: number): Promise<{
        success: boolean;
        data: any;
        message: string;
    }>;
    compareContentVersions(userId: string, contentId: string, version1: number, version2: number): Promise<{
        success: boolean;
        data: {
            version1: {
                version: any;
                title: any;
                content: any;
                createdAt: any;
            };
            version2: {
                version: any;
                title: any;
                content: any;
                createdAt: any;
            };
            differences: {
                titleChanged: boolean;
                contentChanged: boolean;
                contentLengthDiff: number;
            };
        };
    }>;
    generateBatchContent(userId: string, requests: Array<{
        type: string;
        prompt: string;
        options?: any;
        title?: string;
    }>): Promise<{
        success: boolean;
        data: {
            total: number;
            successful: number;
            failed: number;
            results: ({
                success: boolean;
                index: number;
                data: any;
                usage: {
                    tokensUsed: number;
                    cost: number;
                };
                error?: undefined;
            } | {
                success: boolean;
                index: number;
                error: string;
                data?: undefined;
                usage?: undefined;
            } | {
                success: boolean;
                error: string;
            })[];
        };
        usage: {
            totalTokens: number;
            totalCost: number;
        };
    }>;
    generateContentVariations(userId: string, baseContent: {
        type: string;
        prompt: string;
        options?: any;
    }, variations: Array<{
        name: string;
        modifications: {
            tone?: string;
            length?: string;
            style?: string;
            targetAudience?: string;
        };
    }>): Promise<{
        success: boolean;
        data: {
            total: number;
            successful: number;
            failed: number;
            variations: ({
                success: boolean;
                variation: string;
                data: any;
                usage: {
                    tokensUsed: number;
                    cost: number;
                };
                error?: undefined;
            } | {
                success: boolean;
                variation: string;
                error: string;
                data?: undefined;
                usage?: undefined;
            } | {
                success: boolean;
                error: string;
            })[];
        };
        usage: {
            totalTokens: number;
            totalCost: number;
        };
    }>;
    submitForApproval(userId: string, contentId: string, reviewerId?: string): Promise<{
        success: boolean;
        data: any;
        message: string;
    }>;
    approveContent(reviewerId: string, contentId: string, notes?: string): Promise<{
        success: boolean;
        data: any;
        message: string;
    }>;
    rejectContent(reviewerId: string, contentId: string, reason: string, notes?: string): Promise<{
        success: boolean;
        data: any;
        message: string;
    }>;
    requestRevision(reviewerId: string, contentId: string, reason: string, notes?: string): Promise<{
        success: boolean;
        data: any;
        message: string;
    }>;
    getPendingApproval(userId?: string): Promise<{
        success: boolean;
        data: any;
    }>;
    getApprovalHistory(userId?: string, status?: string): Promise<{
        success: boolean;
        data: any;
    }>;
}
