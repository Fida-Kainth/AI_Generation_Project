import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma/prisma.service';
import { OpenAIService } from '../../integrations/openai/openai.service';
import { ContentService } from '../content/content.service';
import { SEOService } from '../seo/seo.service';
import { ImageGenerationService } from '../images/image-generation.service';
import { ImprovementSuggestionService } from './improvement-suggestion.service';
import { FacebookService } from '../../integrations/social/facebook.service';
import { InstagramService } from '../../integrations/social/instagram.service';
export interface ChatbotConfig {
    name: string;
    description?: string;
    platform?: string;
    webhookUrl?: string;
    personality?: 'professional' | 'friendly' | 'casual' | 'expert';
    language?: string;
    trainingData?: any[];
    capabilities?: string[];
    faqData?: FAQItem[];
    bookingConfig?: BookingConfig;
    upsellingConfig?: UpsellingConfig;
    multilingualConfig?: MultilingualConfig;
}
export interface FAQItem {
    id: string;
    question: string;
    answer: string;
    category: string;
    keywords: string[];
    priority: number;
}
export interface BookingConfig {
    enabled: boolean;
    services: BookingService[];
    timeSlots: TimeSlot[];
    bookingUrl?: string;
    confirmationMessage: string;
}
export interface BookingService {
    id: string;
    name: string;
    duration: number;
    price?: number;
    description: string;
}
export interface TimeSlot {
    day: string;
    startTime: string;
    endTime: string;
    available: boolean;
}
export interface UpsellingConfig {
    enabled: boolean;
    products: UpsellingProduct[];
    triggers: string[];
    maxSuggestions: number;
}
export interface UpsellingProduct {
    id: string;
    name: string;
    description: string;
    price: number;
    category: string;
    keywords: string[];
}
export interface MultilingualConfig {
    enabled: boolean;
    defaultLanguage: string;
    supportedLanguages: string[];
    autoDetect: boolean;
}
export interface ChatbotResponse {
    apiKey: string;
    settings: any;
    integration: {
        webhookUrl: string;
        apiEndpoint: string;
        documentation: string;
    };
}
export interface ConversationContext {
    sessionId: string;
    userId?: string;
    previousMessages: any[];
    intent?: string;
    entities?: any[];
}
export declare class ChatbotService {
    private configService;
    private prisma;
    private openaiService;
    private contentService;
    private seoService;
    private imageGenerationService;
    private improvementSuggestionService;
    private facebookService;
    private instagramService;
    private readonly logger;
    constructor(configService: ConfigService, prisma: PrismaService, openaiService: OpenAIService, contentService: ContentService, seoService: SEOService, imageGenerationService: ImageGenerationService, improvementSuggestionService: ImprovementSuggestionService, facebookService: FacebookService, instagramService: InstagramService);
    private getChatbotConfig;
    private checkCostLimits;
    private recordUsage;
    createChatbot(config: ChatbotConfig): Promise<ChatbotResponse>;
    processMessage(chatbotId: string, message: string, context: ConversationContext): Promise<any>;
    trainChatbot(chatbotId: string, trainingData: any[]): Promise<any>;
    analyzePerformance(chatbotId: string, dateRange?: {
        start: Date;
        end: Date;
    }): Promise<any>;
    getConversationHistory(chatbotId: string, sessionId?: string, limit?: number): Promise<any>;
    updateChatbotSettings(chatbotId: string, settings: any): Promise<any>;
    activateChatbot(chatbotId: string): Promise<any>;
    deployChatbot(chatbotId: string, platform: string): Promise<any>;
    generateCampaignContent(userId: string, campaignId: string, campaign: any): Promise<void>;
    private generateAPIKey;
    private generateChatbotSettings;
    private setupIntegration;
    private generateMockResponse;
    private buildSystemPrompt;
    private detectIntent;
    private saveConversation;
    private calculateChatbotAnalytics;
    private generateMockTrainingResult;
    private generateMockDeployment;
    saveChatbotToDatabase(userId: string, clientId: string | undefined, campaignId: string | undefined, config: any, result: ChatbotResponse): Promise<any>;
    getChatbotById(chatbotId: string): Promise<any>;
    getUserChatbots(userId: string): Promise<any[]>;
    private findFAQMatch;
    private handleBookingRequest;
    private findUpsellingOpportunities;
    private formatUpsellingSuggestions;
    private getLanguageName;
    private detectLanguage;
    private getLocalizedMessage;
    addFAQData(chatbotId: string, faqData: FAQItem[]): Promise<any>;
    updateBookingConfig(chatbotId: string, bookingConfig: BookingConfig): Promise<any>;
    updateUpsellingConfig(chatbotId: string, upsellingConfig: UpsellingConfig): Promise<any>;
    updateMultilingualConfig(chatbotId: string, multilingualConfig: MultilingualConfig): Promise<any>;
    deleteChatbot(chatbotId: string): Promise<any>;
    getImprovementSuggestions(chatbotId: string, days?: number): Promise<any>;
    processPublicMessage(apiKey: string, message: string, context: ConversationContext): Promise<any>;
}
