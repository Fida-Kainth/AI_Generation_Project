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
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuditInterceptor = void 0;
const common_1 = require("@nestjs/common");
const operators_1 = require("rxjs/operators");
const admin_service_1 = require("../admin.service");
const admin_audit_dto_1 = require("../dto/admin-audit.dto");
let AuditInterceptor = class AuditInterceptor {
    constructor(adminService) {
        this.adminService = adminService;
    }
    intercept(context, next) {
        const request = context.switchToHttp().getRequest();
        const user = request.user;
        if (!user || user.role !== 'ADMIN') {
            return next.handle();
        }
        const auditData = this.extractAuditData(context, request);
        return next.handle().pipe((0, operators_1.tap)((response) => {
            this.logAuditTrail(user.sub, auditData, request, response);
        }));
    }
    extractAuditData(context, request) {
        const method = request.method;
        const url = request.url;
        const body = request.body;
        const params = request.params;
        let action;
        let resource;
        let resourceId;
        resourceId = params.id || params.userId || params.campaignId || params.clientId;
        switch (method) {
            case 'POST':
                action = admin_audit_dto_1.AuditAction.CREATE;
                break;
            case 'PUT':
            case 'PATCH':
                action = admin_audit_dto_1.AuditAction.UPDATE;
                break;
            case 'DELETE':
                action = admin_audit_dto_1.AuditAction.DELETE;
                break;
            default:
                action = admin_audit_dto_1.AuditAction.CREATE;
        }
        if (url.includes('/users') || url.includes('/admin/users')) {
            resource = admin_audit_dto_1.AuditResource.USER;
        }
        else if (url.includes('/campaigns')) {
            resource = admin_audit_dto_1.AuditResource.CAMPAIGN;
        }
        else if (url.includes('/clients')) {
            resource = admin_audit_dto_1.AuditResource.CLIENT;
        }
        else if (url.includes('/chatbots')) {
            resource = admin_audit_dto_1.AuditResource.CHATBOT;
        }
        else if (url.includes('/reports')) {
            resource = admin_audit_dto_1.AuditResource.REPORT;
        }
        else if (url.includes('/billing') || url.includes('/invoices')) {
            resource = admin_audit_dto_1.AuditResource.BILLING;
        }
        else {
            resource = admin_audit_dto_1.AuditResource.SYSTEM;
        }
        return {
            action,
            resource,
            resourceId,
            newData: body,
        };
    }
    async logAuditTrail(adminId, auditData, request, response) {
        try {
            await this.adminService.createAuditLog({
                adminId,
                action: auditData.action,
                resource: auditData.resource,
                resourceId: auditData.resourceId,
                oldData: auditData.oldData,
                newData: auditData.newData,
                ipAddress: request.ip,
                userAgent: request.headers['user-agent'],
            });
        }
        catch (error) {
            console.error('Failed to create audit log:', error);
        }
    }
};
exports.AuditInterceptor = AuditInterceptor;
exports.AuditInterceptor = AuditInterceptor = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [admin_service_1.AdminService])
], AuditInterceptor);
//# sourceMappingURL=audit.interceptor.js.map