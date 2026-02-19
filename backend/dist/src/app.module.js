"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const prisma_module_1 = require("./prisma/prisma.module");
const queue_module_1 = require("./queue/queue.module");
const app_controller_1 = require("./app.controller");
const app_service_1 = require("./app.service");
const auth_module_1 = require("./auth/auth.module");
const users_module_1 = require("./users/users.module");
const campaigns_module_1 = require("./campaigns/campaigns.module");
const reports_module_1 = require("./reports/reports.module");
const billing_module_1 = require("./billing/billing.module");
const clients_module_1 = require("./clients/clients.module");
const ai_module_1 = require("./ai/ai.module");
const workflows_module_1 = require("./workflows/workflows.module");
const notifications_module_1 = require("./notifications/notifications.module");
const stats_module_1 = require("./stats/stats.module");
const admin_module_1 = require("./admin/admin.module");
const keyword_scanner_module_1 = require("./keyword-scanner/keyword-scanner.module");
const social_scraper_module_1 = require("./social-scraper/social-scraper.module");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({ isGlobal: true }),
            prisma_module_1.PrismaModule,
            queue_module_1.QueueModule,
            auth_module_1.AuthModule,
            users_module_1.UsersModule,
            campaigns_module_1.CampaignsModule,
            reports_module_1.ReportsModule,
            billing_module_1.BillingModule,
            clients_module_1.ClientsModule,
            ai_module_1.AiModule,
            workflows_module_1.WorkflowsModule,
            notifications_module_1.NotificationsModule,
            stats_module_1.StatsModule,
            admin_module_1.AdminModule,
            keyword_scanner_module_1.KeywordScannerModule,
            social_scraper_module_1.SocialScraperModule,
        ],
        controllers: [app_controller_1.AppController],
        providers: [app_service_1.AppService],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map