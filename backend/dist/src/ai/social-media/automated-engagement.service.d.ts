import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma/prisma.service';
import { FacebookService } from '../../integrations/social/facebook.service';
import { InstagramService } from '../../integrations/social/instagram.service';
import { TwitterService } from '../../integrations/social/twitter.service';
import { LinkedInService } from '../../integrations/social/linkedin.service';
export interface EngagementConfig {
    personality: 'professional' | 'friendly' | 'casual' | 'expert';
    responseStyle: 'direct' | 'conversational' | 'educational';
    maxResponseLength: number;
    includeCallToAction: boolean;
    customInstructions?: string;
}
export interface EngagementResult {
    matchId: string;
    platform: string;
    status: 'SUCCESS' | 'FAILED' | 'SKIPPED';
    response?: string;
    responseId?: string;
    error?: string;
    timestamp: Date;
}
export interface EngagementAnalytics {
    totalEngagements: number;
    successfulEngagements: number;
    failedEngagements: number;
    skippedEngagements: number;
    averageResponseTime: number;
    engagementsByPlatform: {
        platform: string;
        count: number;
    }[];
    sentimentImpact: number;
}
export declare class AutomatedEngagementService {
    private readonly prisma;
    private readonly config;
    private readonly facebookService;
    private readonly instagramService;
    private readonly twitterService;
    private readonly linkedinService;
    private readonly logger;
    private openai;
    private engagementQueue;
    constructor(prisma: PrismaService, config: ConfigService, facebookService: FacebookService, instagramService: InstagramService, twitterService: TwitterService, linkedinService: LinkedInService);
    startAutomatedEngagement(campaignId: string, config: EngagementConfig): Promise<{
        started: boolean;
        message: string;
    }>;
    stopAutomatedEngagement(campaignId: string): Promise<void>;
    engageWithPendingMatches(): Promise<void>;
    engagePendingMatches(campaignId: string): Promise<EngagementResult[]>;
    private engageWithMatch;
    private generateResponse;
    private buildSystemPrompt;
    private buildUserPrompt;
    private analyzeSentiment;
    private postResponse;
    private postFacebookComment;
    private postInstagramComment;
    private postTwitterReply;
    private postLinkedInComment;
    getEngagementAnalytics(campaignId: string): Promise<EngagementAnalytics>;
    private getDefaultEngagementConfig;
    private delay;
}
