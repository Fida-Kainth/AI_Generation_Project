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
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChatbotController = void 0;
const common_1 = require("@nestjs/common");
const chatbot_service_1 = require("./chatbot.service");
const cost_monitoring_service_1 = require("./cost-monitoring.service");
const auth_guard_1 = require("../../auth/auth.guard");
const process_message_dto_1 = require("./dto/process-message.dto");
const create_chatbot_dto_1 = require("../dto/create-chatbot.dto");
const train_chatbot_dto_1 = require("./dto/train-chatbot.dto");
const prisma_service_1 = require("../../prisma/prisma.service");
const config_1 = require("@nestjs/config");
let ChatbotController = class ChatbotController {
    constructor(chatbotService, costMonitoringService, prisma, configService) {
        this.chatbotService = chatbotService;
        this.costMonitoringService = costMonitoringService;
        this.prisma = prisma;
        this.configService = configService;
        this.logger = new common_1.Logger('ChatbotController');
    }
    async createChatbot(req, body) {
        try {
            const result = await this.chatbotService.createChatbot({
                name: body.name,
                description: body.description,
                platform: body.platform,
                webhookUrl: body.webhookUrl,
                personality: body.personality,
                language: body.language,
                capabilities: body.capabilities,
                trainingData: body.trainingData,
            });
            const savedChatbot = await this.chatbotService.saveChatbotToDatabase(req.user.sub, body.clientId, body.campaignId, body, result);
            return {
                success: true,
                data: {
                    ...savedChatbot,
                    integration: result.integration,
                },
            };
        }
        catch (error) {
            throw new common_1.HttpException(`Failed to create chatbot: ${error instanceof Error ? error.message : 'Unknown error'}`, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async processMessage(req, chatbotId, body) {
        try {
            const chatbot = await this.chatbotService.getChatbotById(chatbotId);
            if (!chatbot || chatbot.userId !== req.user.sub) {
                throw new common_1.HttpException('Chatbot not found or access denied', common_1.HttpStatus.NOT_FOUND);
            }
            const context = {
                sessionId: body.sessionId,
                userId: req.user.sub,
                previousMessages: body.previousMessages || [],
                intent: body.intent,
                entities: body.entities,
            };
            const response = await this.chatbotService.processMessage(chatbotId, body.message, context);
            return {
                success: true,
                data: response,
            };
        }
        catch (error) {
            throw new common_1.HttpException(`Failed to process message: ${error instanceof Error ? error.message : 'Unknown error'}`, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async trainChatbot(req, chatbotId, body) {
        try {
            const chatbot = await this.chatbotService.getChatbotById(chatbotId);
            if (!chatbot || chatbot.userId !== req.user.sub) {
                throw new common_1.HttpException('Chatbot not found or access denied', common_1.HttpStatus.NOT_FOUND);
            }
            const result = await this.chatbotService.trainChatbot(chatbotId, body.trainingData);
            return {
                success: true,
                data: result,
            };
        }
        catch (error) {
            throw new common_1.HttpException(`Failed to train chatbot: ${error instanceof Error ? error.message : 'Unknown error'}`, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async getConversationHistory(req, chatbotId, sessionId, limit) {
        try {
            const chatbot = await this.chatbotService.getChatbotById(chatbotId);
            if (!chatbot || chatbot.userId !== req.user.sub) {
                throw new common_1.HttpException('Chatbot not found or access denied', common_1.HttpStatus.NOT_FOUND);
            }
            const result = await this.chatbotService.getConversationHistory(chatbotId, sessionId, limit ? parseInt(limit) : 50);
            return result;
        }
        catch (error) {
            throw new common_1.HttpException(`Failed to get conversation history: ${error instanceof Error ? error.message : 'Unknown error'}`, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async getChatbotAnalytics(req, chatbotId, startDate, endDate) {
        try {
            const chatbot = await this.chatbotService.getChatbotById(chatbotId);
            if (!chatbot || chatbot.userId !== req.user.sub) {
                throw new common_1.HttpException('Chatbot not found or access denied', common_1.HttpStatus.NOT_FOUND);
            }
            const dateRange = startDate && endDate ? {
                start: new Date(startDate),
                end: new Date(endDate),
            } : undefined;
            const result = await this.chatbotService.analyzePerformance(chatbotId, dateRange);
            return result;
        }
        catch (error) {
            throw new common_1.HttpException(`Failed to get analytics: ${error instanceof Error ? error.message : 'Unknown error'}`, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async updateChatbotSettings(req, chatbotId, body) {
        try {
            const chatbot = await this.chatbotService.getChatbotById(chatbotId);
            if (!chatbot || chatbot.userId !== req.user.sub) {
                throw new common_1.HttpException('Chatbot not found or access denied', common_1.HttpStatus.NOT_FOUND);
            }
            const result = await this.chatbotService.updateChatbotSettings(chatbotId, body);
            return result;
        }
        catch (error) {
            throw new common_1.HttpException(`Failed to update settings: ${error instanceof Error ? error.message : 'Unknown error'}`, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async activateChatbot(req, chatbotId) {
        try {
            const chatbot = await this.chatbotService.getChatbotById(chatbotId);
            if (!chatbot || chatbot.userId !== req.user.sub) {
                throw new common_1.HttpException('Chatbot not found or access denied', common_1.HttpStatus.NOT_FOUND);
            }
            const result = await this.chatbotService.activateChatbot(chatbotId);
            return result;
        }
        catch (error) {
            throw new common_1.HttpException(`Failed to activate chatbot: ${error instanceof Error ? error.message : 'Unknown error'}`, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async deployChatbot(req, chatbotId, body) {
        try {
            const chatbot = await this.chatbotService.getChatbotById(chatbotId);
            if (!chatbot || chatbot.userId !== req.user.sub) {
                throw new common_1.HttpException('Chatbot not found or access denied', common_1.HttpStatus.NOT_FOUND);
            }
            const result = await this.chatbotService.deployChatbot(chatbotId, body.platform);
            return result;
        }
        catch (error) {
            throw new common_1.HttpException(`Failed to deploy chatbot: ${error instanceof Error ? error.message : 'Unknown error'}`, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async generateCampaignContent(req, body) {
        try {
            const { campaignId } = body;
            if (!campaignId) {
                throw new common_1.HttpException('Campaign ID is required', common_1.HttpStatus.BAD_REQUEST);
            }
            const campaign = await this.prisma.campaign.findUnique({
                where: { id: campaignId },
            });
            if (!campaign) {
                throw new common_1.HttpException('Campaign not found', common_1.HttpStatus.NOT_FOUND);
            }
            if (campaign.userId !== req.user.sub) {
                throw new common_1.HttpException('Campaign access denied', common_1.HttpStatus.FORBIDDEN);
            }
            const settings = campaign.settings || {};
            const campaignDescription = campaign.description || '';
            const businessProfile = settings.businessProfile || {};
            const businessContext = businessProfile.primaryProductOrService || businessProfile.companyName || '';
            const campaignName = campaign.name || '';
            if (!campaignDescription && !businessContext && !campaignName) {
                throw new common_1.HttpException('Campaign description is required for automatic content generation. Please add a description to the campaign and try again.', common_1.HttpStatus.BAD_REQUEST);
            }
            const openaiApiKey = this.configService?.get('OPENAI_API_KEY');
            if (!openaiApiKey || openaiApiKey === 'your-openai-api-key-here' || !openaiApiKey.trim() || !openaiApiKey.startsWith('sk-')) {
                this.logger.warn('OpenAI API key not configured. Image generation will use mock images.');
            }
            this.chatbotService.generateCampaignContent(req.user.sub, campaignId, campaign).catch((error) => {
                const logger = new common_1.Logger('ChatbotController');
                logger.error(`Background content generation failed for campaign ${campaignId}: ${error instanceof Error ? error.message : 'Unknown error'}`, error instanceof Error ? error.stack : '');
            });
            return {
                success: true,
                message: 'Campaign content generation started. Images, blog posts, SEO content, and social media posts will be generated.',
            };
        }
        catch (error) {
            throw new common_1.HttpException(`Failed to generate campaign content: ${error instanceof Error ? error.message : 'Unknown error'}`, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async getUserChatbots(req) {
        try {
            const chatbots = await this.chatbotService.getUserChatbots(req.user.sub);
            return {
                success: true,
                data: chatbots,
            };
        }
        catch (error) {
            throw new common_1.HttpException(`Failed to get chatbots: ${error instanceof Error ? error.message : 'Unknown error'}`, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async getChatbot(req, chatbotId) {
        try {
            const chatbot = await this.chatbotService.getChatbotById(chatbotId);
            if (!chatbot || chatbot.userId !== req.user.sub) {
                throw new common_1.HttpException('Chatbot not found or access denied', common_1.HttpStatus.NOT_FOUND);
            }
            return {
                success: true,
                data: chatbot,
            };
        }
        catch (error) {
            throw new common_1.HttpException(`Failed to get chatbot: ${error instanceof Error ? error.message : 'Unknown error'}`, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async addFAQData(req, chatbotId, body) {
        try {
            const chatbot = await this.chatbotService.getChatbotById(chatbotId);
            if (!chatbot || chatbot.userId !== req.user.sub) {
                throw new common_1.HttpException('Chatbot not found or access denied', common_1.HttpStatus.NOT_FOUND);
            }
            const result = await this.chatbotService.addFAQData(chatbotId, body.faqData);
            return result;
        }
        catch (error) {
            throw new common_1.HttpException(`Failed to add FAQ data: ${error instanceof Error ? error.message : 'Unknown error'}`, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async updateBookingConfig(req, chatbotId, body) {
        try {
            const chatbot = await this.chatbotService.getChatbotById(chatbotId);
            if (!chatbot || chatbot.userId !== req.user.sub) {
                throw new common_1.HttpException('Chatbot not found or access denied', common_1.HttpStatus.NOT_FOUND);
            }
            const result = await this.chatbotService.updateBookingConfig(chatbotId, body);
            return result;
        }
        catch (error) {
            throw new common_1.HttpException(`Failed to update booking config: ${error instanceof Error ? error.message : 'Unknown error'}`, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async updateUpsellingConfig(req, chatbotId, body) {
        try {
            const chatbot = await this.chatbotService.getChatbotById(chatbotId);
            if (!chatbot || chatbot.userId !== req.user.sub) {
                throw new common_1.HttpException('Chatbot not found or access denied', common_1.HttpStatus.NOT_FOUND);
            }
            const result = await this.chatbotService.updateUpsellingConfig(chatbotId, body);
            return result;
        }
        catch (error) {
            throw new common_1.HttpException(`Failed to update upselling config: ${error instanceof Error ? error.message : 'Unknown error'}`, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async updateMultilingualConfig(req, chatbotId, body) {
        try {
            const chatbot = await this.chatbotService.getChatbotById(chatbotId);
            if (!chatbot || chatbot.userId !== req.user.sub) {
                throw new common_1.HttpException('Chatbot not found or access denied', common_1.HttpStatus.NOT_FOUND);
            }
            const result = await this.chatbotService.updateMultilingualConfig(chatbotId, body);
            return result;
        }
        catch (error) {
            throw new common_1.HttpException(`Failed to update multilingual config: ${error instanceof Error ? error.message : 'Unknown error'}`, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async getUserCostSummary(req, period) {
        try {
            const result = await this.costMonitoringService.getUserCostSummary(req.user.sub, period || 'month');
            return {
                success: true,
                data: result,
            };
        }
        catch (error) {
            throw new common_1.HttpException(`Failed to get cost summary: ${error instanceof Error ? error.message : 'Unknown error'}`, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async getAllUsersCostSummary(req, period) {
        try {
            if (req.user.role !== 'admin') {
                throw new common_1.HttpException('Access denied', common_1.HttpStatus.FORBIDDEN);
            }
            const result = await this.costMonitoringService.getAllUsersCostSummary(period || 'month');
            return {
                success: true,
                data: result,
            };
        }
        catch (error) {
            throw new common_1.HttpException(`Failed to get all users cost summary: ${error instanceof Error ? error.message : 'Unknown error'}`, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async getTopUsersByCost(req, limit, period) {
        try {
            if (req.user.role !== 'admin') {
                throw new common_1.HttpException('Access denied', common_1.HttpStatus.FORBIDDEN);
            }
            const result = await this.costMonitoringService.getTopUsersByCost(limit ? parseInt(limit) : 10, period || 'month');
            return {
                success: true,
                data: result,
            };
        }
        catch (error) {
            throw new common_1.HttpException(`Failed to get top users: ${error instanceof Error ? error.message : 'Unknown error'}`, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async getCostAlerts(req) {
        try {
            if (req.user.role !== 'admin') {
                throw new common_1.HttpException('Access denied', common_1.HttpStatus.FORBIDDEN);
            }
            const result = await this.costMonitoringService.checkUsersApproachingLimits();
            return {
                success: true,
                data: result,
            };
        }
        catch (error) {
            throw new common_1.HttpException(`Failed to get cost alerts: ${error instanceof Error ? error.message : 'Unknown error'}`, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async deleteChatbot(req, chatbotId) {
        try {
            const chatbot = await this.chatbotService.getChatbotById(chatbotId);
            if (!chatbot || chatbot.userId !== req.user.sub) {
                throw new common_1.HttpException('Chatbot not found or access denied', common_1.HttpStatus.NOT_FOUND);
            }
            const result = await this.chatbotService.deleteChatbot(chatbotId);
            return {
                success: true,
                message: 'Chatbot deleted successfully',
                data: result,
            };
        }
        catch (error) {
            throw new common_1.HttpException(`Failed to delete chatbot: ${error instanceof Error ? error.message : 'Unknown error'}`, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async getImprovementSuggestions(req, chatbotId, days) {
        try {
            const chatbot = await this.chatbotService.getChatbotById(chatbotId);
            if (!chatbot || chatbot.userId !== req.user.sub) {
                throw new common_1.HttpException('Chatbot not found or access denied', common_1.HttpStatus.NOT_FOUND);
            }
            const suggestions = await this.chatbotService.getImprovementSuggestions(chatbotId, days ? parseInt(days) : 7);
            return {
                success: true,
                data: suggestions,
            };
        }
        catch (error) {
            throw new common_1.HttpException(`Failed to get improvement suggestions: ${error instanceof Error ? error.message : 'Unknown error'}`, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async processPublicMessage(apiKey, body) {
        try {
            if (!apiKey) {
                throw new common_1.HttpException('API key required. Please provide x-api-key header.', common_1.HttpStatus.UNAUTHORIZED);
            }
            const context = {
                sessionId: body.sessionId,
                previousMessages: body.previousMessages || [],
                intent: body.intent,
                entities: body.entities,
            };
            const response = await this.chatbotService.processPublicMessage(apiKey, body.message, context);
            return {
                success: true,
                data: response,
                message: 'Chatbot is available 24/7 to assist you',
            };
        }
        catch (error) {
            throw new common_1.HttpException(`Failed to process message: ${error instanceof Error ? error.message : 'Unknown error'}`, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
};
exports.ChatbotController = ChatbotController;
__decorate([
    (0, common_1.Post)('create'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, create_chatbot_dto_1.CreateChatbotDto]),
    __metadata("design:returntype", Promise)
], ChatbotController.prototype, "createChatbot", null);
__decorate([
    (0, common_1.Post)(':id/message'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, process_message_dto_1.ProcessMessageDto]),
    __metadata("design:returntype", Promise)
], ChatbotController.prototype, "processMessage", null);
__decorate([
    (0, common_1.Post)(':id/train'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, train_chatbot_dto_1.TrainChatbotDto]),
    __metadata("design:returntype", Promise)
], ChatbotController.prototype, "trainChatbot", null);
__decorate([
    (0, common_1.Get)(':id/conversations'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Query)('sessionId')),
    __param(3, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, String]),
    __metadata("design:returntype", Promise)
], ChatbotController.prototype, "getConversationHistory", null);
__decorate([
    (0, common_1.Get)(':id/analytics'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Query)('startDate')),
    __param(3, (0, common_1.Query)('endDate')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, String]),
    __metadata("design:returntype", Promise)
], ChatbotController.prototype, "getChatbotAnalytics", null);
__decorate([
    (0, common_1.Post)(':id/settings'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", Promise)
], ChatbotController.prototype, "updateChatbotSettings", null);
__decorate([
    (0, common_1.Post)(':id/activate'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], ChatbotController.prototype, "activateChatbot", null);
__decorate([
    (0, common_1.Post)(':id/deploy'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", Promise)
], ChatbotController.prototype, "deployChatbot", null);
__decorate([
    (0, common_1.Post)('generate-campaign-content'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], ChatbotController.prototype, "generateCampaignContent", null);
__decorate([
    (0, common_1.Get)(),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ChatbotController.prototype, "getUserChatbots", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], ChatbotController.prototype, "getChatbot", null);
__decorate([
    (0, common_1.Post)(':id/faq'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", Promise)
], ChatbotController.prototype, "addFAQData", null);
__decorate([
    (0, common_1.Post)(':id/booking-config'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", Promise)
], ChatbotController.prototype, "updateBookingConfig", null);
__decorate([
    (0, common_1.Post)(':id/upselling-config'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", Promise)
], ChatbotController.prototype, "updateUpsellingConfig", null);
__decorate([
    (0, common_1.Post)(':id/multilingual-config'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", Promise)
], ChatbotController.prototype, "updateMultilingualConfig", null);
__decorate([
    (0, common_1.Get)('cost-summary'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Query)('period')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], ChatbotController.prototype, "getUserCostSummary", null);
__decorate([
    (0, common_1.Get)('admin/cost-summary'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Query)('period')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], ChatbotController.prototype, "getAllUsersCostSummary", null);
__decorate([
    (0, common_1.Get)('admin/top-users'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Query)('limit')),
    __param(2, (0, common_1.Query)('period')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", Promise)
], ChatbotController.prototype, "getTopUsersByCost", null);
__decorate([
    (0, common_1.Get)('admin/cost-alerts'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ChatbotController.prototype, "getCostAlerts", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], ChatbotController.prototype, "deleteChatbot", null);
__decorate([
    (0, common_1.Get)(':id/improvements'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Query)('days')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", Promise)
], ChatbotController.prototype, "getImprovementSuggestions", null);
__decorate([
    (0, common_1.Post)('public/message'),
    __param(0, (0, common_1.Headers)('x-api-key')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, process_message_dto_1.ProcessMessageDto]),
    __metadata("design:returntype", Promise)
], ChatbotController.prototype, "processPublicMessage", null);
exports.ChatbotController = ChatbotController = __decorate([
    (0, common_1.Controller)('chatbot'),
    __metadata("design:paramtypes", [chatbot_service_1.ChatbotService,
        cost_monitoring_service_1.CostMonitoringService,
        prisma_service_1.PrismaService,
        config_1.ConfigService])
], ChatbotController);
//# sourceMappingURL=chatbot.controller.js.map