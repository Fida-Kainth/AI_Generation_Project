import { ChatbotService } from './chatbot.service';
import { CostMonitoringService } from './cost-monitoring.service';
import { ProcessMessageDto } from './dto/process-message.dto';
import { CreateChatbotDto } from '../dto/create-chatbot.dto';
import { TrainChatbotDto } from './dto/train-chatbot.dto';
import { PrismaService } from '../../prisma/prisma.service';
import { ConfigService } from '@nestjs/config';
interface AuthenticatedRequest extends Request {
    user: {
        sub: string;
        email: string;
        role: string;
    };
}
export declare class ChatbotController {
    private readonly chatbotService;
    private readonly costMonitoringService;
    private readonly prisma;
    private readonly configService;
    private readonly logger;
    constructor(chatbotService: ChatbotService, costMonitoringService: CostMonitoringService, prisma: PrismaService, configService: ConfigService);
    createChatbot(req: AuthenticatedRequest, body: CreateChatbotDto): Promise<{
        success: boolean;
        data: any;
    }>;
    processMessage(req: AuthenticatedRequest, chatbotId: string, body: ProcessMessageDto): Promise<{
        success: boolean;
        data: any;
    }>;
    trainChatbot(req: AuthenticatedRequest, chatbotId: string, body: TrainChatbotDto): Promise<{
        success: boolean;
        data: any;
    }>;
    getConversationHistory(req: AuthenticatedRequest, chatbotId: string, sessionId?: string, limit?: string): Promise<any>;
    getChatbotAnalytics(req: AuthenticatedRequest, chatbotId: string, startDate?: string, endDate?: string): Promise<any>;
    updateChatbotSettings(req: AuthenticatedRequest, chatbotId: string, body: any): Promise<any>;
    activateChatbot(req: AuthenticatedRequest, chatbotId: string): Promise<any>;
    deployChatbot(req: AuthenticatedRequest, chatbotId: string, body: {
        platform: string;
    }): Promise<any>;
    generateCampaignContent(req: AuthenticatedRequest, body: {
        campaignId: string;
    }): Promise<{
        success: boolean;
        message: string;
    }>;
    getUserChatbots(req: AuthenticatedRequest): Promise<{
        success: boolean;
        data: any[];
    }>;
    getChatbot(req: AuthenticatedRequest, chatbotId: string): Promise<{
        success: boolean;
        data: any;
    }>;
    addFAQData(req: AuthenticatedRequest, chatbotId: string, body: {
        faqData: any[];
    }): Promise<any>;
    updateBookingConfig(req: AuthenticatedRequest, chatbotId: string, body: any): Promise<any>;
    updateUpsellingConfig(req: AuthenticatedRequest, chatbotId: string, body: any): Promise<any>;
    updateMultilingualConfig(req: AuthenticatedRequest, chatbotId: string, body: any): Promise<any>;
    getUserCostSummary(req: AuthenticatedRequest, period?: 'day' | 'week' | 'month'): Promise<{
        success: boolean;
        data: {
            period: "week" | "day" | "month";
            totalCost: number;
            totalTokens: number;
            totalRequests: number;
            averageCostPerRequest: number;
            averageTokensPerRequest: number;
            limits: {
                daily: any;
                monthly: any;
            };
            usage: {
                dailyPercentage: number;
                monthlyPercentage: number;
            };
            isOverLimit: {
                daily: boolean;
                monthly: boolean;
            };
        };
    }>;
    getAllUsersCostSummary(req: AuthenticatedRequest, period?: 'day' | 'week' | 'month'): Promise<{
        success: boolean;
        data: {
            period: "week" | "day" | "month";
            totalCost: number;
            totalTokens: number;
            totalRequests: number;
            uniqueUsers: number;
            averageCostPerRequest: number;
            averageTokensPerRequest: number;
            averageCostPerUser: number;
        };
    }>;
    getTopUsersByCost(req: AuthenticatedRequest, limit?: string, period?: 'day' | 'week' | 'month'): Promise<{
        success: boolean;
        data: {
            user: {
                id: string;
                email: string;
                name: string | null;
            };
            totalCost: number;
            totalTokens: number;
            totalRequests: number;
        }[];
    }>;
    getCostAlerts(req: AuthenticatedRequest): Promise<{
        success: boolean;
        data: {
            dailyAlerts: {
                userId: string;
                cost: number;
                limit: any;
                percentage: number;
            }[];
            monthlyAlerts: {
                userId: string;
                cost: number;
                limit: any;
                percentage: number;
            }[];
        };
    }>;
    deleteChatbot(req: AuthenticatedRequest, chatbotId: string): Promise<{
        success: boolean;
        message: string;
        data: any;
    }>;
    getImprovementSuggestions(req: AuthenticatedRequest, chatbotId: string, days?: string): Promise<{
        success: boolean;
        data: any;
    }>;
    processPublicMessage(apiKey: string, body: ProcessMessageDto): Promise<{
        success: boolean;
        data: any;
        message: string;
    }>;
}
export {};
