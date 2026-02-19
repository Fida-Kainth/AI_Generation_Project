"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AiModule = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const config_1 = require("@nestjs/config");
const prisma_module_1 = require("../prisma/prisma.module");
const auth_module_1 = require("../auth/auth.module");
const ai_controller_1 = require("./ai.controller");
const ai_service_1 = require("./ai.service");
const content_service_1 = require("./content/content.service");
const content_templates_service_1 = require("./content/content-templates.service");
const seo_service_1 = require("./seo/seo.service");
const social_service_1 = require("./social/social.service");
const chatbot_service_1 = require("./chatbot/chatbot.service");
const analytics_service_1 = require("./analytics/analytics.service");
const openai_service_1 = require("../integrations/openai/openai.service");
const chatbot_module_1 = require("./chatbot/chatbot.module");
const image_generation_module_1 = require("./images/image-generation.module");
const seo_ads_optimization_module_1 = require("./seo/seo-ads-optimization.module");
const predictive_analytics_module_1 = require("./analytics/predictive-analytics.module");
const ab_testing_module_1 = require("./ab-testing/ab-testing.module");
const budget_optimization_module_1 = require("./budget-optimization/budget-optimization.module");
const social_automation_module_1 = require("./social-media/social-automation.module");
const hashtag_search_module_1 = require("./hashtag-search/hashtag-search.module");
let AiModule = class AiModule {
};
exports.AiModule = AiModule;
exports.AiModule = AiModule = __decorate([
    (0, common_1.Module)({
        imports: [
            prisma_module_1.PrismaModule,
            auth_module_1.AuthModule,
            chatbot_module_1.ChatbotModule,
            image_generation_module_1.ImageGenerationModule,
            seo_ads_optimization_module_1.SEOAdsOptimizationModule,
            predictive_analytics_module_1.PredictiveAnalyticsModule,
            ab_testing_module_1.ABTestingModule,
            budget_optimization_module_1.BudgetOptimizationModule,
            social_automation_module_1.SocialAutomationModule,
            hashtag_search_module_1.HashtagSearchModule,
            jwt_1.JwtModule.registerAsync({
                imports: [config_1.ConfigModule],
                useFactory: async (configService) => ({
                    secret: configService.get('JWT_SECRET') || 'your-super-secret-jwt-key-here-make-this-very-long-and-secure',
                    signOptions: {
                        expiresIn: (configService.get('JWT_EXPIRES_IN') || '7d')
                    },
                }),
                inject: [config_1.ConfigService],
            }),
        ],
        controllers: [ai_controller_1.AIController],
        providers: [
            ai_service_1.AIService,
            content_service_1.ContentService,
            content_templates_service_1.ContentTemplatesService,
            seo_service_1.SEOService,
            social_service_1.SocialService,
            chatbot_service_1.ChatbotService,
            analytics_service_1.AnalyticsService,
            openai_service_1.OpenAIService,
        ],
        exports: [
            ai_service_1.AIService,
            chatbot_service_1.ChatbotService,
            seo_service_1.SEOService,
            social_service_1.SocialService,
            analytics_service_1.AnalyticsService,
            content_service_1.ContentService,
        ],
    })
], AiModule);
//# sourceMappingURL=ai.module.js.map