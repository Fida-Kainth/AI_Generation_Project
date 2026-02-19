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
exports.AIController = void 0;
const common_1 = require("@nestjs/common");
const ai_service_1 = require("./ai.service");
const auth_guard_1 = require("../auth/auth.guard");
const generate_content_dto_1 = require("./dto/generate-content.dto");
const generate_seo_dto_1 = require("./dto/generate-seo.dto");
const generate_social_dto_1 = require("./dto/generate-social.dto");
const create_chatbot_dto_1 = require("./dto/create-chatbot.dto");
let AIController = class AIController {
    constructor(aiService) {
        this.aiService = aiService;
    }
    async generateContent(req, body) {
        return this.aiService.generateContent(req.user.sub, body.type, body.prompt, body);
    }
    async generateSEOContent(req, body) {
        return this.aiService.generateSEOContent(req.user.sub, body.keywords, body.contentType, body);
    }
    async generateSocialContent(req, body) {
        return this.aiService.generateSocialContent(req.user.sub, body.platform, body.campaignId, body);
    }
    async createChatbot(req, body) {
        return this.aiService.createChatbot(req.user.sub, body.clientId, {
            name: body.name,
            description: body.description,
            platform: body.platform,
            webhookUrl: body.webhookUrl,
            personality: body.personality,
            language: body.language,
            capabilities: body.capabilities,
            trainingData: body.trainingData,
            ...body.config,
        }, body.campaignId);
    }
    async getAnalytics(req, campaignId, startDate, endDate) {
        const dateRange = startDate && endDate ? {
            start: new Date(startDate),
            end: new Date(endDate),
        } : undefined;
        return this.aiService.getAnalytics(req.user.sub, campaignId, dateRange);
    }
    async getUsageStats(req, startDate, endDate) {
        const period = startDate && endDate ? {
            start: new Date(startDate),
            end: new Date(endDate),
        } : undefined;
        return this.aiService.getUsageStats(req.user.sub, period);
    }
    async generateBlogPost(req, body) {
        return this.aiService.generateBlogPost(req.user.sub, body.topic, body.options);
    }
    async generateAdCopy(req, body) {
        return this.aiService.generateAdCopy(req.user.sub, body.product, body.targetAudience, body.options);
    }
    async generateEmailContent(req, body) {
        return this.aiService.generateEmailContent(req.user.sub, body.purpose, body.recipient, body.options);
    }
    async generateProductDescription(req, body) {
        return this.aiService.generateProductDescription(req.user.sub, body.productName, body.features, body.options);
    }
    async generateVideoScript(req, body) {
        return this.aiService.generateVideoScript(req.user.sub, body.topic, body.duration, body.options);
    }
    async generateCaptions(req, body) {
        return this.aiService.generateCaptions(req.user.sub, body.platform, body.content, body.options);
    }
    async generateHeadlines(req, body) {
        return this.aiService.generateHeadlines(req.user.sub, body.topic, body.count || 5, body.options);
    }
    async getUserContent(req, type, campaignId, limit, offset) {
        try {
            const limitNum = limit ? Math.min(Math.max(parseInt(limit, 10) || 10, 1), 1000) : 10;
            const offsetNum = offset ? Math.max(parseInt(offset, 10) || 0, 0) : 0;
            return await this.aiService.getUserContent(req.user.sub, type, limitNum, offsetNum, campaignId);
        }
        catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Unknown error';
            throw new common_1.HttpException(`Failed to get user content: ${errorMessage}`, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async getContentById(req, id) {
        return this.aiService.getContentById(req.user.sub, id);
    }
    async updateContent(req, id, body) {
        return this.aiService.updateContent(req.user.sub, id, body);
    }
    async deleteContent(req, id) {
        return this.aiService.deleteContent(req.user.sub, id);
    }
    async getTemplates(type, industry, search) {
        return this.aiService.getTemplates(type, industry, search);
    }
    async getTemplateById(id) {
        return this.aiService.getTemplateById(id);
    }
    async getIndustryPresets() {
        return this.aiService.getIndustryPresets();
    }
    async generateFromTemplate(req, id, body) {
        return this.aiService.generateFromTemplate(req.user.sub, id, body.variables, body.options);
    }
    async getRecommendedTemplates(type, industry, tags) {
        const tagArray = tags ? tags.split(',') : undefined;
        return this.aiService.getRecommendedTemplates(type, industry, tagArray);
    }
    async createContentVersion(req, id, body) {
        return this.aiService.createContentVersion(req.user.sub, id, body);
    }
    async getContentVersions(req, id) {
        return this.aiService.getContentVersions(req.user.sub, id);
    }
    async restoreContentVersion(req, id, version) {
        return this.aiService.restoreContentVersion(req.user.sub, id, parseInt(version));
    }
    async compareContentVersions(req, id, version1, version2) {
        return this.aiService.compareContentVersions(req.user.sub, id, parseInt(version1), parseInt(version2));
    }
    async generateBatchContent(req, body) {
        return this.aiService.generateBatchContent(req.user.sub, body.requests);
    }
    async generateContentVariations(req, body) {
        return this.aiService.generateContentVariations(req.user.sub, body.baseContent, body.variations);
    }
    async submitForApproval(req, id) {
        return this.aiService.submitForApproval(req.user.sub, id);
    }
    async approveContent(req, id, body) {
        return this.aiService.approveContent(req.user.sub, id, body.notes);
    }
    async rejectContent(req, id, body) {
        return this.aiService.rejectContent(req.user.sub, id, body.reason, body.notes);
    }
    async requestRevision(req, id, body) {
        return this.aiService.requestRevision(req.user.sub, id, body.reason, body.notes);
    }
    async getPendingApproval(req, userId) {
        const isAdmin = req.user.role === 'ADMIN';
        const authenticatedUserId = req.user.sub;
        const targetUserId = isAdmin && userId ? userId : authenticatedUserId;
        return this.aiService.getPendingApproval(targetUserId);
    }
    async getApprovalHistory(req, userId, status) {
        const isAdmin = req.user.role === 'ADMIN';
        const authenticatedUserId = req.user.sub;
        const targetUserId = isAdmin && userId ? userId : authenticatedUserId;
        return this.aiService.getApprovalHistory(targetUserId, status);
    }
};
exports.AIController = AIController;
__decorate([
    (0, common_1.Post)('content/generate'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, generate_content_dto_1.GenerateContentDto]),
    __metadata("design:returntype", Promise)
], AIController.prototype, "generateContent", null);
__decorate([
    (0, common_1.Post)('seo/generate'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, generate_seo_dto_1.GenerateSEODto]),
    __metadata("design:returntype", Promise)
], AIController.prototype, "generateSEOContent", null);
__decorate([
    (0, common_1.Post)('social/generate'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, generate_social_dto_1.GenerateSocialDto]),
    __metadata("design:returntype", Promise)
], AIController.prototype, "generateSocialContent", null);
__decorate([
    (0, common_1.Post)('chatbot/create'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, create_chatbot_dto_1.CreateChatbotDto]),
    __metadata("design:returntype", Promise)
], AIController.prototype, "createChatbot", null);
__decorate([
    (0, common_1.Get)('analytics'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Query)('campaignId')),
    __param(2, (0, common_1.Query)('startDate')),
    __param(3, (0, common_1.Query)('endDate')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, String]),
    __metadata("design:returntype", Promise)
], AIController.prototype, "getAnalytics", null);
__decorate([
    (0, common_1.Get)('usage'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Query)('startDate')),
    __param(2, (0, common_1.Query)('endDate')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", Promise)
], AIController.prototype, "getUsageStats", null);
__decorate([
    (0, common_1.Post)('content/blog'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], AIController.prototype, "generateBlogPost", null);
__decorate([
    (0, common_1.Post)('content/ad-copy'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], AIController.prototype, "generateAdCopy", null);
__decorate([
    (0, common_1.Post)('content/email'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], AIController.prototype, "generateEmailContent", null);
__decorate([
    (0, common_1.Post)('content/product-description'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], AIController.prototype, "generateProductDescription", null);
__decorate([
    (0, common_1.Post)('content/video-script'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], AIController.prototype, "generateVideoScript", null);
__decorate([
    (0, common_1.Post)('content/captions'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], AIController.prototype, "generateCaptions", null);
__decorate([
    (0, common_1.Post)('content/headlines'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], AIController.prototype, "generateHeadlines", null);
__decorate([
    (0, common_1.Get)('content'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Query)('type')),
    __param(2, (0, common_1.Query)('campaignId')),
    __param(3, (0, common_1.Query)('limit')),
    __param(4, (0, common_1.Query)('offset')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, String, String]),
    __metadata("design:returntype", Promise)
], AIController.prototype, "getUserContent", null);
__decorate([
    (0, common_1.Get)('content/:id'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], AIController.prototype, "getContentById", null);
__decorate([
    (0, common_1.Put)('content/:id'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", Promise)
], AIController.prototype, "updateContent", null);
__decorate([
    (0, common_1.Delete)('content/:id'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], AIController.prototype, "deleteContent", null);
__decorate([
    (0, common_1.Get)('templates'),
    __param(0, (0, common_1.Query)('type')),
    __param(1, (0, common_1.Query)('industry')),
    __param(2, (0, common_1.Query)('search')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", Promise)
], AIController.prototype, "getTemplates", null);
__decorate([
    (0, common_1.Get)('templates/:id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AIController.prototype, "getTemplateById", null);
__decorate([
    (0, common_1.Get)('templates/presets'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AIController.prototype, "getIndustryPresets", null);
__decorate([
    (0, common_1.Post)('templates/:id/generate'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", Promise)
], AIController.prototype, "generateFromTemplate", null);
__decorate([
    (0, common_1.Get)('templates/recommended'),
    __param(0, (0, common_1.Query)('type')),
    __param(1, (0, common_1.Query)('industry')),
    __param(2, (0, common_1.Query)('tags')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", Promise)
], AIController.prototype, "getRecommendedTemplates", null);
__decorate([
    (0, common_1.Post)('content/:id/versions'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", Promise)
], AIController.prototype, "createContentVersion", null);
__decorate([
    (0, common_1.Get)('content/:id/versions'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], AIController.prototype, "getContentVersions", null);
__decorate([
    (0, common_1.Post)('content/:id/versions/:version/restore'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Param)('version')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", Promise)
], AIController.prototype, "restoreContentVersion", null);
__decorate([
    (0, common_1.Get)('content/:id/versions/compare'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Query)('v1')),
    __param(3, (0, common_1.Query)('v2')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, String]),
    __metadata("design:returntype", Promise)
], AIController.prototype, "compareContentVersions", null);
__decorate([
    (0, common_1.Post)('content/batch'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], AIController.prototype, "generateBatchContent", null);
__decorate([
    (0, common_1.Post)('content/variations'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], AIController.prototype, "generateContentVariations", null);
__decorate([
    (0, common_1.Post)('content/:id/approval/submit'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], AIController.prototype, "submitForApproval", null);
__decorate([
    (0, common_1.Post)('content/:id/approval/approve'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", Promise)
], AIController.prototype, "approveContent", null);
__decorate([
    (0, common_1.Post)('content/:id/approval/reject'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", Promise)
], AIController.prototype, "rejectContent", null);
__decorate([
    (0, common_1.Post)('content/:id/approval/request-revision'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", Promise)
], AIController.prototype, "requestRevision", null);
__decorate([
    (0, common_1.Get)('content/approval/pending'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Query)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], AIController.prototype, "getPendingApproval", null);
__decorate([
    (0, common_1.Get)('content/approval/history'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Query)('userId')),
    __param(2, (0, common_1.Query)('status')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", Promise)
], AIController.prototype, "getApprovalHistory", null);
exports.AIController = AIController = __decorate([
    (0, common_1.Controller)('ai'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __metadata("design:paramtypes", [ai_service_1.AIService])
], AIController);
//# sourceMappingURL=ai.controller.js.map