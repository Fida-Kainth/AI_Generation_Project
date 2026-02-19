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
Object.defineProperty(exports, "__esModule", { value: true });
exports.StatsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let StatsService = class StatsService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getStats() {
        const userCount = await this.prisma.user.count({ where: { role: 'USER' } });
        const campaignCount = await this.prisma.campaign.count();
        const clientCount = await this.prisma.client.count();
        const activeCampaigns = await this.prisma.campaign.count({
            where: { status: 'active' }
        });
        return {
            userCount,
            campaignCount,
            clientCount,
            activeCampaigns,
        };
    }
    async getUserStats(userId) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            include: {
                campaigns: true,
                clients: true,
                aiContent: true,
                socialPosts: true,
            },
        });
        if (!user) {
            throw new Error('User not found');
        }
        return {
            userId,
            totalCampaigns: user.campaigns.length,
            totalClients: user.clients.length,
            totalContent: user.aiContent.length,
            totalSocialPosts: user.socialPosts.length,
            activeCampaigns: user.campaigns.filter(c => c.status === 'active').length,
        };
    }
    async getSystemStats() {
        const [totalUsers, totalClients, totalCampaigns, totalContent, totalSocialPosts, totalChatbots, totalRevenue,] = await Promise.all([
            this.prisma.user.count(),
            this.prisma.client.count(),
            this.prisma.campaign.count(),
            this.prisma.aIContent.count(),
            this.prisma.socialPost.count(),
            this.prisma.chatbot.count(),
            this.prisma.invoice.aggregate({
                _sum: { amount: true },
                where: { status: 'paid' },
            }),
        ]);
        return {
            totalUsers,
            totalClients,
            totalCampaigns,
            totalContent,
            totalSocialPosts,
            totalChatbots,
            totalRevenue: totalRevenue._sum.amount || 0,
        };
    }
};
exports.StatsService = StatsService;
exports.StatsService = StatsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], StatsService);
//# sourceMappingURL=stats.service.js.map