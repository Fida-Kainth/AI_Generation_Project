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
exports.HashtagSearchController = void 0;
const common_1 = require("@nestjs/common");
const auth_guard_1 = require("../../auth/auth.guard");
const hashtag_search_service_1 = require("./hashtag-search.service");
let HashtagSearchController = class HashtagSearchController {
    constructor(hashtagSearchService) {
        this.hashtagSearchService = hashtagSearchService;
    }
    async searchHashtags(req, body) {
        const { keyword, maxResultsPerPlatform, platforms } = body;
        if (!keyword || keyword.trim().length === 0) {
            throw new Error('Keyword is required');
        }
        return this.hashtagSearchService.searchHashtags(req.user.sub, keyword.trim(), {
            maxResultsPerPlatform,
            platforms,
        });
    }
    async getSearchHistory(req, limit, offset) {
        return this.hashtagSearchService.getSearchHistory(req.user.sub, {
            limit: limit ? parseInt(limit, 10) : undefined,
            offset: offset ? parseInt(offset, 10) : undefined,
        });
    }
    async getSearchResults(req, searchId) {
        return this.hashtagSearchService.getSearchResults(searchId, req.user.sub);
    }
};
exports.HashtagSearchController = HashtagSearchController;
__decorate([
    (0, common_1.Post)(),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], HashtagSearchController.prototype, "searchHashtags", null);
__decorate([
    (0, common_1.Get)('history'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Query)('limit')),
    __param(2, (0, common_1.Query)('offset')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", Promise)
], HashtagSearchController.prototype, "getSearchHistory", null);
__decorate([
    (0, common_1.Get)(':searchId'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('searchId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], HashtagSearchController.prototype, "getSearchResults", null);
exports.HashtagSearchController = HashtagSearchController = __decorate([
    (0, common_1.Controller)('ai/hashtag-search'),
    (0, common_1.UseGuards)(auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [hashtag_search_service_1.HashtagSearchService])
], HashtagSearchController);
//# sourceMappingURL=hashtag-search.controller.js.map