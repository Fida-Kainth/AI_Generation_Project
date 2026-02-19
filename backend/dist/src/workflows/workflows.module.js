"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.WorkflowsModule = void 0;
const common_1 = require("@nestjs/common");
const prisma_module_1 = require("../prisma/prisma.module");
const queue_module_1 = require("../queue/queue.module");
const ai_module_1 = require("../ai/ai.module");
const image_generation_module_1 = require("../ai/images/image-generation.module");
const workflows_service_1 = require("./workflows.service");
const workflow_processor_1 = require("./workflow.processor");
const workflows_controller_1 = require("./workflows.controller");
const social_automation_module_1 = require("../ai/social-media/social-automation.module");
const notifications_module_1 = require("../notifications/notifications.module");
const auth_module_1 = require("../auth/auth.module");
let WorkflowsModule = class WorkflowsModule {
};
exports.WorkflowsModule = WorkflowsModule;
exports.WorkflowsModule = WorkflowsModule = __decorate([
    (0, common_1.Module)({
        imports: [
            prisma_module_1.PrismaModule,
            queue_module_1.QueueModule,
            ai_module_1.AiModule,
            image_generation_module_1.ImageGenerationModule,
            social_automation_module_1.SocialAutomationModule,
            notifications_module_1.NotificationsModule,
            auth_module_1.AuthModule,
        ],
        providers: [workflows_service_1.WorkflowsService, workflow_processor_1.WorkflowProcessor],
        controllers: [workflows_controller_1.WorkflowsController],
        exports: [workflows_service_1.WorkflowsService],
    })
], WorkflowsModule);
//# sourceMappingURL=workflows.module.js.map