import { CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Role } from '@prisma/client';
export declare const ADMIN_ROLES_KEY = "admin_roles";
export declare const AdminRoles: (...roles: Role[]) => import("@nestjs/common").CustomDecorator<string>;
export declare class AdminGuard implements CanActivate {
    private reflector;
    constructor(reflector: Reflector);
    canActivate(context: ExecutionContext): boolean;
}
