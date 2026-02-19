import { PrismaService } from '../../prisma/prisma.service';
import { OpenAIService } from '../../integrations/openai/openai.service';
export interface ImprovementSuggestion {
    type: 'response_quality' | 'response_time' | 'conversation_flow' | 'knowledge_gap' | 'user_satisfaction' | 'proactive_engagement';
    priority: 'high' | 'medium' | 'low';
    title: string;
    description: string;
    recommendation: string;
    impact: string;
    metadata?: any;
}
export declare class ImprovementSuggestionService {
    private prisma;
    private openaiService;
    private readonly logger;
    constructor(prisma: PrismaService, openaiService: OpenAIService);
    analyzeAndSuggestImprovements(chatbotId: string, days?: number): Promise<ImprovementSuggestion[]>;
    private analyzeResponseQuality;
    private analyzeConversationFlow;
    private identifyKnowledgeGaps;
    private analyzeUserSatisfaction;
    private getAIPoweredSuggestions;
    private getDefaultSuggestions;
    private sortSuggestionsByPriority;
    getProactiveSuggestions(chatbotId: string, currentMessage: string, conversationHistory: any[]): Promise<string[]>;
}
