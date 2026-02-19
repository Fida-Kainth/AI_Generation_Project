"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BudgetOptimizationModule = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const config_1 = require("@nestjs/config");
const budget_optimization_controller_1 = require("./budget-optimization.controller");
const budget_optimization_service_1 = require("./budget-optimization.service");
const prisma_module_1 = require("../../prisma/prisma.module");
let BudgetOptimizationModule = class BudgetOptimizationModule {
};
exports.BudgetOptimizationModule = BudgetOptimizationModule;
exports.BudgetOptimizationModule = BudgetOptimizationModule = __decorate([
    (0, common_1.Module)({
        imports: [
            prisma_module_1.PrismaModule,
            jwt_1.JwtModule.registerAsync({
                imports: [config_1.ConfigModule],
                useFactory: async (configService) => ({
                    secret: configService.get('JWT_SECRET') || 'your-super-secret-jwt-key-here-make-this-very-long-and-secure',
                    signOptions: { expiresIn: (configService.get('JWT_EXPIRES_IN') || '7d') },
                }),
                inject: [config_1.ConfigService],
            }),
        ],
        controllers: [budget_optimization_controller_1.BudgetOptimizationController],
        providers: [budget_optimization_service_1.BudgetOptimizationService],
        exports: [budget_optimization_service_1.BudgetOptimizationService],
    })
], BudgetOptimizationModule);
//# sourceMappingURL=budget-optimization.module.js.map