"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.HashtagSearchModule = void 0;
const common_1 = require("@nestjs/common");
const hashtag_search_controller_1 = require("./hashtag-search.controller");
const hashtag_search_service_1 = require("./hashtag-search.service");
const prisma_module_1 = require("../../prisma/prisma.module");
const twitter_service_1 = require("../../integrations/social/twitter.service");
const instagram_service_1 = require("../../integrations/social/instagram.service");
const facebook_service_1 = require("../../integrations/social/facebook.service");
const linkedin_service_1 = require("../../integrations/social/linkedin.service");
const tiktok_service_1 = require("../../integrations/social/tiktok.service");
let HashtagSearchModule = class HashtagSearchModule {
};
exports.HashtagSearchModule = HashtagSearchModule;
exports.HashtagSearchModule = HashtagSearchModule = __decorate([
    (0, common_1.Module)({
        imports: [prisma_module_1.PrismaModule],
        controllers: [hashtag_search_controller_1.HashtagSearchController],
        providers: [
            hashtag_search_service_1.HashtagSearchService,
            twitter_service_1.TwitterService,
            instagram_service_1.InstagramService,
            facebook_service_1.FacebookService,
            linkedin_service_1.LinkedInService,
            tiktok_service_1.TikTokService,
        ],
        exports: [hashtag_search_service_1.HashtagSearchService],
    })
], HashtagSearchModule);
//# sourceMappingURL=hashtag-search.module.js.map