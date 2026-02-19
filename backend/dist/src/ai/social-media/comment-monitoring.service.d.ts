import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma/prisma.service';
export interface CommentAnalysis {
    commentId: string;
    content: string;
    author: string;
    sentiment: 'POSITIVE' | 'NEGATIVE' | 'NEUTRAL' | 'URGENT';
    priority: 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT';
    needsResponse: boolean;
    suggestedResponses: string[];
    responseStrategy: string;
    keywords: string[];
    intent: string;
}
export interface ResponseSuggestion {
    response: string;
    tone: 'professional' | 'friendly' | 'empathetic' | 'enthusiastic';
    includesEmoji: boolean;
    includesCallToAction: boolean;
    confidence: number;
}
export interface EngagementInsights {
    postId: string;
    totalComments: number;
    commentsByType: Record<string, number>;
    averageResponseTime: number;
    responseRate: number;
    topQuestions: string[];
    commonThemes: string[];
    sentimentBreakdown: Record<string, number>;
    actionableInsights: string[];
}
export declare class CommentMonitoringService {
    private configService;
    private prisma;
    private readonly logger;
    private openai;
    constructor(configService: ConfigService, prisma: PrismaService);
    monitorComments(postId: string): Promise<CommentAnalysis[]>;
    analyzeComment(comment: any, platform: string): Promise<CommentAnalysis>;
    private detectSentiment;
    private detectSentimentBasic;
    private generateResponseSuggestions;
    private generateBasicResponses;
    private calculatePriority;
    private needsResponse;
    private extractKeywords;
    private detectIntent;
    private getResponseStrategy;
    getEngagementInsights(postId: string): Promise<EngagementInsights>;
    autoMonitorComments(): Promise<void>;
    private isCommonWord;
    private calculateAverageResponseTime;
    private generateActionableInsights;
}
