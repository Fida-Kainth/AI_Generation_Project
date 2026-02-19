"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.OrgGuard = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const config_1 = require("@nestjs/config");
let OrgGuard = class OrgGuard {
    constructor(jwtService, configService) {
        this.jwtService = jwtService;
        this.configService = configService;
    }
    canActivate(ctx) {
        const req = ctx.switchToHttp().getRequest();
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            throw new common_1.UnauthorizedException('No token provided');
        }
        try {
            const token = authHeader.substring(7);
            const secret = this.configService.get('JWT_SECRET') || 'your-super-secret-jwt-key-here-make-this-very-long-and-secure';
            const payload = this.jwtService.verify(token, { secret });
            req.user = payload;
            if (payload.role === 'ADMIN') {
                req.orgId = null;
                req.isAdmin = true;
                return true;
            }
            const orgId = req.headers["x-org-id"] || payload.sub;
            if (!orgId) {
                throw new common_1.UnauthorizedException('Organization ID required');
            }
            req.orgId = orgId;
            req.isAdmin = false;
            return true;
        }
        catch (error) {
            console.error('OrgGuard verification failed:', error);
            throw new common_1.UnauthorizedException('Invalid or expired token');
        }
    }
};
exports.OrgGuard = OrgGuard;
exports.OrgGuard = OrgGuard = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [jwt_1.JwtService,
        config_1.ConfigService])
], OrgGuard);
//# sourceMappingURL=org.guard.js.map