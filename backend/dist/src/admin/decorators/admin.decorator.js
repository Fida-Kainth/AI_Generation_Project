"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdminAudit = exports.CurrentAdmin = void 0;
const common_1 = require("@nestjs/common");
exports.CurrentAdmin = (0, common_1.createParamDecorator)((data, ctx) => {
    const request = ctx.switchToHttp().getRequest();
    return request.user;
});
exports.AdminAudit = (0, common_1.createParamDecorator)((data, ctx) => {
    const request = ctx.switchToHttp().getRequest();
    return {
        adminId: request.user?.sub,
        action: data.action,
        resource: data.resource,
        ipAddress: request.ip,
        userAgent: request.headers['user-agent'],
    };
});
//# sourceMappingURL=admin.decorator.js.map