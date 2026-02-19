"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChatbotModule = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const config_1 = require("@nestjs/config");
const prisma_module_1 = require("../../prisma/prisma.module");
const auth_module_1 = require("../../auth/auth.module");
const chatbot_controller_1 = require("./chatbot.controller");
const chatbot_service_1 = require("./chatbot.service");
const cost_monitoring_service_1 = require("./cost-monitoring.service");
const improvement_suggestion_service_1 = require("./improvement-suggestion.service");
const openai_service_1 = require("../../integrations/openai/openai.service");
const chatbot_config_1 = __importDefault(require("../../config/chatbot.config"));
const content_service_1 = require("../content/content.service");
const seo_service_1 = require("../seo/seo.service");
const image_generation_service_1 = require("../images/image-generation.service");
const image_generation_module_1 = require("../images/image-generation.module");
const facebook_service_1 = require("../../integrations/social/facebook.service");
const instagram_service_1 = require("../../integrations/social/instagram.service");
let ChatbotModule = class ChatbotModule {
};
exports.ChatbotModule = ChatbotModule;
exports.ChatbotModule = ChatbotModule = __decorate([
    (0, common_1.Module)({
        imports: [
            prisma_module_1.PrismaModule,
            auth_module_1.AuthModule,
            image_generation_module_1.ImageGenerationModule,
            config_1.ConfigModule.forFeature(chatbot_config_1.default),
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
        controllers: [chatbot_controller_1.ChatbotController],
        providers: [chatbot_service_1.ChatbotService, cost_monitoring_service_1.CostMonitoringService, improvement_suggestion_service_1.ImprovementSuggestionService, openai_service_1.OpenAIService, content_service_1.ContentService, seo_service_1.SEOService, image_generation_service_1.ImageGenerationService, facebook_service_1.FacebookService, instagram_service_1.InstagramService],
        exports: [chatbot_service_1.ChatbotService, cost_monitoring_service_1.CostMonitoringService, improvement_suggestion_service_1.ImprovementSuggestionService],
    })
], ChatbotModule);
//# sourceMappingURL=chatbot.module.js.map