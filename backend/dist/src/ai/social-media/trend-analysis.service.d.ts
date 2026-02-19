import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma/prisma.service';
export interface TrendingTopic {
    platform: string;
    topic: string;
    hashtag?: string;
    description: string;
    volume: number;
    growthRate: number;
    category: string;
    relatedTopics: string[];
    sentiment: 'positive' | 'negative' | 'neutral';
    peakTime?: Date;
    expiresAt?: Date;
    relevanceScore: number;
    contentSuggestions: string[];
}
export interface PlatformTrends {
    platform: string;
    trends: TrendingTopic[];
    lastUpdated: Date;
    nextUpdate: Date;
}
export interface TrendAnalysis {
    trends: PlatformTrends[];
    recommendations: string[];
    opportunities: Array<{
        topic: string;
        platform: string;
        reason: string;
        priority: 'high' | 'medium' | 'low';
    }>;
}
export declare class TrendAnalysisService {
    private configService;
    private prisma;
    private readonly logger;
    private openai;
    constructor(configService: ConfigService, prisma: PrismaService);
    scanTrendingTopics(platforms?: string[]): Promise<TrendAnalysis>;
    getPlatformTrends(platform: string): Promise<TrendingTopic[]>;
    private generateTrendsWithAI;
    autoUpdateTrends(): Promise<void>;
    getPersonalizedTrends(userId: string, platforms: string[]): Promise<TrendingTopic[]>;
    analyzeTrend(trendId: string): Promise<any>;
    private generateTrendAnalysis;
    private generateTrendRecommendations;
    private identifyOpportunities;
    private fetchTrendsFromDatabase;
    private saveTrendsToDatabase;
    private generateContentSuggestions;
    private extractUserTopics;
    private calculateRelevanceScore;
    private isCommonWord;
    private isRelevantCategory;
    private generateMockTrends;
    private generateMockAnalysis;
}
