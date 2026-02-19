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
exports.CampaignsController = void 0;
const common_1 = require("@nestjs/common");
const org_guard_1 = require("../common/guards/org.guard");
const campaigns_service_1 = require("./campaigns.service");
const create_campaign_dto_1 = require("./dto/create-campaign.dto");
const update_campaign_dto_1 = require("./dto/update-campaign.dto");
let CampaignsController = class CampaignsController {
    constructor(service) {
        this.service = service;
    }
    list(req) {
        const authenticatedUserId = req.user?.sub;
        if (!authenticatedUserId) {
            throw new common_1.UnauthorizedException('User ID is required');
        }
        return this.service.list(authenticatedUserId, req.isAdmin);
    }
    async getInstagramPosts(req) {
        const authenticatedUserId = req.user?.sub;
        if (!authenticatedUserId) {
            throw new common_1.UnauthorizedException('User ID is required');
        }
        const refresh = req.query?.refresh === 'true' || req.query?.refresh === true;
        return this.service.getInstagramPostsForDashboard(authenticatedUserId, refresh);
    }
    async getFacebookPosts(req) {
        const authenticatedUserId = req.user?.sub;
        if (!authenticatedUserId) {
            throw new common_1.UnauthorizedException('User ID is required');
        }
        const refresh = req.query?.refresh === 'true' || req.query?.refresh === true;
        return this.service.getFacebookPostsForDashboard(authenticatedUserId, refresh);
    }
    async findOne(id, req) {
        const authenticatedUserId = req.user?.sub;
        if (!authenticatedUserId) {
            throw new common_1.UnauthorizedException('User ID is required');
        }
        return this.service.findOne(id, authenticatedUserId, req.isAdmin);
    }
    create(dto, req) {
        const authenticatedUserId = req.user?.sub;
        if (!authenticatedUserId) {
            throw new common_1.UnauthorizedException('User ID is required');
        }
        const { userId, ...safeDto } = dto;
        return this.service.create(safeDto, authenticatedUserId);
    }
    async update(id, dto, req) {
        const authenticatedUserId = req.user?.sub;
        if (!authenticatedUserId) {
            throw new common_1.UnauthorizedException('User ID is required');
        }
        return this.service.update(authenticatedUserId, id, dto, req.isAdmin);
    }
    async delete(id, req) {
        const authenticatedUserId = req.user?.sub;
        if (!authenticatedUserId) {
            throw new common_1.UnauthorizedException('User ID is required');
        }
        return this.service.delete(id, authenticatedUserId, req.isAdmin);
    }
};
exports.CampaignsController = CampaignsController;
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], CampaignsController.prototype, "list", null);
__decorate([
    (0, common_1.Get)("instagram-posts"),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], CampaignsController.prototype, "getInstagramPosts", null);
__decorate([
    (0, common_1.Get)("facebook-posts"),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], CampaignsController.prototype, "getFacebookPosts", null);
__decorate([
    (0, common_1.Get)(":id"),
    __param(0, (0, common_1.Param)("id")),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], CampaignsController.prototype, "findOne", null);
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_campaign_dto_1.CreateCampaignDto, Object]),
    __metadata("design:returntype", void 0)
], CampaignsController.prototype, "create", null);
__decorate([
    (0, common_1.Put)(":id"),
    __param(0, (0, common_1.Param)("id")),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_campaign_dto_1.UpdateCampaignDto, Object]),
    __metadata("design:returntype", Promise)
], CampaignsController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(":id"),
    __param(0, (0, common_1.Param)("id")),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], CampaignsController.prototype, "delete", null);
exports.CampaignsController = CampaignsController = __decorate([
    (0, common_1.UseGuards)(org_guard_1.OrgGuard),
    (0, common_1.Controller)("campaigns"),
    __metadata("design:paramtypes", [campaigns_service_1.CampaignsService])
], CampaignsController);
//# sourceMappingURL=campaigns.controller.js.map