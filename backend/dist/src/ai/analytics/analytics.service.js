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
var AnalyticsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AnalyticsService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const prisma_service_1 = require("../../prisma/prisma.service");
let AnalyticsService = AnalyticsService_1 = class AnalyticsService {
    constructor(configService, prisma) {
        this.configService = configService;
        this.prisma = prisma;
        this.logger = new common_1.Logger(AnalyticsService_1.name);
    }
    async getAnalytics(userId, campaignId, dateRange) {
        try {
            this.logger.log(`Getting analytics for user ${userId}`);
            const metrics = await this.getMetrics(userId, dateRange);
            const performance = await this.getPerformanceData(userId, campaignId, dateRange);
            const predictions = await this.getPredictions(userId, dateRange);
            const insights = await this.generateInsights(metrics, performance);
            return {
                metrics,
                performance,
                predictions,
                insights,
            };
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            this.logger.error(`Failed to get analytics: ${msg}`);
            throw error;
        }
    }
    async getCampaignAnalytics(campaignId, dateRange) {
        try {
            this.logger.log(`Getting analytics for campaign ${campaignId}`);
            const campaign = await this.prisma.campaign.findUnique({
                where: { id: campaignId },
                include: {
                    aiContent: true,
                    socialPosts: true,
                    chatbots: true,
                },
            });
            if (!campaign) {
                throw new Error('Campaign not found');
            }
            const metrics = this.generateMockCampaignMetrics(campaign);
            const trends = this.generateMockTrends(dateRange);
            return {
                campaignId: campaign.id,
                name: campaign.name,
                type: campaign.type,
                metrics,
                trends,
            };
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            this.logger.error(`Failed to get campaign analytics: ${msg}`);
            throw error;
        }
    }
    async getAIUsageStats(userId, dateRange) {
        try {
            this.logger.log(`Getting AI usage stats for user ${userId}`);
            const whereClause = { userId };
            if (dateRange) {
                whereClause.requestTime = {
                    gte: dateRange.start,
                    lte: dateRange.end,
                };
            }
            const usage = await this.prisma.aPIUsage.findMany({
                where: whereClause,
                orderBy: { requestTime: 'desc' },
            });
            const stats = this.calculateUsageStats(usage);
            return {
                success: true,
                data: stats,
            };
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            this.logger.error(`Failed to get AI usage stats: ${msg}`);
            throw error;
        }
    }
    async getClientAnalytics(userId) {
        try {
            this.logger.log(`Getting client analytics for user ${userId}`);
            const clients = await this.prisma.client.findMany({
                where: { userId },
                include: {
                    campaigns: {
                        include: {
                            aiContent: true,
                            socialPosts: true,
                        },
                    },
                    reports: true,
                    chatbots: true,
                },
            });
            const analytics = this.calculateClientAnalytics(clients);
            return {
                success: true,
                data: analytics,
            };
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            this.logger.error(`Failed to get client analytics: ${msg}`);
            throw error;
        }
    }
    async getPredictiveAnalytics(userId) {
        try {
            this.logger.log(`Generating predictive analytics for user ${userId}`);
            const predictions = this.generateMockPredictions();
            return {
                success: true,
                data: predictions,
            };
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            this.logger.error(`Failed to get predictive analytics: ${msg}`);
            throw error;
        }
    }
    async getRealTimeMetrics(userId) {
        try {
            this.logger.log(`Getting real-time metrics for user ${userId}`);
            const metrics = this.generateMockRealTimeMetrics();
            return {
                success: true,
                data: metrics,
                lastUpdated: new Date(),
            };
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            this.logger.error(`Failed to get real-time metrics: ${msg}`);
            throw error;
        }
    }
    async exportAnalytics(userId, format, dateRange) {
        try {
            this.logger.log(`Exporting analytics for user ${userId} in ${format} format`);
            const analytics = await this.getAnalytics(userId, undefined, dateRange);
            const exportData = this.formatExportData(analytics, format);
            return {
                success: true,
                data: exportData,
                format,
                generatedAt: new Date(),
            };
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            this.logger.error(`Failed to export analytics: ${msg}`);
            throw error;
        }
    }
    async getMetrics(userId, dateRange) {
        const whereClause = { userId };
        if (dateRange) {
            whereClause.createdAt = {
                gte: dateRange.start,
                lte: dateRange.end,
            };
        }
        const [campaigns, clients, invoices] = await Promise.all([
            this.prisma.campaign.findMany({ where: whereClause }),
            this.prisma.client.findMany({ where: { userId } }),
            this.prisma.invoice.findMany({ where: whereClause }),
        ]);
        const activeCampaigns = campaigns.filter(c => c.status === 'active').length;
        const totalRevenue = invoices.reduce((sum, invoice) => sum + invoice.amount, 0);
        return {
            totalCampaigns: campaigns.length,
            activeCampaigns,
            totalClients: clients.length,
            totalRevenue,
            monthlyGrowth: this.calculateGrowth(campaigns),
        };
    }
    async getPerformanceData(userId, campaignId, dateRange) {
        return {
            campaignPerformance: this.generateMockCampaignPerformance(),
            topPerformingContent: this.generateMockTopContent(),
            clientSatisfaction: Math.random() * 2 + 3,
            aiUsageStats: this.generateMockAIUsageStats(),
        };
    }
    async getPredictions(userId, dateRange) {
        return {
            revenueForecast: this.generateMockRevenueForecast(),
            clientGrowth: this.generateMockClientGrowth(),
            campaignROI: this.generateMockCampaignROI(),
        };
    }
    async generateInsights(metrics, performance) {
        const insights = [];
        if (metrics.monthlyGrowth > 20) {
            insights.push('Your campaigns are showing excellent growth! Consider scaling successful strategies.');
        }
        if (performance.clientSatisfaction > 4) {
            insights.push('High client satisfaction indicates strong service delivery. Keep up the great work!');
        }
        if (performance.aiUsageStats.totalRequests > 1000) {
            insights.push('High AI usage suggests your automation is working well. Consider expanding AI capabilities.');
        }
        insights.push('Consider A/B testing different content types to optimize performance.');
        insights.push('Regular analytics review can help identify optimization opportunities.');
        return insights;
    }
    calculateGrowth(campaigns) {
        const currentMonth = campaigns.filter(c => {
            const createdAt = new Date(c.createdAt);
            const now = new Date();
            return createdAt.getMonth() === now.getMonth() && createdAt.getFullYear() === now.getFullYear();
        }).length;
        const lastMonth = campaigns.filter(c => {
            const createdAt = new Date(c.createdAt);
            const now = new Date();
            const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1);
            return createdAt.getMonth() === lastMonth.getMonth() && createdAt.getFullYear() === lastMonth.getFullYear();
        }).length;
        if (lastMonth === 0)
            return currentMonth > 0 ? 100 : 0;
        return ((currentMonth - lastMonth) / lastMonth) * 100;
    }
    calculateUsageStats(usage) {
        const stats = {
            totalRequests: usage.length,
            totalTokens: usage.reduce((sum, u) => sum + (u.tokensUsed || 0), 0),
            totalCost: usage.reduce((sum, u) => sum + (u.cost || 0), 0),
            byProvider: {},
            byService: {},
            dailyUsage: [],
        };
        usage.forEach((u) => {
            if (!stats.byProvider[u.provider]) {
                stats.byProvider[u.provider] = { requests: 0, tokens: 0, cost: 0 };
            }
            stats.byProvider[u.provider].requests += 1;
            stats.byProvider[u.provider].tokens += u.tokensUsed || 0;
            stats.byProvider[u.provider].cost += u.cost || 0;
            if (!stats.byService[u.service]) {
                stats.byService[u.service] = { requests: 0, tokens: 0, cost: 0 };
            }
            stats.byService[u.service].requests += 1;
            stats.byService[u.service].tokens += u.tokensUsed || 0;
            stats.byService[u.service].cost += u.cost || 0;
        });
        return stats;
    }
    calculateClientAnalytics(clients) {
        return {
            totalClients: clients.length,
            activeClients: clients.filter((c) => c.isActive).length,
            averageCampaignsPerClient: clients.reduce((sum, c) => sum + c.campaigns.length, 0) / clients.length,
            totalCampaigns: clients.reduce((sum, c) => sum + c.campaigns.length, 0),
            averageContentPerClient: clients.reduce((sum, c) => sum + c.campaigns.reduce((s, camp) => s + camp.aiContent.length, 0), 0) / clients.length,
        };
    }
    generateMockCampaignMetrics(campaign) {
        return {
            impressions: Math.floor(Math.random() * 100000) + 10000,
            clicks: Math.floor(Math.random() * 5000) + 500,
            conversions: Math.floor(Math.random() * 200) + 20,
            ctr: Math.random() * 5 + 1,
            conversionRate: Math.random() * 10 + 2,
            cost: Math.floor(Math.random() * 5000) + 500,
            roi: Math.random() * 300 + 100,
        };
    }
    generateMockTrends(dateRange) {
        return {
            daily: Array.from({ length: 30 }, (_, i) => ({
                date: new Date(Date.now() - i * 24 * 60 * 60 * 1000),
                impressions: Math.floor(Math.random() * 1000) + 100,
                clicks: Math.floor(Math.random() * 50) + 5,
                conversions: Math.floor(Math.random() * 10) + 1,
            })),
            weekly: Array.from({ length: 12 }, (_, i) => ({
                week: i + 1,
                impressions: Math.floor(Math.random() * 7000) + 700,
                clicks: Math.floor(Math.random() * 350) + 35,
                conversions: Math.floor(Math.random() * 70) + 7,
            })),
            monthly: Array.from({ length: 6 }, (_, i) => ({
                month: new Date(Date.now() - i * 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 7),
                impressions: Math.floor(Math.random() * 30000) + 3000,
                clicks: Math.floor(Math.random() * 1500) + 150,
                conversions: Math.floor(Math.random() * 300) + 30,
            })),
        };
    }
    generateMockCampaignPerformance() {
        return Array.from({ length: 5 }, (_, i) => ({
            id: `campaign_${i + 1}`,
            name: `Campaign ${i + 1}`,
            type: ['SEO', 'ADS', 'SOCIAL', 'EMAIL', 'CONTENT'][i],
            impressions: Math.floor(Math.random() * 100000) + 10000,
            clicks: Math.floor(Math.random() * 5000) + 500,
            conversions: Math.floor(Math.random() * 200) + 20,
            roi: Math.random() * 300 + 100,
        }));
    }
    generateMockTopContent() {
        return Array.from({ length: 5 }, (_, i) => ({
            id: `content_${i + 1}`,
            title: `Top Content ${i + 1}`,
            type: ['BLOG', 'AD_COPY', 'EMAIL', 'SOCIAL_POST', 'PRODUCT_DESCRIPTION'][i],
            engagement: Math.floor(Math.random() * 1000) + 100,
            shares: Math.floor(Math.random() * 100) + 10,
            views: Math.floor(Math.random() * 10000) + 1000,
        }));
    }
    generateMockAIUsageStats() {
        return {
            totalRequests: Math.floor(Math.random() * 5000) + 1000,
            totalTokens: Math.floor(Math.random() * 500000) + 100000,
            totalCost: Math.random() * 500 + 50,
            averageResponseTime: Math.random() * 2000 + 500,
            successRate: Math.random() * 10 + 90,
        };
    }
    generateMockRevenueForecast() {
        return Array.from({ length: 6 }, (_, i) => ({
            month: new Date(Date.now() + i * 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 7),
            predicted: Math.floor(Math.random() * 50000) + 20000,
            confidence: Math.random() * 20 + 80,
        }));
    }
    generateMockClientGrowth() {
        return Array.from({ length: 6 }, (_, i) => ({
            month: new Date(Date.now() + i * 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 7),
            predicted: Math.floor(Math.random() * 20) + 5,
            confidence: Math.random() * 20 + 80,
        }));
    }
    generateMockCampaignROI() {
        return Array.from({ length: 5 }, (_, i) => ({
            campaignType: ['SEO', 'ADS', 'SOCIAL', 'EMAIL', 'CONTENT'][i],
            predictedROI: Math.random() * 200 + 150,
            confidence: Math.random() * 20 + 80,
        }));
    }
    generateMockPredictions() {
        return {
            nextMonthRevenue: Math.floor(Math.random() * 50000) + 30000,
            clientGrowth: Math.floor(Math.random() * 10) + 5,
            campaignPerformance: {
                bestPerformingType: 'SOCIAL',
                worstPerformingType: 'EMAIL',
                recommendation: 'Increase investment in social media campaigns',
            },
        };
    }
    generateMockRealTimeMetrics() {
        return {
            activeUsers: Math.floor(Math.random() * 1000) + 100,
            currentSessions: Math.floor(Math.random() * 100) + 10,
            realTimeConversions: Math.floor(Math.random() * 10) + 1,
            systemHealth: 'healthy',
            lastUpdated: new Date(),
        };
    }
    formatExportData(analytics, format) {
        return {
            format,
            data: analytics,
            exportedAt: new Date(),
        };
    }
};
exports.AnalyticsService = AnalyticsService;
exports.AnalyticsService = AnalyticsService = AnalyticsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService,
        prisma_service_1.PrismaService])
], AnalyticsService);
//# sourceMappingURL=analytics.service.js.map