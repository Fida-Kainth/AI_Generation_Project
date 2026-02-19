import { Role } from '@prisma/client';
export declare class CreateAdminUserDto {
    email?: string;
    password?: string;
    name?: string;
    company?: string;
    phone?: string;
    role?: Role;
    avatar?: string;
    permissions?: string[];
}
