export declare enum AuditAction {
    CREATE = "create",
    UPDATE = "update",
    DELETE = "delete",
    LOGIN = "login",
    LOGOUT = "logout",
    EXPORT = "export",
    IMPORT = "import",
    BULK_UPDATE = "bulk_update",
    BULK_DELETE = "bulk_delete"
}
export declare enum AuditResource {
    USER = "user",
    CAMPAIGN = "campaign",
    CLIENT = "client",
    CHATBOT = "chatbot",
    REPORT = "report",
    BILLING = "billing",
    SYSTEM = "system"
}
export declare class CreateAuditLogDto {
    adminId: string;
    action: AuditAction;
    resource: AuditResource;
    resourceId?: string;
    oldData?: any;
    newData?: any;
    ipAddress?: string;
    userAgent?: string;
}
export declare class AuditLogQueryDto {
    adminId?: string;
    action?: AuditAction;
    resource?: AuditResource;
    resourceId?: string;
    startDate?: string;
    endDate?: string;
    page?: number;
    limit?: number;
}
