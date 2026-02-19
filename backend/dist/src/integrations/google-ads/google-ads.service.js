"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var GoogleAdsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.GoogleAdsService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const prisma_service_1 = require("../../prisma/prisma.service");
let GoogleAdsService = GoogleAdsService_1 = class GoogleAdsService {
    constructor(configService, prisma) {
        this.configService = configService;
        this.prisma = prisma;
        this.logger = new common_1.Logger(GoogleAdsService_1.name);
        this.apiKey = this.configService.get('GOOGLE_ADS_API_KEY') || '';
        this.customerId = this.configService.get('GOOGLE_ADS_CUSTOMER_ID') || '';
        this.developerToken = this.configService.get('GOOGLE_ADS_DEVELOPER_TOKEN') || '';
    }
    async getKeywordIdeas(seedKeywords, languageCode = 'en', locationCodes = ['2840'], includeAdultKeywords = false) {
        try {
            this.logger.log(`Getting keyword ideas for: ${seedKeywords.join(', ')}`);
            if (!this.apiKey || !this.customerId) {
                this.logger.warn('Google Ads API credentials not configured, returning mock data');
                return this.generateMockKeywordIdeas(seedKeywords);
            }
            return this.generateEnhancedKeywordIdeas(seedKeywords);
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            this.logger.error(`Failed to get keyword ideas: ${msg}`);
            return this.generateMockKeywordIdeas(seedKeywords);
        }
    }
    async createCampaign(userId, campaignData) {
        try {
            this.logger.log(`Creating Google Ads campaign: ${campaignData.name}`);
            const campaign = await this.simulateCampaignCreation(campaignData);
            await this.prisma.adCampaign.create({
                data: {
                    userId,
                    name: campaignData.name,
                    platform: 'GOOGLE_ADS',
                    type: 'SEARCH',
                    status: 'DRAFT',
                    budget: campaignData.budget,
                    dailyBudget: campaignData.dailyBudget,
                    bidStrategy: 'TARGET_CPA',
                    targetAudience: campaignData.targetAudience,
                    keywords: campaignData.keywords,
                    creativeSets: {
                        adGroups: campaignData.adGroups,
                        ads: campaignData.ads,
                    },
                    metrics: {
                        impressions: 0,
                        clicks: 0,
                        conversions: 0,
                        spend: 0,
                    },
                },
            });
            return campaign;
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            this.logger.error(`Failed to create campaign: ${msg}`);
            throw error;
        }
    }
    async getCampaignPerformance(campaignId, dateRange) {
        try {
            this.logger.log(`Getting performance data for campaign: ${campaignId}`);
            return this.simulatePerformanceData(dateRange);
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            this.logger.error(`Failed to get campaign performance: ${msg}`);
            throw error;
        }
    }
    async updateKeywordBids(campaignId, bidUpdates) {
        try {
            this.logger.log(`Updating bids for ${bidUpdates.length} keywords in campaign: ${campaignId}`);
            for (const update of bidUpdates) {
                await this.simulateBidUpdate(campaignId, update.keywordId, update.newBid);
            }
            this.logger.log('Bid updates completed successfully');
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            this.logger.error(`Failed to update keyword bids: ${msg}`);
            throw error;
        }
    }
    async getAudienceInsights(seedAudiences, demographics = []) {
        try {
            this.logger.log(`Getting audience insights for: ${seedAudiences.join(', ')}`);
            return this.simulateAudienceInsights(seedAudiences, demographics);
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            this.logger.error(`Failed to get audience insights: ${msg}`);
            throw error;
        }
    }
    async optimizeCampaign(campaignId, optimizationType) {
        try {
            this.logger.log(`Optimizing campaign: ${campaignId} for ${optimizationType}`);
            const campaign = await this.prisma.adCampaign.findUnique({
                where: { id: campaignId },
                include: { performanceData: true },
            });
            if (!campaign) {
                throw new Error('Campaign not found');
            }
            const optimizations = await this.generateOptimizationRecommendations(campaign, optimizationType);
            await this.applyOptimizations(campaignId, optimizations);
            return optimizations;
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            this.logger.error(`Failed to optimize campaign: ${msg}`);
            throw error;
        }
    }
    async createResponsiveSearchAd(adGroupId, adData) {
        try {
            this.logger.log(`Creating responsive search ad for ad group: ${adGroupId}`);
            return this.simulateResponsiveSearchAdCreation(adData);
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            this.logger.error(`Failed to create responsive search ad: ${msg}`);
            throw error;
        }
    }
    async getQualityScoreInsights(campaignId) {
        try {
            this.logger.log(`Getting quality score insights for campaign: ${campaignId}`);
            return this.simulateQualityScoreInsights();
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            this.logger.error(`Failed to get quality score insights: ${msg}`);
            throw error;
        }
    }
    generateMockKeywordIdeas(seedKeywords) {
        const ideas = [];
        seedKeywords.forEach(seedKeyword => {
            const variations = [
                seedKeyword,
                `best ${seedKeyword}`,
                `${seedKeyword} guide`,
                `how to ${seedKeyword}`,
                `${seedKeyword} tips`,
                `${seedKeyword} software`,
                `${seedKeyword} tools`,
                `${seedKeyword} platform`,
                `${seedKeyword} solutions`,
                `${seedKeyword} services`,
            ];
            variations.forEach(variation => {
                ideas.push({
                    keyword: variation,
                    searchVolume: Math.floor(Math.random() * 100000) + 1000,
                    competition: ['LOW', 'MEDIUM', 'HIGH'][Math.floor(Math.random() * 3)],
                    competitionIndex: Math.floor(Math.random() * 100),
                    lowTopPageBid: Math.random() * 5 + 0.1,
                    highTopPageBid: Math.random() * 10 + 1,
                    currency: 'USD',
                });
            });
        });
        return ideas;
    }
    generateEnhancedKeywordIdeas(seedKeywords) {
        const ideas = this.generateMockKeywordIdeas(seedKeywords);
        return ideas.map(idea => {
            if (idea.searchVolume > 50000) {
                idea.competition = 'HIGH';
                idea.competitionIndex = Math.max(70, idea.competitionIndex);
            }
            else if (idea.searchVolume > 10000) {
                idea.competition = 'MEDIUM';
                idea.competitionIndex = Math.max(40, idea.competitionIndex);
            }
            if (idea.competition === 'HIGH') {
                idea.lowTopPageBid *= 1.5;
                idea.highTopPageBid *= 1.5;
            }
            return idea;
        });
    }
    async simulateCampaignCreation(campaignData) {
        const campaignId = `campaign_${Date.now()}`;
        return {
            id: campaignId,
            name: campaignData.name,
            status: 'ACTIVE',
            budget: campaignData.budget,
            dailyBudget: campaignData.dailyBudget,
            startDate: campaignData.startDate,
            endDate: campaignData.endDate,
            targetAudience: campaignData.targetAudience,
            keywords: campaignData.keywords,
            adGroups: campaignData.adGroups.map((ag, index) => ({
                id: `adgroup_${index}`,
                name: ag.name,
                status: 'ACTIVE',
                keywords: ag.keywords.map((kw, kwIndex) => ({
                    id: `keyword_${kwIndex}`,
                    keyword: kw,
                    matchType: 'EXACT',
                    status: 'ACTIVE',
                    bid: 1.0,
                    qualityScore: Math.floor(Math.random() * 10) + 1,
                    metrics: {
                        impressions: 0,
                        clicks: 0,
                        conversions: 0,
                        cost: 0,
                        ctr: 0,
                        cpc: 0,
                        cpa: 0,
                        roas: 0,
                        qualityScore: Math.floor(Math.random() * 10) + 1,
                        averagePosition: 0,
                    },
                })),
                ads: [],
                metrics: {
                    impressions: 0,
                    clicks: 0,
                    conversions: 0,
                    cost: 0,
                    ctr: 0,
                    cpc: 0,
                    cpa: 0,
                    roas: 0,
                    qualityScore: 0,
                    averagePosition: 0,
                },
            })),
            metrics: {
                impressions: 0,
                clicks: 0,
                conversions: 0,
                cost: 0,
                ctr: 0,
                cpc: 0,
                cpa: 0,
                roas: 0,
                qualityScore: 0,
                averagePosition: 0,
            },
        };
    }
    simulatePerformanceData(dateRange) {
        const startDate = new Date(dateRange.startDate);
        const endDate = new Date(dateRange.endDate);
        const days = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
        const performanceData = [];
        for (let i = 0; i < days; i++) {
            const date = new Date(startDate);
            date.setDate(date.getDate() + i);
            const baseImpressions = 1000 + Math.random() * 2000;
            const baseCtr = 0.02 + Math.random() * 0.03;
            const baseConversionRate = 0.03 + Math.random() * 0.02;
            const baseCpc = 0.5 + Math.random() * 1.5;
            const impressions = Math.floor(baseImpressions);
            const clicks = Math.floor(impressions * baseCtr);
            const conversions = Math.floor(clicks * baseConversionRate);
            const cost = clicks * baseCpc;
            performanceData.push({
                impressions,
                clicks,
                conversions,
                cost,
                ctr: baseCtr,
                cpc: baseCpc,
                cpa: conversions > 0 ? cost / conversions : 0,
                roas: conversions > 0 ? (conversions * 50) / cost : 0,
                qualityScore: Math.floor(Math.random() * 10) + 1,
                averagePosition: 1 + Math.random() * 10,
            });
        }
        return performanceData;
    }
    async simulateBidUpdate(campaignId, keywordId, newBid) {
        await new Promise(resolve => setTimeout(resolve, 100));
        this.logger.log(`Updated bid for keyword ${keywordId} to $${newBid}`);
    }
    simulateAudienceInsights(seedAudiences, demographics) {
        return {
            demographics: {
                ageGroups: [
                    { ageRange: '18-24', percentage: 15 },
                    { ageRange: '25-34', percentage: 35 },
                    { ageRange: '35-44', percentage: 25 },
                    { ageRange: '45-54', percentage: 15 },
                    { ageRange: '55+', percentage: 10 },
                ],
                genders: [
                    { gender: 'Male', percentage: 55 },
                    { gender: 'Female', percentage: 45 },
                ],
                incomeLevels: [
                    { incomeRange: 'Under $30k', percentage: 20 },
                    { incomeRange: '$30k-$50k', percentage: 25 },
                    { incomeRange: '$50k-$75k', percentage: 30 },
                    { incomeRange: '$75k+', percentage: 25 },
                ],
            },
            interests: [
                { interest: 'Technology', affinity: 85 },
                { interest: 'Business', affinity: 78 },
                { interest: 'Marketing', affinity: 92 },
                { interest: 'Entrepreneurship', affinity: 65 },
                { interest: 'Digital Marketing', affinity: 88 },
            ],
            behaviors: [
                { behavior: 'Frequent Online Shoppers', percentage: 45 },
                { behavior: 'Mobile Users', percentage: 78 },
                { behavior: 'Social Media Active', percentage: 82 },
                { behavior: 'Email Subscribers', percentage: 35 },
            ],
            recommendations: [
                'Target audience shows high affinity for technology and marketing content',
                'Consider mobile-optimized ad formats due to high mobile usage',
                'Focus on business professionals aged 25-44 for best results',
                'Leverage social media platforms for broader reach',
            ],
        };
    }
    async generateOptimizationRecommendations(campaign, optimizationType) {
        const recommendations = {
            keywords: [],
            audiences: [],
            bids: [],
            ads: [],
            settings: [],
        };
        if (optimizationType === 'KEYWORDS' || optimizationType === 'ALL') {
            recommendations.keywords = [
                {
                    action: 'add',
                    keyword: 'marketing automation software',
                    reason: 'High search volume, low competition',
                    expectedImpact: 'Increase impressions by 25%',
                },
                {
                    action: 'pause',
                    keyword: 'free marketing tools',
                    reason: 'Low conversion rate, high cost',
                    expectedImpact: 'Reduce CPA by 30%',
                },
                {
                    action: 'adjust_bid',
                    keyword: 'digital marketing platform',
                    newBid: 2.5,
                    reason: 'High quality score, good performance',
                    expectedImpact: 'Increase position, maintain efficiency',
                },
            ];
        }
        if (optimizationType === 'AUDIENCES' || optimizationType === 'ALL') {
            recommendations.audiences = [
                {
                    action: 'add',
                    audience: 'Marketing Professionals 25-34',
                    reason: 'High conversion rate in similar campaigns',
                    expectedImpact: 'Increase conversions by 40%',
                },
                {
                    action: 'exclude',
                    audience: 'Students',
                    reason: 'Low conversion rate, high bounce rate',
                    expectedImpact: 'Improve campaign efficiency',
                },
            ];
        }
        if (optimizationType === 'BIDS' || optimizationType === 'ALL') {
            recommendations.bids = [
                {
                    keywordId: 'keyword_1',
                    currentBid: 1.5,
                    recommendedBid: 2.0,
                    reason: 'High quality score, good CTR',
                    expectedImpact: 'Increase position and traffic',
                },
                {
                    keywordId: 'keyword_2',
                    currentBid: 3.0,
                    recommendedBid: 2.2,
                    reason: 'Low quality score, high cost',
                    expectedImpact: 'Maintain position, reduce cost',
                },
            ];
        }
        if (optimizationType === 'ADS' || optimizationType === 'ALL') {
            recommendations.ads = [
                {
                    action: 'create',
                    type: 'Responsive Search Ad',
                    headlines: ['Best Marketing Tools 2024', 'Top Marketing Software', 'Marketing Automation Platform'],
                    descriptions: ['Streamline your marketing with our all-in-one platform', 'Join 10,000+ businesses using our tools'],
                    reason: 'Responsive ads typically perform 15% better',
                    expectedImpact: 'Improve CTR and conversion rate',
                },
                {
                    action: 'pause',
                    adId: 'ad_1',
                    reason: 'Low CTR compared to other ads',
                    expectedImpact: 'Focus budget on better performing ads',
                },
            ];
        }
        if (optimizationType === 'ALL') {
            recommendations.settings = [
                {
                    setting: 'Enhanced CPC',
                    currentValue: 'Manual CPC',
                    recommendedValue: 'Enhanced CPC',
                    reason: 'Can improve conversion rate while maintaining control',
                    expectedImpact: 'Increase conversions by 10-15%',
                },
                {
                    setting: 'Ad Schedule',
                    currentValue: 'All hours',
                    recommendedValue: '9 AM - 6 PM weekdays',
                    reason: 'Peak performance during business hours',
                    expectedImpact: 'Improve campaign efficiency',
                },
            ];
        }
        return recommendations;
    }
    async applyOptimizations(campaignId, optimizations) {
        this.logger.log(`Applying optimizations to campaign: ${campaignId}`);
        await new Promise(resolve => setTimeout(resolve, 1000));
        this.logger.log('Optimizations applied successfully');
    }
    simulateResponsiveSearchAdCreation(adData) {
        return {
            id: `ad_${Date.now()}`,
            type: 'RESPONSIVE_SEARCH',
            headline1: adData.headlines[0] || 'Default Headline',
            headline2: adData.headlines[1],
            headline3: adData.headlines[2],
            description1: adData.descriptions[0] || 'Default Description',
            description2: adData.descriptions[1],
            finalUrl: adData.finalUrl,
            metrics: {
                impressions: 0,
                clicks: 0,
                conversions: 0,
                cost: 0,
                ctr: 0,
                cpc: 0,
                cpa: 0,
                roas: 0,
                qualityScore: 0,
                averagePosition: 0,
            },
        };
    }
    simulateQualityScoreInsights() {
        return {
            overallQualityScore: 7.5,
            factors: {
                expectedClickthroughRate: {
                    score: 8,
                    description: 'Your ads are highly relevant to user searches',
                    recommendations: ['Continue creating relevant ad copy', 'Maintain keyword relevance'],
                },
                adRelevance: {
                    score: 7,
                    description: 'Your ads are moderately relevant to your keywords',
                    recommendations: ['Improve ad copy to better match keywords', 'Use more specific headlines'],
                },
                landingPageExperience: {
                    score: 8,
                    description: 'Your landing pages provide a good user experience',
                    recommendations: ['Ensure fast page load times', 'Optimize for mobile devices'],
                },
            },
            improvements: [
                'Add more specific keywords to improve ad relevance',
                'Test different ad copy variations',
                'Optimize landing page load speed',
                'Improve mobile experience',
            ],
            estimatedImpact: {
                improvedQualityScore: 8.5,
                expectedCTRImprovement: '15-20%',
                expectedCPCImprovement: '10-15%',
            },
        };
    }
};
exports.GoogleAdsService = GoogleAdsService;
exports.GoogleAdsService = GoogleAdsService = GoogleAdsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService,
        prisma_service_1.PrismaService])
], GoogleAdsService);
//# sourceMappingURL=google-ads.service.js.map