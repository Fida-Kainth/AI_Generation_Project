import { SocialAutomationService } from './social-automation.service';
import { TrendAnalysisService } from './trend-analysis.service';
import { ContentRecommendationService } from './content-recommendation.service';
import { CommentMonitoringService } from './comment-monitoring.service';
export declare class SocialAutomationController {
    private readonly socialAutomationService;
    private readonly trendAnalysisService;
    private readonly contentRecommendationService;
    private readonly commentMonitoringService;
    constructor(socialAutomationService: SocialAutomationService, trendAnalysisService: TrendAnalysisService, contentRecommendationService: ContentRecommendationService, commentMonitoringService: CommentMonitoringService);
    generatePost(req: any, body: {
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
    }): Promise<any>;
    generateHashtags(body: {
        topic: string;
        platform: string;
        keywords?: string[];
    }): Promise<{
        hashtags: string[];
    }>;
    analyzeHashtags(body: {
        hashtags: string[];
        platform: string;
    }): Promise<any>;
    getOptimalPostingTime(req: any, platform: string): Promise<any>;
    schedulePost(req: any, body: {
        postId: string;
        scheduledTime?: Date;
    }): Promise<any>;
    getTrendingTopics(platforms?: string): Promise<any>;
    getPersonalizedTrends(req: any, platforms?: string): Promise<any>;
    analyzeTrend(trendId: string): Promise<any>;
    getContentRecommendations(req: any, body: {
        platform: string;
        goals?: string[];
        currentFollowers?: number;
        targetAudience?: string;
    }): Promise<any>;
    generateContentCalendar(req: any, platform: string, month?: string): Promise<any>;
    monitorComments(postId: string): Promise<any>;
    getEngagementInsights(postId: string): Promise<any>;
    analyzeComment(body: {
        commentId: string;
        platform: string;
    }): Promise<any>;
    getScheduledPosts(req: any, platform?: string, page?: number, limit?: number): Promise<any>;
    getPostAnalytics(postId: string): Promise<any>;
    getPlatformAnalytics(req: any, platform: string, days?: number): Promise<any>;
    getContentPerformanceReport(req: any, platform?: string, startDate?: string, endDate?: string): Promise<any>;
    private getCommentById;
}
