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
var CostMonitoringService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.CostMonitoringService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const prisma_service_1 = require("../../prisma/prisma.service");
const schedule_1 = require("@nestjs/schedule");
let CostMonitoringService = CostMonitoringService_1 = class CostMonitoringService {
    constructor(configService, prisma) {
        this.configService = configService;
        this.prisma = prisma;
        this.logger = new common_1.Logger(CostMonitoringService_1.name);
    }
    async getUserCostSummary(userId, period = 'month') {
        try {
            const now = new Date();
            let startDate;
            switch (period) {
                case 'day':
                    startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
                    break;
                case 'week':
                    startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
                    break;
                case 'month':
                    startDate = new Date(now.getFullYear(), now.getMonth(), 1);
                    break;
            }
            const usage = await this.prisma.aPIUsage.aggregate({
                where: {
                    userId,
                    requestTime: { gte: startDate },
                    service: 'chatbot',
                },
                _sum: {
                    cost: true,
                    tokensUsed: true,
                },
                _count: {
                    id: true,
                },
            });
            const config = this.getCostConfig();
            const totalCost = usage._sum.cost || 0;
            const totalTokens = usage._sum.tokensUsed || 0;
            const totalRequests = usage._count.id || 0;
            return {
                period,
                totalCost,
                totalTokens,
                totalRequests,
                averageCostPerRequest: totalRequests > 0 ? totalCost / totalRequests : 0,
                averageTokensPerRequest: totalRequests > 0 ? totalTokens / totalRequests : 0,
                limits: {
                    daily: config.limitPerDay,
                    monthly: config.limitPerUserMonthly,
                },
                usage: {
                    dailyPercentage: (totalCost / config.limitPerDay) * 100,
                    monthlyPercentage: (totalCost / config.limitPerUserMonthly) * 100,
                },
                isOverLimit: {
                    daily: totalCost > config.limitPerDay,
                    monthly: totalCost > config.limitPerUserMonthly,
                },
            };
        }
        catch (error) {
            this.logger.error(`Failed to get user cost summary: ${error}`);
            throw error;
        }
    }
    async getAllUsersCostSummary(period = 'month') {
        try {
            const now = new Date();
            let startDate;
            switch (period) {
                case 'day':
                    startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
                    break;
                case 'week':
                    startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
                    break;
                case 'month':
                    startDate = new Date(now.getFullYear(), now.getMonth(), 1);
                    break;
            }
            const usage = await this.prisma.aPIUsage.aggregate({
                where: {
                    requestTime: { gte: startDate },
                    service: 'chatbot',
                },
                _sum: {
                    cost: true,
                    tokensUsed: true,
                },
                _count: {
                    id: true,
                },
            });
            const totalCost = usage._sum.cost || 0;
            const totalTokens = usage._sum.tokensUsed || 0;
            const totalRequests = usage._count.id || 0;
            const uniqueUsers = await this.prisma.aPIUsage.findMany({
                where: {
                    requestTime: { gte: startDate },
                    service: 'chatbot',
                },
                select: {
                    userId: true,
                },
                distinct: ['userId'],
            });
            return {
                period,
                totalCost,
                totalTokens,
                totalRequests,
                uniqueUsers: uniqueUsers.length,
                averageCostPerRequest: totalRequests > 0 ? totalCost / totalRequests : 0,
                averageTokensPerRequest: totalRequests > 0 ? totalTokens / totalRequests : 0,
                averageCostPerUser: uniqueUsers.length > 0 ? totalCost / uniqueUsers.length : 0,
            };
        }
        catch (error) {
            this.logger.error(`Failed to get all users cost summary: ${error}`);
            throw error;
        }
    }
    async getTopUsersByCost(limit = 10, period = 'month') {
        try {
            const now = new Date();
            let startDate;
            switch (period) {
                case 'day':
                    startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
                    break;
                case 'week':
                    startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
                    break;
                case 'month':
                    startDate = new Date(now.getFullYear(), now.getMonth(), 1);
                    break;
            }
            const topUsers = await this.prisma.aPIUsage.groupBy({
                by: ['userId'],
                where: {
                    requestTime: { gte: startDate },
                    service: 'chatbot',
                },
                _sum: {
                    cost: true,
                    tokensUsed: true,
                },
                _count: {
                    id: true,
                },
                orderBy: {
                    _sum: {
                        cost: 'desc',
                    },
                },
                take: limit,
            });
            const userIds = topUsers.map(user => user.userId);
            const users = await this.prisma.user.findMany({
                where: {
                    id: { in: userIds },
                },
                select: {
                    id: true,
                    name: true,
                    email: true,
                },
            });
            const userMap = new Map(users.map(user => [user.id, user]));
            return topUsers.map(user => ({
                user: userMap.get(user.userId) || { id: user.userId, name: 'Unknown', email: 'Unknown' },
                totalCost: user._sum.cost || 0,
                totalTokens: user._sum.tokensUsed || 0,
                totalRequests: user._count.id || 0,
            }));
        }
        catch (error) {
            this.logger.error(`Failed to get top users by cost: ${error}`);
            throw error;
        }
    }
    async checkUsersApproachingLimits() {
        try {
            const config = this.getCostConfig();
            const alertThreshold = config.alertThresholdPercentage / 100;
            const now = new Date();
            const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
            const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
            const dailyUsage = await this.prisma.aPIUsage.groupBy({
                by: ['userId'],
                where: {
                    requestTime: { gte: startOfDay },
                    service: 'chatbot',
                },
                _sum: {
                    cost: true,
                },
            });
            const monthlyUsage = await this.prisma.aPIUsage.groupBy({
                by: ['userId'],
                where: {
                    requestTime: { gte: startOfMonth },
                    service: 'chatbot',
                },
                _sum: {
                    cost: true,
                },
            });
            const dailyAlerts = dailyUsage
                .filter(user => (user._sum.cost || 0) >= config.limitPerDay * alertThreshold)
                .map(user => ({
                userId: user.userId,
                cost: user._sum.cost || 0,
                limit: config.limitPerDay,
                percentage: ((user._sum.cost || 0) / config.limitPerDay) * 100,
            }));
            const monthlyAlerts = monthlyUsage
                .filter(user => (user._sum.cost || 0) >= config.limitPerUserMonthly * alertThreshold)
                .map(user => ({
                userId: user.userId,
                cost: user._sum.cost || 0,
                limit: config.limitPerUserMonthly,
                percentage: ((user._sum.cost || 0) / config.limitPerUserMonthly) * 100,
            }));
            return {
                dailyAlerts,
                monthlyAlerts,
            };
        }
        catch (error) {
            this.logger.error(`Failed to check users approaching limits: ${error}`);
            throw error;
        }
    }
    async dailyCostMonitoring() {
        try {
            this.logger.log('Running daily cost monitoring...');
            const alerts = await this.checkUsersApproachingLimits();
            if (alerts.dailyAlerts.length > 0 || alerts.monthlyAlerts.length > 0) {
                this.logger.warn(`Cost limit alerts: ${alerts.dailyAlerts.length} daily, ${alerts.monthlyAlerts.length} monthly`);
                alerts.dailyAlerts.forEach((alert) => {
                    this.logger.warn(`User ${alert.userId} approaching daily limit: ${alert.percentage.toFixed(1)}%`);
                });
                alerts.monthlyAlerts.forEach((alert) => {
                    this.logger.warn(`User ${alert.userId} approaching monthly limit: ${alert.percentage.toFixed(1)}%`);
                });
            }
            this.logger.log('Daily cost monitoring completed');
        }
        catch (error) {
            this.logger.error(`Daily cost monitoring failed: ${error}`);
        }
    }
    getCostConfig() {
        return {
            limitPerUserMonthly: this.configService.get('chatbot.costManagement.limitPerUserMonthly', 50.00),
            limitPerDay: this.configService.get('chatbot.costManagement.limitPerDay', 100.00),
            alertThresholdPercentage: this.configService.get('chatbot.costManagement.alertThresholdPercentage', 80),
        };
    }
};
exports.CostMonitoringService = CostMonitoringService;
__decorate([
    (0, schedule_1.Cron)(schedule_1.CronExpression.EVERY_DAY_AT_9AM),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], CostMonitoringService.prototype, "dailyCostMonitoring", null);
exports.CostMonitoringService = CostMonitoringService = CostMonitoringService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService,
        prisma_service_1.PrismaService])
], CostMonitoringService);
//# sourceMappingURL=cost-monitoring.service.js.map