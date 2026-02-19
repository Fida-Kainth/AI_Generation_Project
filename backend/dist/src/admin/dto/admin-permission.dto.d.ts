export declare class CreateAdminPermissionDto {
    name: string;
    description?: string;
    resource: string;
    action: string;
}
export declare class UpdateAdminPermissionDto {
    name?: string;
    description?: string;
    resource?: string;
    action?: string;
}
export declare class CreateAdminRoleDto {
    name: string;
    description?: string;
    permissionIds: string[];
    isDefault?: boolean;
}
export declare class UpdateAdminRoleDto {
    name?: string;
    description?: string;
    permissionIds?: string[];
    isDefault?: boolean;
}
