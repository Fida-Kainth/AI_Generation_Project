import { NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';
import { AdminService } from '../admin.service';
import { AuditAction, AuditResource } from '../dto/admin-audit.dto';
export interface AuditData {
    action: AuditAction;
    resource: AuditResource;
    resourceId?: string;
    oldData?: any;
    newData?: any;
}
export declare class AuditInterceptor implements NestInterceptor {
    private adminService;
    constructor(adminService: AdminService);
    intercept(context: ExecutionContext, next: CallHandler): Observable<any>;
    private extractAuditData;
    private logAuditTrail;
}
