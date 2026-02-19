import { AIService } from './ai.service';
import { GenerateContentDto } from './dto/generate-content.dto';
import { GenerateSEODto } from './dto/generate-seo.dto';
import { GenerateSocialDto } from './dto/generate-social.dto';
import { CreateChatbotDto } from './dto/create-chatbot.dto';
interface AuthenticatedRequest extends Request {
    user: {
        sub: string;
        email: string;
        role: string;
    };
}
export declare class AIController {
    private readonly aiService;
    constructor(aiService: AIService);
    generateContent(req: AuthenticatedRequest, body: GenerateContentDto): Promise<{
        success: boolean;
        data: any;
        usage: {
            tokensUsed: number;
            cost: number;
        };
    }>;
    generateSEOContent(req: AuthenticatedRequest, body: GenerateSEODto): Promise<{
        success: boolean;
        data: any;
        seoAnalysis: import("./seo/seo.service").SEOAnalysis;
    }>;
    generateSocialContent(req: AuthenticatedRequest, body: GenerateSocialDto): Promise<{
        success: boolean;
        data: any;
        engagement: {
            expectedLikes: number;
            expectedShares: number;
            expectedComments: number;
            engagementRate: number;
        };
    }>;
    createChatbot(req: AuthenticatedRequest, body: CreateChatbotDto): Promise<{
        success: boolean;
        data: any;
        integration: {
            webhookUrl: string;
            apiEndpoint: string;
            documentation: string;
        };
    }>;
    getAnalytics(req: AuthenticatedRequest, campaignId?: string, startDate?: string, endDate?: string): Promise<import("./analytics/analytics.service").AnalyticsData>;
    getUsageStats(req: AuthenticatedRequest, startDate?: string, endDate?: string): Promise<{
        success: boolean;
        data: {
            totalRequests: any;
            totalTokens: any;
            totalCost: any;
            byProvider: any;
            recentUsage: any;
        };
    }>;
    generateBlogPost(req: AuthenticatedRequest, body: {
        topic: string;
        options?: any;
    }): Promise<{
        success: boolean;
        data: any;
        usage: {
            tokensUsed: number;
            cost: number;
        };
    }>;
    generateAdCopy(req: AuthenticatedRequest, body: {
        product: string;
        targetAudience: string;
        options?: any;
    }): Promise<{
        success: boolean;
        data: any;
        usage: {
            tokensUsed: number;
            cost: number;
        };
    }>;
    generateEmailContent(req: AuthenticatedRequest, body: {
        purpose: string;
        recipient: string;
        options?: any;
    }): Promise<{
        success: boolean;
        data: any;
        usage: {
            tokensUsed: number;
            cost: number;
        };
    }>;
    generateProductDescription(req: AuthenticatedRequest, body: {
        productName: string;
        features: string[];
        options?: any;
    }): Promise<{
        success: boolean;
        data: any;
        usage: {
            tokensUsed: number;
            cost: number;
        };
    }>;
    generateVideoScript(req: AuthenticatedRequest, body: {
        topic: string;
        duration: number;
        options?: any;
    }): Promise<{
        success: boolean;
        data: any;
        usage: {
            tokensUsed: number;
            cost: number;
        };
    }>;
    generateCaptions(req: AuthenticatedRequest, body: {
        platform: string;
        content: string;
        options?: any;
    }): Promise<{
        success: boolean;
        data: any;
        usage: {
            tokensUsed: number;
            cost: number;
        };
    }>;
    generateHeadlines(req: AuthenticatedRequest, body: {
        topic: string;
        count?: number;
        options?: any;
    }): Promise<{
        success: boolean;
        data: any;
        usage: {
            tokensUsed: number;
            cost: number;
        };
    }>;
    getUserContent(req: AuthenticatedRequest, type?: string, campaignId?: string, limit?: string, offset?: string): Promise<{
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
    getContentById(req: AuthenticatedRequest, id: string): Promise<{
        success: boolean;
        data: any;
    }>;
    updateContent(req: AuthenticatedRequest, id: string, body: {
        title?: string;
        content?: string;
        metadata?: any;
    }): Promise<{
        success: boolean;
        data: any;
    }>;
    deleteContent(req: AuthenticatedRequest, id: string): Promise<{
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
    generateFromTemplate(req: AuthenticatedRequest, id: string, body: {
        variables: Record<string, string>;
        options?: any;
    }): Promise<{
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
    getRecommendedTemplates(type: string, industry?: string, tags?: string): Promise<{
        success: boolean;
        data: import("./content/content-templates.service").ContentTemplate[];
    }>;
    createContentVersion(req: AuthenticatedRequest, id: string, body: {
        title?: string;
        content?: string;
        metadata?: any;
    }): Promise<{
        success: boolean;
        data: any;
        version: any;
    }>;
    getContentVersions(req: AuthenticatedRequest, id: string): Promise<{
        success: boolean;
        data: {
            contentId: any;
            versions: any;
        };
    }>;
    restoreContentVersion(req: AuthenticatedRequest, id: string, version: string): Promise<{
        success: boolean;
        data: any;
        message: string;
    }>;
    compareContentVersions(req: AuthenticatedRequest, id: string, version1: string, version2: string): Promise<{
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
    generateBatchContent(req: AuthenticatedRequest, body: {
        requests: Array<{
            type: string;
            prompt: string;
            options?: any;
            title?: string;
        }>;
    }): Promise<{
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
    generateContentVariations(req: AuthenticatedRequest, body: {
        baseContent: {
            type: string;
            prompt: string;
            options?: any;
        };
        variations: Array<{
            name: string;
            modifications: {
                tone?: string;
                length?: string;
                style?: string;
                targetAudience?: string;
            };
        }>;
    }): Promise<{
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
    submitForApproval(req: AuthenticatedRequest, id: string): Promise<{
        success: boolean;
        data: any;
        message: string;
    }>;
    approveContent(req: AuthenticatedRequest, id: string, body: {
        notes?: string;
    }): Promise<{
        success: boolean;
        data: any;
        message: string;
    }>;
    rejectContent(req: AuthenticatedRequest, id: string, body: {
        reason: string;
        notes?: string;
    }): Promise<{
        success: boolean;
        data: any;
        message: string;
    }>;
    requestRevision(req: AuthenticatedRequest, id: string, body: {
        reason: string;
        notes?: string;
    }): Promise<{
        success: boolean;
        data: any;
        message: string;
    }>;
    getPendingApproval(req: AuthenticatedRequest, userId?: string): Promise<{
        success: boolean;
        data: any;
    }>;
    getApprovalHistory(req: AuthenticatedRequest, userId?: string, status?: string): Promise<{
        success: boolean;
        data: any;
    }>;
}
export {};
