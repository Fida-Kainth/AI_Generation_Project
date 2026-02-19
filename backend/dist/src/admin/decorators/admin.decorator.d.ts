export declare const CurrentAdmin: (...dataOrPipes: unknown[]) => ParameterDecorator;
export declare const AdminAudit: (...dataOrPipes: (import("@nestjs/common").PipeTransform<any, any> | import("@nestjs/common").Type<import("@nestjs/common").PipeTransform<any, any>> | {
    action: string;
    resource: string;
})[]) => ParameterDecorator;
