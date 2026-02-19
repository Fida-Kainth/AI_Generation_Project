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
exports.KeywordScannerController = void 0;
const common_1 = require("@nestjs/common");
const auth_guard_1 = require("../auth/auth.guard");
const keyword_scanner_service_1 = require("./keyword-scanner.service");
let KeywordScannerController = class KeywordScannerController {
    constructor(keywordScannerService) {
        this.keywordScannerService = keywordScannerService;
    }
    async scanKeyword(body, req) {
        const { keyword, platforms } = body;
        const userId = req.user.sub || req.user.userId || '';
        if (!userId) {
            return {
                success: false,
                error: 'User not authenticated',
                results: [],
                totalResults: 0,
            };
        }
        const results = await this.keywordScannerService.scanKeyword(keyword, platforms, userId);
        return {
            success: true,
            keyword,
            platforms,
            results,
            totalResults: results.length,
        };
    }
    async chat(body, req) {
        const { message, context } = body;
        const userId = req.user.sub || req.user.userId || '';
        if (!userId) {
            return {
                success: false,
                response: 'User not authenticated',
            };
        }
        const response = await this.keywordScannerService.chatWithAI(message, context, userId);
        return {
            success: true,
            response,
        };
    }
};
exports.KeywordScannerController = KeywordScannerController;
__decorate([
    (0, common_1.Post)('scan'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], KeywordScannerController.prototype, "scanKeyword", null);
__decorate([
    (0, common_1.Post)('chat'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], KeywordScannerController.prototype, "chat", null);
exports.KeywordScannerController = KeywordScannerController = __decorate([
    (0, common_1.Controller)('keyword-scanner'),
    (0, common_1.UseGuards)(auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [keyword_scanner_service_1.KeywordScannerService])
], KeywordScannerController);
//# sourceMappingURL=keyword-scanner.controller.js.map