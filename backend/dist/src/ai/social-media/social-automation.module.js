"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SocialAutomationModule = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const config_1 = require("@nestjs/config");
const schedule_1 = require("@nestjs/schedule");
const social_automation_controller_1 = require("./social-automation.controller");
const social_automation_service_1 = require("./social-automation.service");
const trend_analysis_service_1 = require("./trend-analysis.service");
const content_recommendation_service_1 = require("./content-recommendation.service");
const comment_monitoring_service_1 = require("./comment-monitoring.service");
const keyword_monitoring_controller_1 = require("./keyword-monitoring.controller");
const keyword_monitoring_service_1 = require("./keyword-monitoring.service");
const automated_engagement_service_1 = require("./automated-engagement.service");
const prisma_module_1 = require("../../prisma/prisma.module");
const linkedin_service_1 = require("../../integrations/social/linkedin.service");
const instagram_service_1 = require("../../integrations/social/instagram.service");
const twitter_service_1 = require("../../integrations/social/twitter.service");
const facebook_service_1 = require("../../integrations/social/facebook.service");
let SocialAutomationModule = class SocialAutomationModule {
};
exports.SocialAutomationModule = SocialAutomationModule;
exports.SocialAutomationModule = SocialAutomationModule = __decorate([
    (0, common_1.Module)({
        imports: [
            prisma_module_1.PrismaModule,
            schedule_1.ScheduleModule.forRoot(),
            jwt_1.JwtModule.registerAsync({
                imports: [config_1.ConfigModule],
                useFactory: async (configService) => ({
                    secret: configService.get('JWT_SECRET') || 'your-super-secret-jwt-key-here-make-this-very-long-and-secure',
                    signOptions: { expiresIn: (configService.get('JWT_EXPIRES_IN') || '7d') },
                }),
                inject: [config_1.ConfigService],
            }),
        ],
        controllers: [social_automation_controller_1.SocialAutomationController, keyword_monitoring_controller_1.KeywordMonitoringController],
        providers: [
            social_automation_service_1.SocialAutomationService,
            trend_analysis_service_1.TrendAnalysisService,
            content_recommendation_service_1.ContentRecommendationService,
            comment_monitoring_service_1.CommentMonitoringService,
            keyword_monitoring_service_1.KeywordMonitoringService,
            automated_engagement_service_1.AutomatedEngagementService,
            linkedin_service_1.LinkedInService,
            instagram_service_1.InstagramService,
            twitter_service_1.TwitterService,
            facebook_service_1.FacebookService,
        ],
        exports: [
            social_automation_service_1.SocialAutomationService,
            trend_analysis_service_1.TrendAnalysisService,
            content_recommendation_service_1.ContentRecommendationService,
            comment_monitoring_service_1.CommentMonitoringService,
            keyword_monitoring_service_1.KeywordMonitoringService,
            automated_engagement_service_1.AutomatedEngagementService,
            linkedin_service_1.LinkedInService,
            instagram_service_1.InstagramService,
            twitter_service_1.TwitterService,
            facebook_service_1.FacebookService,
        ],
    })
], SocialAutomationModule);
//# sourceMappingURL=social-automation.module.js.map