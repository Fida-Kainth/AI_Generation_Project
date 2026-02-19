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
var _a;
Object.defineProperty(exports, "__esModule", { value: true });
exports.WorkflowsController = void 0;
const common_1 = require("@nestjs/common");
const workflows_service_1 = require("./workflows.service");
const auth_guard_1 = require("../auth/auth.guard");
const client_1 = require("@prisma/client");
let WorkflowsController = class WorkflowsController {
    constructor(workflows) {
        this.workflows = workflows;
    }
    async listRuns(req, status) {
        const normalizedStatus = status ? String(status).toUpperCase() : undefined;
        return this.workflows.listRuns(req.user, normalizedStatus);
    }
    async getRun(id, req) {
        return this.workflows.getRunById(id, req.user);
    }
    async pauseRun(id, req) {
        return this.workflows.pauseRun(id, req.user);
    }
    async resumeRun(id, req) {
        return this.workflows.resumeRun(id, req.user);
    }
    async retryJob(id, req) {
        return this.workflows.retryJob(id, req.user);
    }
};
exports.WorkflowsController = WorkflowsController;
__decorate([
    (0, common_1.Get)('runs'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Query)('status')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, typeof (_a = typeof client_1.WorkflowRunStatus !== "undefined" && client_1.WorkflowRunStatus) === "function" ? _a : Object]),
    __metadata("design:returntype", Promise)
], WorkflowsController.prototype, "listRuns", null);
__decorate([
    (0, common_1.Get)('runs/:id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], WorkflowsController.prototype, "getRun", null);
__decorate([
    (0, common_1.Post)('runs/:id/pause'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], WorkflowsController.prototype, "pauseRun", null);
__decorate([
    (0, common_1.Post)('runs/:id/resume'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], WorkflowsController.prototype, "resumeRun", null);
__decorate([
    (0, common_1.Post)('jobs/:id/retry'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], WorkflowsController.prototype, "retryJob", null);
exports.WorkflowsController = WorkflowsController = __decorate([
    (0, common_1.Controller)('workflows'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __metadata("design:paramtypes", [workflows_service_1.WorkflowsService])
], WorkflowsController);
//# sourceMappingURL=workflows.controller.js.map