import { AdminService } from './admin.service';
import { CreateAdminUserDto } from './dto/create-admin-user.dto';
import { UpdateAdminUserDto } from './dto/update-admin-user.dto';
import { CreateAdminPermissionDto, UpdateAdminPermissionDto } from './dto/admin-permission.dto';
import { CreateAdminRoleDto } from './dto/admin-permission.dto';
import { AuditLogQueryDto } from './dto/admin-audit.dto';
import { AdminStatsQueryDto } from './dto/admin-stats.dto';
export declare class AdminController {
    private readonly adminService;
    constructor(adminService: AdminService);
    getDashboard(): Promise<{
        success: boolean;
        data: import("./types/admin.types").AdminDashboardStats;
    }>;
    getSystemStats(query: AdminStatsQueryDto): Promise<{
        success: boolean;
        data: import("./types/admin.types").SystemMetrics;
    }>;
    getSystemHealth(): Promise<{
        success: boolean;
        data: {
            database: {
                status: string;
                responseTime: number;
                connections: number;
            };
            services: {
                database: {
                    status: string;
                    responseTime: number;
                    lastCheck: Date;
                };
            };
            system: {
                cpu: number;
                memory: number;
                disk: number;
                uptime: number;
            };
        };
    }>;
    createUser(createAdminUserDto: CreateAdminUserDto): Promise<{
        success: boolean;
        data: import("./types/admin.types").AdminUser;
        message: string;
    }>;
    getUsers(page?: number, limit?: number, search?: string, role?: string): Promise<{
        success: boolean;
        data: {
            id: string;
            email: string;
            name: string | null;
            role: import(".prisma/client").$Enums.Role;
            company: string | null;
            phone: string | null;
            avatar: string | null;
            isActive: boolean;
            lastLoginAt: Date | null;
            createdAt: Date;
            updatedAt: Date;
            _count: {
                aiContent: number;
                campaigns: number;
                chatbots: number;
                clients: number;
                socialPosts: number;
            };
        }[];
        pagination: {
            page: number;
            limit: number;
            total: number;
            pages: number;
        };
    }>;
    getUserById(id: string): Promise<{
        success: boolean;
        data: import("./types/admin.types").AdminUser;
    }>;
    getLastLoggedInUser(): Promise<{
        success: boolean;
        data: import("./types/admin.types").AdminUser | null;
    }>;
    updateUser(id: string, updateAdminUserDto: UpdateAdminUserDto): Promise<{
        success: boolean;
        data: import("./types/admin.types").AdminUser;
        message: string;
    }>;
    deleteUser(id: string): Promise<{
        success: boolean;
        message: string;
    }>;
    bulkUpdateUsers(body: {
        ids: string[];
        updateData: Partial<UpdateAdminUserDto>;
    }): Promise<{
        success: boolean;
        data: import("./types/admin.types").BulkOperationResult;
        message: string;
    }>;
    createPermission(createPermissionDto: CreateAdminPermissionDto): Promise<{
        success: boolean;
        data: {
            id: string;
            name: string;
            createdAt: Date;
            updatedAt: Date;
            description: string | null;
            resource: string;
            action: string;
        };
    }>;
    getPermissions(): Promise<{
        success: boolean;
        data: {
            id: string;
            name: string;
            createdAt: Date;
            updatedAt: Date;
            description: string | null;
            resource: string;
            action: string;
        }[];
    }>;
    updatePermission(id: string, updatePermissionDto: UpdateAdminPermissionDto): Promise<{
        success: boolean;
        data: {
            id: string;
            name: string;
            createdAt: Date;
            updatedAt: Date;
            description: string | null;
            resource: string;
            action: string;
        };
    }>;
    deletePermission(id: string): Promise<{
        success: boolean;
        message: string;
    }>;
    createRole(createRoleDto: CreateAdminRoleDto): Promise<{
        success: boolean;
        data: {
            permissions: {
                id: string;
                name: string;
                createdAt: Date;
                updatedAt: Date;
                description: string | null;
                resource: string;
                action: string;
            }[];
        } & {
            id: string;
            name: string;
            createdAt: Date;
            updatedAt: Date;
            description: string | null;
            isDefault: boolean;
        };
    }>;
    getRoles(): Promise<{
        success: boolean;
        data: ({
            permissions: {
                id: string;
                name: string;
                createdAt: Date;
                updatedAt: Date;
                description: string | null;
                resource: string;
                action: string;
            }[];
        } & {
            id: string;
            name: string;
            createdAt: Date;
            updatedAt: Date;
            description: string | null;
            isDefault: boolean;
        })[];
    }>;
    getAuditLogs(query: AuditLogQueryDto): Promise<{
        success: boolean;
        data: ({
            admin: {
                id: string;
                email: string;
                name: string | null;
            };
        } & {
            id: string;
            createdAt: Date;
            resource: string;
            action: string;
            resourceId: string | null;
            oldData: import("@prisma/client/runtime/library").JsonValue | null;
            newData: import("@prisma/client/runtime/library").JsonValue | null;
            ipAddress: string | null;
            userAgent: string | null;
            adminId: string;
        })[];
        pagination: {
            page: number;
            limit: number;
            total: number;
            pages: number;
        };
    }>;
    getAllCampaigns(page?: number, limit?: number, status?: string, userId?: string): Promise<{
        success: boolean;
        data: never[];
        message: string;
    }>;
    getCampaignById(id: string): Promise<{
        success: boolean;
        data: null;
        message: string;
    }>;
    updateCampaign(id: string, updateData: any): Promise<{
        success: boolean;
        data: null;
        message: string;
    }>;
    deleteCampaign(id: string): Promise<{
        success: boolean;
        message: string;
    }>;
    getAllClients(page?: number, limit?: number, userId?: string): Promise<{
        success: boolean;
        data: never[];
        message: string;
    }>;
    seedDefaultPermissions(): Promise<{
        success: boolean;
        data: {
            permission: string;
            status: string;
        }[];
        message: string;
    }>;
    seedDefaultRoles(): Promise<{
        success: boolean;
        data: {
            role: string;
            status: string;
        }[];
        message: string;
    }>;
    exportUsers(format?: string): Promise<{
        success: boolean;
        data: null;
        message: string;
    }>;
    importUsers(importData: any): Promise<{
        success: boolean;
        data: null;
        message: string;
    }>;
}
