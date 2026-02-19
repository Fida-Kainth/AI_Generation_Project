import { PrismaService } from '../../prisma/prisma.service';
export declare class AdminSeedService {
    private prisma;
    constructor(prisma: PrismaService);
    seedDefaultPermissions(): Promise<({
        permission: string;
        status: string;
        error?: undefined;
    } | {
        permission: string;
        status: string;
        error: string;
    })[]>;
    seedDefaultRoles(): Promise<({
        role: string;
        status: string;
        error?: undefined;
    } | {
        role: string;
        status: string;
        error: string;
    })[]>;
    seedDefaultAdminUser(): Promise<{
        status: string;
        user: {
            id: string;
            email: string;
            password: string | null;
            name: string | null;
            role: import(".prisma/client").$Enums.Role;
            company: string | null;
            phone: string | null;
            avatar: string | null;
            isActive: boolean;
            lastLoginAt: Date | null;
            createdAt: Date;
            updatedAt: Date;
        };
        error?: undefined;
    } | {
        status: string;
        error: string;
        user?: undefined;
    }>;
    runSeed(): Promise<void>;
}
