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
exports.UpdateAdminRoleDto = exports.CreateAdminRoleDto = exports.UpdateAdminPermissionDto = exports.CreateAdminPermissionDto = void 0;
const class_validator_1 = require("class-validator");
class CreateAdminPermissionDto {
}
exports.CreateAdminPermissionDto = CreateAdminPermissionDto;
__decorate([
    (0, class_validator_1.IsString)({ message: 'Permission name is required' }),
    __metadata("design:type", String)
], CreateAdminPermissionDto.prototype, "name", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateAdminPermissionDto.prototype, "description", void 0);
__decorate([
    (0, class_validator_1.IsString)({ message: 'Resource is required' }),
    __metadata("design:type", String)
], CreateAdminPermissionDto.prototype, "resource", void 0);
__decorate([
    (0, class_validator_1.IsString)({ message: 'Action is required' }),
    __metadata("design:type", String)
], CreateAdminPermissionDto.prototype, "action", void 0);
class UpdateAdminPermissionDto {
}
exports.UpdateAdminPermissionDto = UpdateAdminPermissionDto;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateAdminPermissionDto.prototype, "name", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateAdminPermissionDto.prototype, "description", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateAdminPermissionDto.prototype, "resource", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateAdminPermissionDto.prototype, "action", void 0);
class CreateAdminRoleDto {
}
exports.CreateAdminRoleDto = CreateAdminRoleDto;
__decorate([
    (0, class_validator_1.IsString)({ message: 'Role name is required' }),
    __metadata("design:type", String)
], CreateAdminRoleDto.prototype, "name", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateAdminRoleDto.prototype, "description", void 0);
__decorate([
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.IsUUID)(4, { each: true }),
    __metadata("design:type", Array)
], CreateAdminRoleDto.prototype, "permissionIds", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Boolean)
], CreateAdminRoleDto.prototype, "isDefault", void 0);
class UpdateAdminRoleDto {
}
exports.UpdateAdminRoleDto = UpdateAdminRoleDto;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateAdminRoleDto.prototype, "name", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateAdminRoleDto.prototype, "description", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.IsUUID)(4, { each: true }),
    __metadata("design:type", Array)
], UpdateAdminRoleDto.prototype, "permissionIds", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Boolean)
], UpdateAdminRoleDto.prototype, "isDefault", void 0);
//# sourceMappingURL=admin-permission.dto.js.map