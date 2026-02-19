import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma/prisma.service';
export interface GoogleAdsCampaign {
    id: string;
    name: string;
    status: string;
    budget: number;
    dailyBudget: number;
    startDate: string;
    endDate?: string;
    targetAudience: any;
    keywords: string[];
    adGroups: GoogleAdsAdGroup[];
    metrics: GoogleAdsMetrics;
}
export interface GoogleAdsAdGroup {
    id: string;
    name: string;
    status: string;
    keywords: GoogleAdsKeyword[];
    ads: GoogleAdsAd[];
    metrics: GoogleAdsMetrics;
}
export interface GoogleAdsKeyword {
    id: string;
    keyword: string;
    matchType: 'EXACT' | 'PHRASE' | 'BROAD' | 'BROAD_MATCH_MODIFIER';
    status: string;
    bid: number;
    qualityScore: number;
    metrics: GoogleAdsMetrics;
}
export interface GoogleAdsAd {
    id: string;
    type: 'TEXT' | 'RESPONSIVE_SEARCH' | 'DISPLAY' | 'VIDEO';
    headline1: string;
    headline2?: string;
    headline3?: string;
    description1: string;
    description2?: string;
    finalUrl: string;
    metrics: GoogleAdsMetrics;
}
export interface GoogleAdsMetrics {
    impressions: number;
    clicks: number;
    conversions: number;
    cost: number;
    ctr: number;
    cpc: number;
    cpa: number;
    roas: number;
    qualityScore: number;
    averagePosition: number;
}
export interface KeywordPlannerData {
    keyword: string;
    searchVolume: number;
    competition: 'LOW' | 'MEDIUM' | 'HIGH';
    competitionIndex: number;
    lowTopPageBid: number;
    highTopPageBid: number;
    currency: string;
}
export declare class GoogleAdsService {
    private configService;
    private prisma;
    private readonly logger;
    private readonly apiKey;
    private readonly customerId;
    private readonly developerToken;
    constructor(configService: ConfigService, prisma: PrismaService);
    getKeywordIdeas(seedKeywords: string[], languageCode?: string, locationCodes?: string[], includeAdultKeywords?: boolean): Promise<KeywordPlannerData[]>;
    createCampaign(userId: string, campaignData: {
        name: string;
        budget: number;
        dailyBudget: number;
        targetAudience: any;
        keywords: string[];
        adGroups: any[];
        ads: any[];
        startDate: string;
        endDate?: string;
    }): Promise<GoogleAdsCampaign>;
    getCampaignPerformance(campaignId: string, dateRange: {
        startDate: string;
        endDate: string;
    }): Promise<GoogleAdsMetrics[]>;
    updateKeywordBids(campaignId: string, bidUpdates: Array<{
        keywordId: string;
        newBid: number;
        reason: string;
    }>): Promise<void>;
    getAudienceInsights(seedAudiences: string[], demographics?: string[]): Promise<any>;
    optimizeCampaign(campaignId: string, optimizationType: 'KEYWORDS' | 'AUDIENCES' | 'BIDS' | 'ADS' | 'ALL'): Promise<any>;
    createResponsiveSearchAd(adGroupId: string, adData: {
        headlines: string[];
        descriptions: string[];
        finalUrl: string;
        path1?: string;
        path2?: string;
    }): Promise<GoogleAdsAd>;
    getQualityScoreInsights(campaignId: string): Promise<any>;
    private generateMockKeywordIdeas;
    private generateEnhancedKeywordIdeas;
    private simulateCampaignCreation;
    private simulatePerformanceData;
    private simulateBidUpdate;
    private simulateAudienceInsights;
    private generateOptimizationRecommendations;
    private applyOptimizations;
    private simulateResponsiveSearchAdCreation;
    private simulateQualityScoreInsights;
}
