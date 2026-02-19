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
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdminController = void 0;
const common_1 = require("@nestjs/common");
const admin_service_1 = require("./admin.service");
const create_admin_user_dto_1 = require("./dto/create-admin-user.dto");
const update_admin_user_dto_1 = require("./dto/update-admin-user.dto");
const admin_permission_dto_1 = require("./dto/admin-permission.dto");
const admin_permission_dto_2 = require("./dto/admin-permission.dto");
const admin_audit_dto_1 = require("./dto/admin-audit.dto");
const admin_stats_dto_1 = require("./dto/admin-stats.dto");
const admin_guard_1 = require("./guards/admin.guard");
const permissions_guard_1 = require("./guards/permissions.guard");
const auth_guard_1 = require("../auth/auth.guard");
const audit_interceptor_1 = require("./interceptors/audit.interceptor");
const client_1 = require("@prisma/client");
let AdminController = class AdminController {
    constructor(adminService) {
        this.adminService = adminService;
    }
    async getDashboard() {
        const stats = await this.adminService.getDashboardStats();
        return {
            success: true,
            data: stats,
        };
    }
    async getSystemStats(query) {
        const metrics = await this.adminService.getSystemMetrics();
        return {
            success: true,
            data: metrics,
        };
    }
    async getSystemHealth() {
        const health = await this.adminService.getSystemHealth();
        return {
            success: true,
            data: health,
        };
    }
    async createUser(createAdminUserDto) {
        const user = await this.adminService.createAdminUser(createAdminUserDto);
        return {
            success: true,
            data: user,
            message: 'User created successfully',
        };
    }
    async getUsers(page, limit, search, role) {
        const result = await this.adminService.getAllUsers({
            page: page ? Number(page) : undefined,
            limit: limit ? Number(limit) : undefined,
            search,
            role,
        });
        return result;
    }
    async getUserById(id) {
        const user = await this.adminService.getUserById(id);
        return {
            success: true,
            data: user,
        };
    }
    async getLastLoggedInUser() {
        const user = await this.adminService.getLastLoggedInUser();
        return {
            success: true,
            data: user,
        };
    }
    async updateUser(id, updateAdminUserDto) {
        const user = await this.adminService.updateUser(id, updateAdminUserDto);
        return {
            success: true,
            data: user,
            message: 'User updated successfully',
        };
    }
    async deleteUser(id) {
        await this.adminService.deleteUser(id);
        return {
            success: true,
            message: 'User deleted successfully',
        };
    }
    async bulkUpdateUsers(body) {
        const result = await this.adminService.bulkUpdateUsers(body.ids, body.updateData);
        return {
            success: true,
            data: result,
            message: 'Bulk update completed',
        };
    }
    async createPermission(createPermissionDto) {
        const result = await this.adminService.createPermission(createPermissionDto);
        return result;
    }
    async getPermissions() {
        const result = await this.adminService.getAllPermissions();
        return result;
    }
    async updatePermission(id, updatePermissionDto) {
        const result = await this.adminService.updatePermission(id, updatePermissionDto);
        return result;
    }
    async deletePermission(id) {
        const result = await this.adminService.deletePermission(id);
        return result;
    }
    async createRole(createRoleDto) {
        const result = await this.adminService.createRole(createRoleDto);
        return result;
    }
    async getRoles() {
        const result = await this.adminService.getAllRoles();
        return result;
    }
    async getAuditLogs(query) {
        const result = await this.adminService.getAuditLogs(query);
        return result;
    }
    async getAllCampaigns(page, limit, status, userId) {
        return {
            success: true,
            data: [],
            message: 'Campaign management endpoint - implement with campaigns service',
        };
    }
    async getCampaignById(id) {
        return {
            success: true,
            data: null,
            message: 'Campaign detail endpoint - implement with campaigns service',
        };
    }
    async updateCampaign(id, updateData) {
        return {
            success: true,
            data: null,
            message: 'Campaign update endpoint - implement with campaigns service',
        };
    }
    async deleteCampaign(id) {
        return {
            success: true,
            message: 'Campaign deleted successfully',
        };
    }
    async getAllClients(page, limit, userId) {
        return {
            success: true,
            data: [],
            message: 'Client management endpoint - implement with clients service',
        };
    }
    async seedDefaultPermissions() {
        const defaultPermissions = [
            { name: 'users:read', description: 'Read users', resource: 'users', action: 'read' },
            { name: 'users:create', description: 'Create users', resource: 'users', action: 'create' },
            { name: 'users:update', description: 'Update users', resource: 'users', action: 'update' },
            { name: 'users:delete', description: 'Delete users', resource: 'users', action: 'delete' },
            { name: 'campaigns:read', description: 'Read campaigns', resource: 'campaigns', action: 'read' },
            { name: 'campaigns:create', description: 'Create campaigns', resource: 'campaigns', action: 'create' },
            { name: 'campaigns:update', description: 'Update campaigns', resource: 'campaigns', action: 'update' },
            { name: 'campaigns:delete', description: 'Delete campaigns', resource: 'campaigns', action: 'delete' },
            { name: 'clients:read', description: 'Read clients', resource: 'clients', action: 'read' },
            { name: 'clients:create', description: 'Create clients', resource: 'clients', action: 'create' },
            { name: 'clients:update', description: 'Update clients', resource: 'clients', action: 'update' },
            { name: 'clients:delete', description: 'Delete clients', resource: 'clients', action: 'delete' },
            { name: 'dashboard:read', description: 'Read dashboard', resource: 'dashboard', action: 'read' },
            { name: 'stats:read', description: 'Read statistics', resource: 'stats', action: 'read' },
            { name: 'audit:read', description: 'Read audit logs', resource: 'audit', action: 'read' },
            { name: 'system:read', description: 'Read system info', resource: 'system', action: 'read' },
            { name: 'system:manage', description: 'Manage system', resource: 'system', action: 'manage' },
        ];
        const results = [];
        for (const permission of defaultPermissions) {
            try {
                await this.adminService.createPermission(permission);
                results.push({ permission: permission.name, status: 'created' });
            }
            catch (error) {
                results.push({ permission: permission.name, status: 'exists' });
            }
        }
        return {
            success: true,
            data: results,
            message: 'Default permissions seeded successfully',
        };
    }
    async seedDefaultRoles() {
        const permissionsResult = await this.adminService.getAllPermissions();
        const allPermissions = permissionsResult.data;
        const defaultRoles = [
            {
                name: 'Super Admin',
                description: 'Full system access',
                permissionIds: allPermissions.map(p => p.id),
                isDefault: false,
            },
            {
                name: 'User Manager',
                description: 'Manage users and basic system functions',
                permissionIds: allPermissions
                    .filter(p => p.resource === 'users' || p.resource === 'dashboard' || p.resource === 'audit')
                    .map(p => p.id),
                isDefault: false,
            },
            {
                name: 'Content Manager',
                description: 'Manage campaigns and content',
                permissionIds: allPermissions
                    .filter(p => p.resource === 'campaigns' || p.resource === 'clients' || p.resource === 'dashboard')
                    .map(p => p.id),
                isDefault: false,
            },
        ];
        const results = [];
        for (const role of defaultRoles) {
            try {
                await this.adminService.createRole(role);
                results.push({ role: role.name, status: 'created' });
            }
            catch (error) {
                results.push({ role: role.name, status: 'exists' });
            }
        }
        return {
            success: true,
            data: results,
            message: 'Default roles seeded successfully',
        };
    }
    async exportUsers(format = 'json') {
        return {
            success: true,
            data: null,
            message: 'User export functionality - implement with export service',
        };
    }
    async importUsers(importData) {
        return {
            success: true,
            data: null,
            message: 'User import functionality - implement with import service',
        };
    }
};
exports.AdminController = AdminController;
__decorate([
    (0, common_1.Get)('dashboard'),
    (0, permissions_guard_1.RequirePermissions)('dashboard:read'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "getDashboard", null);
__decorate([
    (0, common_1.Get)('stats'),
    (0, permissions_guard_1.RequirePermissions)(),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [admin_stats_dto_1.AdminStatsQueryDto]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "getSystemStats", null);
__decorate([
    (0, common_1.Get)('health'),
    (0, permissions_guard_1.RequirePermissions)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "getSystemHealth", null);
__decorate([
    (0, common_1.Post)('users'),
    (0, permissions_guard_1.RequirePermissions)(),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_admin_user_dto_1.CreateAdminUserDto]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "createUser", null);
__decorate([
    (0, common_1.Get)('users'),
    (0, permissions_guard_1.RequirePermissions)(),
    __param(0, (0, common_1.Query)('page')),
    __param(1, (0, common_1.Query)('limit')),
    __param(2, (0, common_1.Query)('search')),
    __param(3, (0, common_1.Query)('role')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Number, String, String]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "getUsers", null);
__decorate([
    (0, common_1.Get)('users/:id'),
    (0, permissions_guard_1.RequirePermissions)(),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "getUserById", null);
__decorate([
    (0, common_1.Get)('users/last-logged-in'),
    (0, permissions_guard_1.RequirePermissions)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "getLastLoggedInUser", null);
__decorate([
    (0, common_1.Patch)('users/:id'),
    (0, permissions_guard_1.RequirePermissions)(),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_admin_user_dto_1.UpdateAdminUserDto]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "updateUser", null);
__decorate([
    (0, common_1.Delete)('users/:id'),
    (0, common_1.HttpCode)(common_1.HttpStatus.NO_CONTENT),
    (0, permissions_guard_1.RequirePermissions)(),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "deleteUser", null);
__decorate([
    (0, common_1.Post)('users/bulk-update'),
    (0, permissions_guard_1.RequirePermissions)(),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "bulkUpdateUsers", null);
__decorate([
    (0, common_1.Post)('permissions'),
    (0, permissions_guard_1.RequirePermissions)(),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [admin_permission_dto_1.CreateAdminPermissionDto]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "createPermission", null);
__decorate([
    (0, common_1.Get)('permissions'),
    (0, permissions_guard_1.RequirePermissions)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "getPermissions", null);
__decorate([
    (0, common_1.Patch)('permissions/:id'),
    (0, permissions_guard_1.RequirePermissions)(),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, admin_permission_dto_1.UpdateAdminPermissionDto]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "updatePermission", null);
__decorate([
    (0, common_1.Delete)('permissions/:id'),
    (0, common_1.HttpCode)(common_1.HttpStatus.NO_CONTENT),
    (0, permissions_guard_1.RequirePermissions)(),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "deletePermission", null);
__decorate([
    (0, common_1.Post)('roles'),
    (0, permissions_guard_1.RequirePermissions)(),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [admin_permission_dto_2.CreateAdminRoleDto]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "createRole", null);
__decorate([
    (0, common_1.Get)('roles'),
    (0, permissions_guard_1.RequirePermissions)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "getRoles", null);
__decorate([
    (0, common_1.Get)('audit-logs'),
    (0, permissions_guard_1.RequirePermissions)(),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [admin_audit_dto_1.AuditLogQueryDto]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "getAuditLogs", null);
__decorate([
    (0, common_1.Get)('campaigns'),
    (0, permissions_guard_1.RequirePermissions)(),
    __param(0, (0, common_1.Query)('page')),
    __param(1, (0, common_1.Query)('limit')),
    __param(2, (0, common_1.Query)('status')),
    __param(3, (0, common_1.Query)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Number, String, String]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "getAllCampaigns", null);
__decorate([
    (0, common_1.Get)('campaigns/:id'),
    (0, permissions_guard_1.RequirePermissions)(),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "getCampaignById", null);
__decorate([
    (0, common_1.Patch)('campaigns/:id'),
    (0, permissions_guard_1.RequirePermissions)(),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "updateCampaign", null);
__decorate([
    (0, common_1.Delete)('campaigns/:id'),
    (0, common_1.HttpCode)(common_1.HttpStatus.NO_CONTENT),
    (0, permissions_guard_1.RequirePermissions)(),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "deleteCampaign", null);
__decorate([
    (0, common_1.Get)('clients'),
    (0, permissions_guard_1.RequirePermissions)(),
    __param(0, (0, common_1.Query)('page')),
    __param(1, (0, common_1.Query)('limit')),
    __param(2, (0, common_1.Query)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Number, String]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "getAllClients", null);
__decorate([
    (0, common_1.Post)('system/seed-permissions'),
    (0, permissions_guard_1.RequirePermissions)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "seedDefaultPermissions", null);
__decorate([
    (0, common_1.Post)('system/seed-roles'),
    (0, permissions_guard_1.RequirePermissions)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "seedDefaultRoles", null);
__decorate([
    (0, common_1.Get)('export/users'),
    (0, permissions_guard_1.RequirePermissions)(),
    __param(0, (0, common_1.Query)('format')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "exportUsers", null);
__decorate([
    (0, common_1.Post)('import/users'),
    (0, permissions_guard_1.RequirePermissions)(),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "importUsers", null);
exports.AdminController = AdminController = __decorate([
    (0, common_1.Controller)('admin'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard, admin_guard_1.AdminGuard),
    (0, admin_guard_1.AdminRoles)(client_1.Role.ADMIN),
    (0, common_1.UseInterceptors)(audit_interceptor_1.AuditInterceptor),
    __metadata("design:paramtypes", [admin_service_1.AdminService])
], AdminController);
//# sourceMappingURL=admin.controller.js.map