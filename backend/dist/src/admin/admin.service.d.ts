import { PrismaService } from '../prisma/prisma.service';
import { CreateAdminUserDto } from './dto/create-admin-user.dto';
import { UpdateAdminUserDto } from './dto/update-admin-user.dto';
import { CreateAdminPermissionDto, UpdateAdminPermissionDto } from './dto/admin-permission.dto';
import { CreateAdminRoleDto } from './dto/admin-permission.dto';
import { CreateAuditLogDto, AuditLogQueryDto } from './dto/admin-audit.dto';
import { AdminUser, AdminDashboardStats, BulkOperationResult, SystemMetrics } from './types/admin.types';
export declare class AdminService {
    private prisma;
    private readonly logger;
    constructor(prisma: PrismaService);
    private getErrorMessage;
    createAdminUser(createAdminUserDto: CreateAdminUserDto): Promise<AdminUser>;
    getAllUsers(options?: {
        page?: number;
        limit?: number;
        search?: string;
        role?: string;
    }): Promise<{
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
    getUserById(id: string): Promise<AdminUser>;
    getLastLoggedInUser(): Promise<AdminUser | null>;
    updateUser(id: string, updateUserDto: UpdateAdminUserDto): Promise<AdminUser>;
    deleteUser(id: string): Promise<void>;
    bulkUpdateUsers(ids: string[], updateData: Partial<UpdateAdminUserDto>): Promise<BulkOperationResult>;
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
    getAllPermissions(): Promise<{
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
    getAllRoles(): Promise<{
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
    createAuditLog(createAuditLogDto: CreateAuditLogDto): Promise<{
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
    getDashboardStats(): Promise<AdminDashboardStats>;
    getSystemMetrics(): Promise<SystemMetrics>;
    getUserPermissions(userId: string): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        description: string | null;
        resource: string;
        action: string;
    }[]>;
    getSystemHealth(): Promise<{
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
    }>;
}
