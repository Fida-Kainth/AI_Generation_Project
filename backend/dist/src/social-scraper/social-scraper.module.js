"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SocialScraperModule = void 0;
const common_1 = require("@nestjs/common");
const social_scraper_controller_1 = require("./social-scraper.controller");
const social_scraper_service_1 = require("./social-scraper.service");
const python_scraper_service_1 = require("./python-scraper.service");
const prisma_module_1 = require("../prisma/prisma.module");
let SocialScraperModule = class SocialScraperModule {
};
exports.SocialScraperModule = SocialScraperModule;
exports.SocialScraperModule = SocialScraperModule = __decorate([
    (0, common_1.Module)({
        imports: [prisma_module_1.PrismaModule],
        controllers: [social_scraper_controller_1.SocialScraperController],
        providers: [social_scraper_service_1.SocialScraperService, python_scraper_service_1.PythonScraperService],
        exports: [social_scraper_service_1.SocialScraperService],
    })
], SocialScraperModule);
//# sourceMappingURL=social-scraper.module.js.map