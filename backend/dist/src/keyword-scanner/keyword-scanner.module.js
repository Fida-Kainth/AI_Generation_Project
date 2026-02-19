"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.KeywordScannerModule = void 0;
const common_1 = require("@nestjs/common");
const keyword_scanner_controller_1 = require("./keyword-scanner.controller");
const keyword_scanner_service_1 = require("./keyword-scanner.service");
const prisma_module_1 = require("../prisma/prisma.module");
const openai_service_1 = require("../integrations/openai/openai.service");
const facebook_service_1 = require("../integrations/social/facebook.service");
const instagram_service_1 = require("../integrations/social/instagram.service");
const config_1 = require("@nestjs/config");
let KeywordScannerModule = class KeywordScannerModule {
};
exports.KeywordScannerModule = KeywordScannerModule;
exports.KeywordScannerModule = KeywordScannerModule = __decorate([
    (0, common_1.Module)({
        imports: [prisma_module_1.PrismaModule, config_1.ConfigModule],
        controllers: [keyword_scanner_controller_1.KeywordScannerController],
        providers: [
            keyword_scanner_service_1.KeywordScannerService,
            openai_service_1.OpenAIService,
            facebook_service_1.FacebookService,
            instagram_service_1.InstagramService,
        ],
        exports: [keyword_scanner_service_1.KeywordScannerService],
    })
], KeywordScannerModule);
//# sourceMappingURL=keyword-scanner.module.js.map