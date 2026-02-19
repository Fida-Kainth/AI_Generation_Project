import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma/prisma.service';
export interface PostGenerationRequest {
    topic: string;
    platform: string;
    tone?: 'professional' | 'casual' | 'humorous' | 'inspirational' | 'educational';
    length?: 'short' | 'medium' | 'long';
    includeHashtags?: boolean;
    includeEmojis?: boolean;
    targetAudience?: string;
    keywords?: string[];
    callToAction?: string;
    generateVariations?: number;
}
export interface GeneratedPost {
    content: string;
    caption?: string;
    hashtags: string[];
    suggestedMedia?: string[];
    engagementPrediction: number;
    optimalPostTime?: Date;
    targetAudience?: any;
    variations?: Array<{
        content: string;
        caption?: string;
        hashtags: string[];
        tone: string;
        score: number;
    }>;
}
export interface HashtagAnalysis {
    hashtag: string;
    volume: number;
    engagementRate: number;
    competition: 'low' | 'medium' | 'high';
    relevance: number;
    trending: boolean;
    relatedHashtags: string[];
}
export interface OptimalPostingTime {
    platform: string;
    dayOfWeek: string;
    timeSlot: string;
    engagementScore: number;
    confidence: number;
    reasoning: string;
}
export declare class SocialAutomationService {
    private configService;
    private prisma;
    private readonly logger;
    private openai;
    constructor(configService: ConfigService, prisma: PrismaService);
    generatePost(userId: string, request: PostGenerationRequest): Promise<GeneratedPost>;
    private generateContentWithAI;
    generateHashtags(topic: string, platform: string, keywords?: string[]): Promise<string[]>;
    private generateContentVariations;
    private predictEngagement;
    getOptimalPostingTime(userId: string, platform: string): Promise<{
        datetime: Date;
        score: number;
        reasoning: string;
    } | null>;
    private getDefaultOptimalTime;
    analyzeHashtags(hashtags: string[], platform: string): Promise<HashtagAnalysis[]>;
    schedulePost(userId: string, postId: string, scheduledTime?: Date): Promise<any>;
    publishScheduledPosts(): Promise<void>;
    private publishPost;
    private simulatePublish;
    private getPlatformGuidelines;
    private generateMockContent;
    private generateMockHashtags;
    private generateRelatedHashtags;
    private getDayName;
}
