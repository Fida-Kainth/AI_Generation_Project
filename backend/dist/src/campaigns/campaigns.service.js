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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var CampaignsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.CampaignsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const workflows_service_1 = require("../workflows/workflows.service");
const chatbot_service_1 = require("../ai/chatbot/chatbot.service");
const client_1 = require("@prisma/client");
let CampaignsService = CampaignsService_1 = class CampaignsService {
    constructor(prisma, workflows, chatbotService) {
        this.prisma = prisma;
        this.workflows = workflows;
        this.chatbotService = chatbotService;
        this.logger = new common_1.Logger(CampaignsService_1.name);
    }
    list(userId, isAdmin = false) {
        const whereClause = isAdmin ? {} : { userId };
        if (!isAdmin && !userId) {
            throw new common_1.BadRequestException('User ID is required for non-admin users');
        }
        return this.prisma.campaign.findMany({
            where: whereClause,
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        company: true
                    }
                }
            },
            orderBy: { createdAt: "desc" },
        });
    }
    async findOne(id, authenticatedUserId, isAdmin = false) {
        const campaign = await this.prisma.campaign.findUnique({
            where: { id },
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        company: true
                    }
                }
            }
        });
        if (!campaign) {
            throw new common_1.NotFoundException('Campaign not found');
        }
        if (!isAdmin && campaign.userId !== authenticatedUserId) {
            throw new common_1.ForbiddenException('Access denied: You do not have permission to access this campaign');
        }
        return campaign;
    }
    async create(dto, authenticatedUserId) {
        if (!authenticatedUserId) {
            throw new common_1.BadRequestException('Authenticated user ID is required to create a campaign');
        }
        const userId = authenticatedUserId;
        try {
            await this.prisma.user.findFirstOrThrow({ where: { id: userId } });
            const campaignSettings = {};
            if (dto.businessProfile) {
                campaignSettings.businessProfile = dto.businessProfile;
            }
            if (dto.audienceProfile) {
                campaignSettings.audienceProfile = dto.audienceProfile;
            }
            if (dto.goals?.length) {
                campaignSettings.goals = dto.goals;
            }
            if (dto.focusKeywords?.length) {
                campaignSettings.focusKeywords = dto.focusKeywords;
            }
            if (dto.autoStart !== undefined) {
                campaignSettings.autoStart = dto.autoStart;
            }
            const campaign = await this.prisma.campaign.create({
                data: {
                    userId: userId,
                    name: dto.name,
                    type: dto.type,
                    status: dto.status ?? "draft",
                    plan: dto.plan ?? "standard",
                    description: dto.description,
                    startDate: dto.startDate ? new Date(dto.startDate) : undefined,
                    endDate: dto.endDate ? new Date(dto.endDate) : undefined,
                    budget: dto.budget,
                    settings: Object.keys(campaignSettings).length > 0 ? campaignSettings : undefined,
                },
            });
            if (dto.autoStart !== false) {
                try {
                    await this.workflows.startCampaignAutomation({
                        campaignId: campaign.id,
                        userId: userId,
                        plan: campaign.plan ?? 'standard',
                        campaignType: campaign.type,
                        businessProfile: dto.businessProfile,
                        audienceProfile: dto.audienceProfile,
                        goals: dto.goals,
                        focusKeywords: dto.focusKeywords,
                    });
                }
                catch (workflowError) {
                    this.logger.error(`Failed to start automation for campaign ${campaign.id}: ${workflowError instanceof Error ? workflowError.message : 'Unknown error'}`);
                }
            }
            return campaign;
        }
        catch (error) {
            console.error('Error creating campaign:', error);
            throw error;
        }
    }
    async update(authenticatedUserId, id, dto, isAdmin = false) {
        const previousCampaign = await this.prisma.campaign.findUnique({
            where: { id },
            include: {
                chatbots: true,
            },
        });
        if (!previousCampaign) {
            throw new common_1.NotFoundException('Campaign not found');
        }
        if (!isAdmin && previousCampaign.userId !== authenticatedUserId) {
            throw new common_1.ForbiddenException('Access denied: You do not have permission to update this campaign');
        }
        const updatedCampaign = await this.prisma.campaign.update({
            where: { id },
            data: {
                ...dto,
                startDate: dto.startDate ? new Date(dto.startDate) : undefined,
                endDate: dto.endDate ? new Date(dto.endDate) : undefined
            },
            include: {
                chatbots: true,
            },
        });
        const previousStatus = previousCampaign?.status || 'draft';
        const newStatus = updatedCampaign.status;
        if (previousStatus !== newStatus) {
            let workflowRunStatus = null;
            if (newStatus === 'active' || newStatus === 'running') {
                workflowRunStatus = client_1.WorkflowRunStatus.ACTIVE;
            }
            else if (newStatus === 'completed') {
                workflowRunStatus = client_1.WorkflowRunStatus.COMPLETED;
            }
            else if (newStatus === 'pending' || newStatus === 'draft') {
                workflowRunStatus = client_1.WorkflowRunStatus.PENDING;
            }
            else if (newStatus === 'paused') {
                workflowRunStatus = client_1.WorkflowRunStatus.PAUSED;
            }
            if (workflowRunStatus) {
                try {
                    const updateData = {
                        status: workflowRunStatus,
                        updatedAt: new Date(),
                    };
                    if (workflowRunStatus === client_1.WorkflowRunStatus.ACTIVE) {
                        updateData.startedAt = new Date();
                    }
                    else if (workflowRunStatus === client_1.WorkflowRunStatus.COMPLETED) {
                        updateData.completedAt = new Date();
                        updateData.progress = 1;
                    }
                    const updateResult = await this.prisma.workflowRun.updateMany({
                        where: {
                            campaignId: id,
                            status: {
                                notIn: [client_1.WorkflowRunStatus.COMPLETED, client_1.WorkflowRunStatus.FAILED, client_1.WorkflowRunStatus.CANCELLED],
                            },
                        },
                        data: updateData,
                    });
                    if (updateResult.count > 0) {
                        this.logger.log(`Updated ${updateResult.count} workflow run(s) for campaign ${id} to status ${workflowRunStatus}`);
                    }
                }
                catch (workflowError) {
                    this.logger.error(`Failed to update workflow runs for campaign ${id}: ${workflowError instanceof Error ? workflowError.message : 'Unknown error'}`);
                }
            }
            if ((newStatus === 'active' || newStatus === 'running') &&
                (previousStatus !== 'active' && previousStatus !== 'running')) {
                const activeChatbot = updatedCampaign.chatbots.find((chatbot) => chatbot.status === 'ACTIVE');
                if (activeChatbot && this.chatbotService) {
                    this.logger.log(`Campaign ${id} activated with active chatbot ${activeChatbot.id}. Triggering AI content generation...`);
                    this.chatbotService.generateCampaignContent(updatedCampaign.userId, updatedCampaign.id, updatedCampaign).catch((error) => {
                        this.logger.error(`Failed to generate campaign content: ${error instanceof Error ? error.message : 'Unknown error'}`);
                    });
                }
                else if (!activeChatbot) {
                    this.logger.log(`Campaign ${id} activated but no active chatbot found. Create and activate a chatbot to generate AI content.`);
                }
            }
        }
        return updatedCampaign;
    }
    async delete(id, authenticatedUserId, isAdmin = false) {
        const campaign = await this.prisma.campaign.findUnique({
            where: { id },
        });
        if (!campaign) {
            throw new common_1.NotFoundException('Campaign not found');
        }
        if (!isAdmin && campaign.userId !== authenticatedUserId) {
            throw new common_1.ForbiddenException('Access denied: You do not have permission to delete this campaign');
        }
        return this.prisma.campaign.delete({ where: { id } });
    }
    async getInstagramPostsForDashboard(userId, refresh = false) {
        try {
            await this.cleanupEndedCampaignPosts(userId, 'INSTAGRAM');
            const activeCampaigns = await this.prisma.campaign.findMany({
                where: {
                    userId,
                    status: {
                        in: ['active', 'running'],
                    },
                },
                select: {
                    id: true,
                    name: true,
                    description: true,
                    settings: true,
                },
            });
            const activeCampaignIds = activeCampaigns.map(c => c.id);
            if (activeCampaignIds.length === 0) {
                return {
                    posts: [],
                    hashtags: [],
                };
            }
            if (refresh && activeCampaigns.length > 0) {
                this.refreshSocialMediaPosts(userId, activeCampaigns, 'INSTAGRAM').catch((error) => {
                    this.logger.error(`Background refresh failed for Instagram: ${error instanceof Error ? error.message : 'Unknown error'}`);
                });
            }
            const posts = await this.prisma.socialPost.findMany({
                where: {
                    userId,
                    platform: 'INSTAGRAM',
                    campaignId: {
                        in: activeCampaignIds,
                    },
                },
                include: {
                    comments: {
                        orderBy: { createdAt: 'desc' },
                        take: 10,
                    },
                    campaign: {
                        select: {
                            id: true,
                            name: true,
                            status: true,
                        },
                    },
                },
                orderBy: { createdAt: 'desc' },
                take: 20,
            });
            const hashtags = await this.prisma.trendingTopic.findMany({
                where: {
                    platform: 'INSTAGRAM',
                },
                orderBy: [
                    { volume: 'desc' },
                    { updatedAt: 'desc' },
                ],
                take: 20,
            });
            const campaigns = await this.prisma.campaign.findMany({
                where: { userId },
                select: { settings: true },
            });
            const campaignHashtags = new Set();
            campaigns.forEach(campaign => {
                const settings = campaign.settings;
                if (settings?.trendTags && Array.isArray(settings.trendTags)) {
                    settings.trendTags.forEach((tag) => campaignHashtags.add(tag));
                }
            });
            return {
                posts: posts.map(post => {
                    const metrics = post.metrics;
                    const permalink = metrics?.permalink || (post.platformPostId
                        ? `https://www.instagram.com/p/${post.platformPostId}/`
                        : null);
                    return {
                        id: post.id,
                        content: post.content,
                        hashtags: post.hashtags,
                        platform: post.platform,
                        metrics: post.metrics,
                        postedAt: post.postedAt,
                        createdAt: post.createdAt,
                        platformPostId: post.platformPostId,
                        permalink: permalink,
                        mediaUrls: post.mediaUrls,
                        campaign: post.campaign,
                        comments: post.comments.map(comment => ({
                            id: comment.id,
                            content: comment.content,
                            authorName: comment.authorName,
                            authorAvatar: comment.authorAvatar,
                            createdAt: comment.createdAt,
                            sentiment: comment.sentiment,
                        })),
                        commentCount: post.comments.length,
                    };
                }),
                hashtags: [
                    ...hashtags.map(h => ({
                        tag: h.hashtag || `#${h.topic}`,
                        volume: h.volume || 0,
                        relevanceScore: h.relevanceScore || 0,
                    })),
                    ...Array.from(campaignHashtags).slice(0, 10).map(tag => ({
                        tag: tag.startsWith('#') ? tag : `#${tag}`,
                        volume: 0,
                        relevanceScore: 0.5,
                    })),
                ],
            };
        }
        catch (error) {
            this.logger.error(`Failed to fetch Instagram posts: ${error instanceof Error ? error.message : 'Unknown error'}`);
            throw error;
        }
    }
    async getFacebookPostsForDashboard(userId, refresh = false) {
        try {
            await this.cleanupEndedCampaignPosts(userId, 'FACEBOOK');
            const activeCampaigns = await this.prisma.campaign.findMany({
                where: {
                    userId,
                    status: {
                        in: ['active', 'running'],
                    },
                },
                select: {
                    id: true,
                    name: true,
                    description: true,
                    settings: true,
                },
            });
            const activeCampaignIds = activeCampaigns.map(c => c.id);
            if (refresh && activeCampaigns.length > 0) {
                this.refreshSocialMediaPosts(userId, activeCampaigns, 'FACEBOOK').catch((error) => {
                    this.logger.error(`Background refresh failed for Facebook: ${error instanceof Error ? error.message : 'Unknown error'}`);
                });
            }
            if (activeCampaignIds.length === 0) {
                return {
                    posts: [],
                    hashtags: [],
                };
            }
            const posts = await this.prisma.socialPost.findMany({
                where: {
                    userId,
                    platform: 'FACEBOOK',
                    campaignId: {
                        in: activeCampaignIds,
                    },
                },
                include: {
                    comments: {
                        orderBy: { createdAt: 'desc' },
                        take: 10,
                    },
                    campaign: {
                        select: {
                            id: true,
                            name: true,
                            status: true,
                        },
                    },
                },
                orderBy: { createdAt: 'desc' },
                take: 20,
            });
            const hashtags = await this.prisma.trendingTopic.findMany({
                where: {
                    platform: 'FACEBOOK',
                },
                orderBy: [
                    { volume: 'desc' },
                    { updatedAt: 'desc' },
                ],
                take: 20,
            });
            const campaigns = await this.prisma.campaign.findMany({
                where: { userId },
                select: { settings: true },
            });
            const campaignHashtags = new Set();
            campaigns.forEach(campaign => {
                const settings = campaign.settings;
                if (settings?.trendTags && Array.isArray(settings.trendTags)) {
                    settings.trendTags.forEach((tag) => campaignHashtags.add(tag));
                }
            });
            return {
                posts: posts.map(post => {
                    const metrics = post.metrics;
                    const permalink = metrics?.permalink || (post.platformPostId
                        ? `https://www.facebook.com/${post.platformPostId}`
                        : null);
                    return {
                        id: post.id,
                        content: post.content,
                        hashtags: post.hashtags,
                        platform: post.platform,
                        metrics: post.metrics,
                        postedAt: post.postedAt,
                        createdAt: post.createdAt,
                        platformPostId: post.platformPostId,
                        permalink: permalink,
                        campaign: post.campaign,
                        comments: post.comments.map(comment => ({
                            id: comment.id,
                            content: comment.content,
                            authorName: comment.authorName,
                            authorAvatar: comment.authorAvatar,
                            createdAt: comment.createdAt,
                            sentiment: comment.sentiment,
                        })),
                        commentCount: post.comments.length,
                    };
                }),
                hashtags: [
                    ...hashtags.map(h => ({
                        tag: h.hashtag || `#${h.topic}`,
                        volume: h.volume || 0,
                        relevanceScore: h.relevanceScore || 0,
                    })),
                    ...Array.from(campaignHashtags).slice(0, 10).map(tag => ({
                        tag: tag.startsWith('#') ? tag : `#${tag}`,
                        volume: 0,
                        relevanceScore: 0.5,
                    })),
                ],
            };
        }
        catch (error) {
            this.logger.error(`Failed to fetch Facebook posts: ${error instanceof Error ? error.message : 'Unknown error'}`);
            throw error;
        }
    }
    async cleanupEndedCampaignPosts(userId, platform) {
        try {
            const endedCampaigns = await this.prisma.campaign.findMany({
                where: {
                    userId,
                    status: {
                        in: ['ended', 'completed', 'paused'],
                    },
                },
                select: {
                    id: true,
                },
            });
            const endedCampaignIds = endedCampaigns.map(c => c.id);
            if (endedCampaignIds.length === 0) {
                return;
            }
            const deleteResult = await this.prisma.socialPost.deleteMany({
                where: {
                    userId,
                    platform,
                    campaignId: {
                        in: endedCampaignIds,
                    },
                },
            });
            if (deleteResult.count > 0) {
                this.logger.log(`Cleaned up ${deleteResult.count} ${platform} posts from ended campaigns for user ${userId}`);
            }
        }
        catch (error) {
            this.logger.error(`Failed to cleanup ended campaign posts: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
    }
    async refreshSocialMediaPosts(userId, activeCampaigns, platform) {
        try {
            if (!this.chatbotService) {
                this.logger.warn('ChatbotService not available for refreshing social media posts');
                return;
            }
            this.logger.log(`Refreshing ${platform} posts for ${activeCampaigns.length} active campaigns`);
            for (const campaign of activeCampaigns) {
                try {
                    if (!campaign.description) {
                        continue;
                    }
                    const campaignFull = await this.prisma.campaign.findUnique({
                        where: { id: campaign.id },
                    });
                    if (campaignFull) {
                        await this.chatbotService.generateCampaignContent(userId, campaign.id, campaignFull);
                        this.logger.log(`Triggered refresh for ${platform} posts for campaign ${campaign.id}`);
                    }
                }
                catch (error) {
                    this.logger.error(`Failed to refresh posts for campaign ${campaign.id}: ${error instanceof Error ? error.message : 'Unknown error'}`);
                }
            }
        }
        catch (error) {
            this.logger.error(`Failed to refresh social media posts: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
    }
};
exports.CampaignsService = CampaignsService;
exports.CampaignsService = CampaignsService = CampaignsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(2, (0, common_1.Inject)((0, common_1.forwardRef)(() => chatbot_service_1.ChatbotService))),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        workflows_service_1.WorkflowsService,
        chatbot_service_1.ChatbotService])
], CampaignsService);
//# sourceMappingURL=campaigns.service.js.map