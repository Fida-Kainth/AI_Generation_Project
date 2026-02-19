"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var AdminService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdminService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const bcrypt = __importStar(require("bcrypt"));
let AdminService = AdminService_1 = class AdminService {
    constructor(prisma) {
        this.prisma = prisma;
        this.logger = new common_1.Logger(AdminService_1.name);
    }
    getErrorMessage(error) {
        return error instanceof Error ? error.message : String(error);
    }
    async createAdminUser(createAdminUserDto) {
        try {
            this.logger.log('Creating new admin user');
            const { permissions, ...userData } = createAdminUserDto;
            if (!userData.email || !userData.password || !userData.name) {
                throw new common_1.BadRequestException('Email, password, and name are required');
            }
            const existingUser = await this.prisma.user.findUnique({
                where: { email: userData.email },
            });
            if (existingUser) {
                throw new common_1.ConflictException('Email already in use');
            }
            const hashedPassword = await bcrypt.hash(userData.password, 10);
            const user = await this.prisma.user.create({
                data: {
                    email: userData.email,
                    password: hashedPassword,
                    name: userData.name,
                    company: userData.company,
                    phone: userData.phone,
                    role: userData.role || 'USER',
                    avatar: userData.avatar,
                },
                select: {
                    id: true,
                    email: true,
                    name: true,
                    role: true,
                    company: true,
                    phone: true,
                    avatar: true,
                    isActive: true,
                    lastLoginAt: true,
                    createdAt: true,
                    updatedAt: true,
                },
            });
            return user;
        }
        catch (error) {
            this.logger.error(`Failed to create admin user: ${this.getErrorMessage(error)}`);
            throw error;
        }
    }
    async getAllUsers(options) {
        try {
            this.logger.log('Getting all users with admin privileges');
            const page = options?.page || 1;
            const limit = options?.limit || 30;
            const skip = (page - 1) * limit;
            const where = {};
            if (options?.search) {
                where.OR = [
                    { name: { contains: options.search, mode: 'insensitive' } },
                    { email: { contains: options.search, mode: 'insensitive' } },
                    { company: { contains: options.search, mode: 'insensitive' } },
                ];
            }
            if (options?.role) {
                where.role = options.role;
            }
            const [users, total] = await Promise.all([
                this.prisma.user.findMany({
                    where,
                    skip,
                    take: limit,
                    select: {
                        id: true,
                        email: true,
                        name: true,
                        role: true,
                        company: true,
                        phone: true,
                        avatar: true,
                        isActive: true,
                        lastLoginAt: true,
                        createdAt: true,
                        updatedAt: true,
                        _count: {
                            select: {
                                campaigns: true,
                                clients: true,
                                aiContent: true,
                                socialPosts: true,
                                chatbots: true,
                            },
                        },
                    },
                    orderBy: { createdAt: 'desc' },
                }),
                this.prisma.user.count({ where }),
            ]);
            return {
                success: true,
                data: users,
                pagination: {
                    page,
                    limit,
                    total,
                    pages: Math.ceil(total / limit),
                },
            };
        }
        catch (error) {
            this.logger.error(`Failed to get users: ${this.getErrorMessage(error)}`);
            throw error;
        }
    }
    async getUserById(id) {
        try {
            const user = await this.prisma.user.findUnique({
                where: { id },
                select: {
                    id: true,
                    email: true,
                    name: true,
                    role: true,
                    company: true,
                    phone: true,
                    avatar: true,
                    isActive: true,
                    lastLoginAt: true,
                    createdAt: true,
                    updatedAt: true,
                    _count: {
                        select: {
                            campaigns: true,
                            clients: true,
                            aiContent: true,
                            socialPosts: true,
                            chatbots: true,
                        },
                    },
                },
            });
            if (!user) {
                throw new common_1.NotFoundException('User not found');
            }
            return user;
        }
        catch (error) {
            this.logger.error(`Failed to get user: ${this.getErrorMessage(error)}`);
            throw error;
        }
    }
    async getLastLoggedInUser() {
        try {
            this.logger.log('Getting most recently logged in user');
            const user = await this.prisma.user.findFirst({
                where: {
                    lastLoginAt: { not: null },
                },
                orderBy: {
                    lastLoginAt: 'desc',
                },
                select: {
                    id: true,
                    email: true,
                    name: true,
                    role: true,
                    company: true,
                    phone: true,
                    avatar: true,
                    isActive: true,
                    lastLoginAt: true,
                    createdAt: true,
                    updatedAt: true,
                },
            });
            return user;
        }
        catch (error) {
            this.logger.error(`Failed to get last logged in user: ${this.getErrorMessage(error)}`);
            throw error;
        }
    }
    async updateUser(id, updateUserDto) {
        try {
            this.logger.log(`Updating user ${id}`);
            const existingUser = await this.prisma.user.findUnique({
                where: { id },
            });
            if (!existingUser) {
                throw new common_1.NotFoundException('User not found');
            }
            let updateData = { ...updateUserDto };
            if (updateUserDto.password) {
                updateData.password = await bcrypt.hash(updateUserDto.password, 10);
            }
            const user = await this.prisma.user.update({
                where: { id },
                data: updateData,
                select: {
                    id: true,
                    email: true,
                    name: true,
                    role: true,
                    company: true,
                    phone: true,
                    avatar: true,
                    isActive: true,
                    lastLoginAt: true,
                    createdAt: true,
                    updatedAt: true,
                },
            });
            return user;
        }
        catch (error) {
            this.logger.error(`Failed to update user: ${this.getErrorMessage(error)}`);
            throw error;
        }
    }
    async deleteUser(id) {
        try {
            this.logger.log(`Deleting user ${id}`);
            const existingUser = await this.prisma.user.findUnique({
                where: { id },
            });
            if (!existingUser) {
                throw new common_1.NotFoundException('User not found');
            }
            if (existingUser.role === 'ADMIN') {
                const adminCount = await this.prisma.user.count({
                    where: { role: 'ADMIN', isActive: true },
                });
                if (adminCount <= 1) {
                    throw new common_1.BadRequestException('Cannot delete the last admin user');
                }
            }
            await this.prisma.user.update({
                where: { id },
                data: { isActive: false },
            });
        }
        catch (error) {
            this.logger.error(`Failed to delete user: ${this.getErrorMessage(error)}`);
            throw error;
        }
    }
    async bulkUpdateUsers(ids, updateData) {
        try {
            this.logger.log(`Bulk updating users: ${ids.join(', ')}`);
            const results = {
                success: 0,
                failed: 0,
                errors: [],
                affectedIds: [],
            };
            for (const id of ids) {
                try {
                    await this.updateUser(id, updateData);
                    results.success++;
                    results.affectedIds.push(id);
                }
                catch (error) {
                    results.failed++;
                    results.errors.push(`User ${id}: ${this.getErrorMessage(error)}`);
                }
            }
            return results;
        }
        catch (error) {
            this.logger.error(`Failed to bulk update users: ${this.getErrorMessage(error)}`);
            throw error;
        }
    }
    async createPermission(createPermissionDto) {
        try {
            this.logger.log('Creating new permission');
            const permission = await this.prisma.adminPermission.create({
                data: createPermissionDto,
            });
            return {
                success: true,
                data: permission,
            };
        }
        catch (error) {
            this.logger.error(`Failed to create permission: ${this.getErrorMessage(error)}`);
            throw error;
        }
    }
    async getAllPermissions() {
        try {
            const permissions = await this.prisma.adminPermission.findMany({
                orderBy: { name: 'asc' },
            });
            return {
                success: true,
                data: permissions,
            };
        }
        catch (error) {
            this.logger.error(`Failed to get permissions: ${this.getErrorMessage(error)}`);
            throw error;
        }
    }
    async updatePermission(id, updatePermissionDto) {
        try {
            this.logger.log(`Updating permission ${id}`);
            const permission = await this.prisma.adminPermission.update({
                where: { id },
                data: updatePermissionDto,
            });
            return {
                success: true,
                data: permission,
            };
        }
        catch (error) {
            this.logger.error(`Failed to update permission: ${this.getErrorMessage(error)}`);
            throw error;
        }
    }
    async deletePermission(id) {
        try {
            this.logger.log(`Deleting permission ${id}`);
            await this.prisma.adminPermission.delete({
                where: { id },
            });
            return {
                success: true,
                message: 'Permission deleted successfully',
            };
        }
        catch (error) {
            this.logger.error(`Failed to delete permission: ${this.getErrorMessage(error)}`);
            throw error;
        }
    }
    async createRole(createRoleDto) {
        try {
            this.logger.log('Creating new role');
            const { permissionIds, ...roleData } = createRoleDto;
            const role = await this.prisma.adminRole.create({
                data: {
                    ...roleData,
                    permissions: {
                        connect: permissionIds.map(id => ({ id })),
                    },
                },
                include: {
                    permissions: true,
                },
            });
            return {
                success: true,
                data: role,
            };
        }
        catch (error) {
            this.logger.error(`Failed to create role: ${this.getErrorMessage(error)}`);
            throw error;
        }
    }
    async getAllRoles() {
        try {
            const roles = await this.prisma.adminRole.findMany({
                include: {
                    permissions: true,
                },
                orderBy: { name: 'asc' },
            });
            return {
                success: true,
                data: roles,
            };
        }
        catch (error) {
            this.logger.error(`Failed to get roles: ${this.getErrorMessage(error)}`);
            throw error;
        }
    }
    async createAuditLog(createAuditLogDto) {
        try {
            const auditLog = await this.prisma.adminAuditLog.create({
                data: createAuditLogDto,
                include: {
                    admin: {
                        select: {
                            id: true,
                            name: true,
                            email: true,
                        },
                    },
                },
            });
            return auditLog;
        }
        catch (error) {
            this.logger.error(`Failed to create audit log: ${this.getErrorMessage(error)}`);
            throw error;
        }
    }
    async getAuditLogs(query) {
        try {
            const page = query.page || 1;
            const limit = query.limit || 50;
            const skip = (page - 1) * limit;
            const where = {};
            if (query.adminId) {
                where.adminId = query.adminId;
            }
            if (query.action) {
                where.action = query.action;
            }
            if (query.resource) {
                where.resource = query.resource;
            }
            if (query.resourceId) {
                where.resourceId = query.resourceId;
            }
            if (query.startDate || query.endDate) {
                where.createdAt = {};
                if (query.startDate) {
                    where.createdAt.gte = new Date(query.startDate);
                }
                if (query.endDate) {
                    where.createdAt.lte = new Date(query.endDate);
                }
            }
            const [auditLogs, total] = await Promise.all([
                this.prisma.adminAuditLog.findMany({
                    where,
                    skip,
                    take: limit,
                    include: {
                        admin: {
                            select: {
                                id: true,
                                name: true,
                                email: true,
                            },
                        },
                    },
                    orderBy: { createdAt: 'desc' },
                }),
                this.prisma.adminAuditLog.count({ where }),
            ]);
            return {
                success: true,
                data: auditLogs,
                pagination: {
                    page,
                    limit,
                    total,
                    pages: Math.ceil(total / limit),
                },
            };
        }
        catch (error) {
            this.logger.error(`Failed to get audit logs: ${this.getErrorMessage(error)}`);
            throw error;
        }
    }
    async getDashboardStats() {
        try {
            this.logger.log('Getting dashboard statistics');
            const now = new Date();
            const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
            const twoMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 2, now.getDate());
            const [totalUsers, activeUsers, totalCampaigns, activeCampaigns, totalClients, lastMonthUsers, lastMonthCampaigns, recentActivity,] = await Promise.all([
                this.prisma.user.count(),
                this.prisma.user.count({ where: { isActive: true } }),
                this.prisma.campaign.count(),
                this.prisma.campaign.count({ where: { status: 'active' } }),
                this.prisma.client.count(),
                this.prisma.user.count({
                    where: {
                        createdAt: { gte: lastMonth },
                    },
                }),
                this.prisma.campaign.count({
                    where: {
                        createdAt: { gte: lastMonth },
                    },
                }),
                this.prisma.adminAuditLog.findMany({
                    take: 10,
                    include: {
                        admin: {
                            select: {
                                id: true,
                                name: true,
                                email: true,
                            },
                        },
                    },
                    orderBy: { createdAt: 'desc' },
                }),
            ]);
            const previousMonthUsers = await this.prisma.user.count({
                where: {
                    createdAt: {
                        gte: twoMonthsAgo,
                        lt: lastMonth,
                    },
                },
            });
            const previousMonthCampaigns = await this.prisma.campaign.count({
                where: {
                    createdAt: {
                        gte: twoMonthsAgo,
                        lt: lastMonth,
                    },
                },
            });
            const userGrowthRate = previousMonthUsers > 0
                ? ((lastMonthUsers - previousMonthUsers) / previousMonthUsers) * 100
                : 0;
            const campaignGrowthRate = previousMonthCampaigns > 0
                ? ((lastMonthCampaigns - previousMonthCampaigns) / previousMonthCampaigns) * 100
                : 0;
            return {
                totalUsers,
                activeUsers,
                totalCampaigns,
                activeCampaigns,
                totalClients,
                totalRevenue: 0,
                monthlyGrowth: {
                    users: userGrowthRate,
                    campaigns: campaignGrowthRate,
                    revenue: 0,
                },
                recentActivity: recentActivity,
                systemHealth: {
                    status: 'healthy',
                    uptime: process.uptime(),
                    responseTime: 0,
                },
            };
        }
        catch (error) {
            this.logger.error(`Failed to get dashboard stats: ${this.getErrorMessage(error)}`);
            throw error;
        }
    }
    async getSystemMetrics() {
        try {
            const now = new Date();
            const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
            const twoMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 2, now.getDate());
            const [totalUsers, activeUsers, newThisMonth, totalCampaigns, activeCampaigns, completedCampaigns, lastMonthUsers, lastMonthCampaigns,] = await Promise.all([
                this.prisma.user.count(),
                this.prisma.user.count({ where: { isActive: true } }),
                this.prisma.user.count({
                    where: {
                        createdAt: { gte: lastMonth },
                    },
                }),
                this.prisma.campaign.count(),
                this.prisma.campaign.count({ where: { status: 'active' } }),
                this.prisma.campaign.count({ where: { status: 'completed' } }),
                this.prisma.user.count({
                    where: {
                        createdAt: {
                            gte: twoMonthsAgo,
                            lt: lastMonth,
                        },
                    },
                }),
                this.prisma.campaign.count({
                    where: {
                        createdAt: {
                            gte: twoMonthsAgo,
                            lt: lastMonth,
                        },
                    },
                }),
            ]);
            const userGrowthRate = lastMonthUsers > 0
                ? ((newThisMonth - lastMonthUsers) / lastMonthUsers) * 100
                : 0;
            const campaignGrowthRate = lastMonthCampaigns > 0
                ? ((lastMonthCampaigns - lastMonthCampaigns) / lastMonthCampaigns) * 100
                : 0;
            const successRate = totalCampaigns > 0
                ? (completedCampaigns / totalCampaigns) * 100
                : 0;
            return {
                users: {
                    total: totalUsers,
                    active: activeUsers,
                    newThisMonth,
                    growthRate: userGrowthRate,
                },
                campaigns: {
                    total: totalCampaigns,
                    active: activeCampaigns,
                    completed: completedCampaigns,
                    successRate,
                },
                revenue: {
                    total: 0,
                    monthly: 0,
                    growthRate: 0,
                },
                system: {
                    uptime: process.uptime(),
                    responseTime: 0,
                    errorRate: 0,
                },
            };
        }
        catch (error) {
            this.logger.error(`Failed to get system metrics: ${this.getErrorMessage(error)}`);
            throw error;
        }
    }
    async getUserPermissions(userId) {
        try {
            const user = await this.prisma.user.findUnique({
                where: { id: userId },
                include: {},
            });
            if (!user || user.role !== 'ADMIN') {
                return [];
            }
            return await this.prisma.adminPermission.findMany();
        }
        catch (error) {
            this.logger.error(`Failed to get user permissions: ${this.getErrorMessage(error)}`);
            return [];
        }
    }
    async getSystemHealth() {
        try {
            const startTime = Date.now();
            await this.prisma.user.count();
            const dbResponseTime = Date.now() - startTime;
            const health = {
                database: {
                    status: dbResponseTime < 1000 ? 'healthy' : 'degraded',
                    responseTime: dbResponseTime,
                    connections: 1,
                },
                services: {
                    database: {
                        status: dbResponseTime < 1000 ? 'healthy' : 'degraded',
                        responseTime: dbResponseTime,
                        lastCheck: new Date(),
                    },
                },
                system: {
                    cpu: process.cpuUsage().system,
                    memory: process.memoryUsage().heapUsed / process.memoryUsage().heapTotal,
                    disk: 0,
                    uptime: process.uptime(),
                },
            };
            return health;
        }
        catch (error) {
            this.logger.error(`Failed to get system health: ${this.getErrorMessage(error)}`);
            return {
                database: {
                    status: 'down',
                    responseTime: 0,
                    connections: 0,
                },
                services: {
                    database: {
                        status: 'down',
                        responseTime: 0,
                        lastCheck: new Date(),
                    },
                },
                system: {
                    cpu: 0,
                    memory: 0,
                    disk: 0,
                    uptime: process.uptime(),
                },
            };
        }
    }
};
exports.AdminService = AdminService;
exports.AdminService = AdminService = AdminService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], AdminService);
//# sourceMappingURL=admin.service.js.map