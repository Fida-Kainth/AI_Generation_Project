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
exports.SocialScraperController = void 0;
const common_1 = require("@nestjs/common");
const social_scraper_service_1 = require("./social-scraper.service");
const create_scraper_job_dto_1 = require("./dto/create-scraper-job.dto");
const auth_guard_1 = require("../auth/auth.guard");
let SocialScraperController = class SocialScraperController {
    constructor(scraperService) {
        this.scraperService = scraperService;
    }
    async createJob(req, dto) {
        return this.scraperService.createJob(req.user.id, dto);
    }
    async getJobs(req, limit) {
        const limitNum = limit ? parseInt(limit, 10) : 50;
        return this.scraperService.getUserJobs(req.user.id, limitNum);
    }
    async getJob(req, id) {
        return this.scraperService.getJob(id, req.user.id);
    }
    async cancelJob(req, id) {
        return this.scraperService.cancelJob(id, req.user.id);
    }
    async deleteJob(req, id) {
        return this.scraperService.deleteJob(id, req.user.id);
    }
    async getStats(req) {
        return this.scraperService.getJobStats(req.user.id);
    }
    async setupChromeProfile(req) {
        return this.scraperService.setupChromeProfile(req.user.id);
    }
};
exports.SocialScraperController = SocialScraperController;
__decorate([
    (0, common_1.Post)('jobs'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, create_scraper_job_dto_1.CreateScraperJobDto]),
    __metadata("design:returntype", Promise)
], SocialScraperController.prototype, "createJob", null);
__decorate([
    (0, common_1.Get)('jobs'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], SocialScraperController.prototype, "getJobs", null);
__decorate([
    (0, common_1.Get)('jobs/:id'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], SocialScraperController.prototype, "getJob", null);
__decorate([
    (0, common_1.Post)('jobs/:id/cancel'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], SocialScraperController.prototype, "cancelJob", null);
__decorate([
    (0, common_1.Delete)('jobs/:id'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], SocialScraperController.prototype, "deleteJob", null);
__decorate([
    (0, common_1.Get)('stats'),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], SocialScraperController.prototype, "getStats", null);
__decorate([
    (0, common_1.Post)('setup-profile'),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], SocialScraperController.prototype, "setupChromeProfile", null);
exports.SocialScraperController = SocialScraperController = __decorate([
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    (0, common_1.Controller)('social-scraper'),
    __metadata("design:paramtypes", [social_scraper_service_1.SocialScraperService])
], SocialScraperController);
//# sourceMappingURL=social-scraper.controller.js.map