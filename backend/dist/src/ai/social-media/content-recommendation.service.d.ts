import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma/prisma.service';
export interface ContentRecommendationRequest {
    userId: string;
    platform: string;
    goals?: string[];
    currentFollowers?: number;
    targetAudience?: string;
}
export interface PersonalizedRecommendation {
    contentType: string;
    topic: string;
    style: string;
    frequency: string;
    bestTimes: Array<{
        day: string;
        time: string;
        score: number;
    }>;
    trendingTopics: string[];
    hashtagSuggestions: string[];
    contentIdeas: Array<{
        idea: string;
        format: string;
        estimatedEngagement: number;
        difficulty: 'easy' | 'medium' | 'hard';
    }>;
    confidence: number;
    reasoning: string;
}
export interface ContentCalendar {
    userId: string;
    platform: string;
    month: string;
    recommendations: Array<{
        date: Date;
        contentType: string;
        topic: string;
        hashtags: string[];
        bestTime: string;
        priority: 'high' | 'medium' | 'low';
    }>;
}
export declare class ContentRecommendationService {
    private configService;
    private prisma;
    private readonly logger;
    private openai;
    constructor(configService: ConfigService, prisma: PrismaService);
    getPersonalizedRecommendations(request: ContentRecommendationRequest): Promise<PersonalizedRecommendation[]>;
    private generateRecommendationsWithAI;
    private analyzeUserContent;
    private getEngagementAnalytics;
    private getRelevantTrends;
    generateContentCalendar(userId: string, platform: string, month?: Date): Promise<ContentCalendar>;
    autoGenerateWeeklyRecommendations(): Promise<void>;
    private isCommonWord;
    private calculateGrowth;
    private calculatePostingSchedule;
    private calculatePriority;
    private generateMockRecommendations;
}
