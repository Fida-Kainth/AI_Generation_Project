"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const users_service_1 = require("../users/users.service");
const jwt_1 = require("@nestjs/jwt");
const prisma_service_1 = require("../prisma/prisma.service");
const email_service_1 = require("../email/email.service");
const bcrypt = __importStar(require("bcrypt"));
const crypto = __importStar(require("crypto"));
let AuthService = class AuthService {
    constructor(usersService, jwtService, prisma, emailService) {
        this.usersService = usersService;
        this.jwtService = jwtService;
        this.prisma = prisma;
        this.emailService = emailService;
    }
    async signIn(email, password, ipAddress, userAgent) {
        try {
            const user = await this.usersService.findByEmail(email);
            if (!user || !user.password) {
                await bcrypt.compare(password, '$2a$10$dummy.hash.to.prevent.timing.attack');
                throw new common_1.UnauthorizedException('Invalid email or password');
            }
            if (!user.isActive) {
                throw new common_1.UnauthorizedException('Account is deactivated. Please contact support.');
            }
            const isPasswordValid = await bcrypt.compare(password, user.password);
            if (!isPasswordValid) {
                throw new common_1.UnauthorizedException('Invalid email or password');
            }
            await this.usersService.updateLastLogin(user.id);
            if (user.role === 'ADMIN') {
                console.log(`🔐 Admin login: ${email} at ${new Date().toISOString()} from ${ipAddress || 'unknown'}`);
                await this.createAuditLog({
                    adminId: user.id,
                    action: 'login',
                    resource: 'auth',
                    resourceId: user.id,
                    newData: { email, loginTime: new Date().toISOString() },
                    ipAddress: ipAddress || 'unknown',
                    userAgent: userAgent || 'unknown'
                });
            }
            const payload = {
                sub: user.id,
                email: user.email,
                role: String(user.role)
            };
            const expiresIn = process.env.JWT_EXPIRES_IN || '1h';
            const access_token = await this.jwtService.signAsync(payload, {
                expiresIn,
            });
            return {
                access_token,
                user: {
                    id: user.id,
                    email: user.email,
                    name: user.name,
                    role: user.role,
                    company: user.company,
                    phone: user.phone,
                    avatar: user.avatar,
                    isActive: user.isActive,
                    lastLoginAt: user.lastLoginAt,
                }
            };
        }
        catch (error) {
            if (error instanceof common_1.UnauthorizedException) {
                throw error;
            }
            const errorMessage = error instanceof Error ? error.message : String(error);
            console.error('Login error:', errorMessage);
            if (errorMessage.includes('connect') || errorMessage.includes('ECONNREFUSED') || errorMessage.includes('P1001')) {
                throw new common_1.UnauthorizedException('Service temporarily unavailable. Please try again later.');
            }
            throw new common_1.UnauthorizedException('Login failed. Please try again.');
        }
    }
    async register(registerDto) {
        const { email, password, name, company, phone } = registerDto;
        const normalizedEmail = email.toLowerCase().trim();
        const existingUser = await this.usersService.findByEmail(normalizedEmail);
        if (existingUser) {
            throw new common_1.ConflictException('Email already registered. Please use a different email or try logging in.');
        }
        const user = await this.usersService.create({
            email: normalizedEmail,
            password,
            name: name?.trim() || 'User',
            role: 'USER',
            company: company?.trim(),
            phone: phone?.trim(),
        });
        const { password: _, ...userWithoutPassword } = user;
        return userWithoutPassword;
    }
    async validateOAuthUser(profile) {
        const { email, name, picture } = profile;
        console.log('OAuth profile received:', { email, name, picture });
        let user = await this.usersService.findByEmail(email);
        if (!user) {
            console.log('User not found, creating new OAuth user');
            user = await this.usersService.create({
                email,
                name: name || 'OAuth User',
                role: 'USER',
                avatar: picture,
            });
            console.log('New OAuth user created:', user);
        }
        else {
            console.log('Existing user found:', user);
            await this.usersService.update(user.id, {
                lastLoginAt: new Date(),
                avatar: picture || user.avatar,
            });
        }
        return user;
    }
    async generateJwtForOAuthUser(user) {
        const payload = {
            sub: user.id,
            email: user.email,
            role: String(user.role)
        };
        const expiresIn = process.env.JWT_EXPIRES_IN || '2h';
        return {
            access_token: await this.jwtService.signAsync(payload, {
                expiresIn,
            }),
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
                avatar: user.avatar,
            }
        };
    }
    async getUserProfile(userId) {
        console.log('AuthService: Getting profile for user:', userId);
        const userProfile = await this.usersService.findOne(userId);
        console.log('AuthService: Profile retrieved successfully:', userProfile);
        return userProfile.data;
    }
    async updateProfile(userId, updateData) {
        console.log('AuthService: Updating profile for user:', userId);
        console.log('AuthService: Update data:', updateData);
        const updatedUser = await this.usersService.update(userId, updateData);
        console.log('AuthService: Profile updated successfully:', updatedUser);
        return {
            success: true,
            message: 'Profile updated successfully',
            user: updatedUser
        };
    }
    async createAdminUser(createAdminUserDto) {
        const { email, password, name, company, phone } = createAdminUserDto;
        const existingUser = await this.usersService.findByEmail(email);
        if (existingUser) {
            throw new common_1.ConflictException('Email already in use');
        }
        const user = await this.usersService.create({
            email,
            password,
            name: name || 'Admin User',
            role: 'ADMIN',
            company,
            phone,
        });
        return user;
    }
    async validateAdminUser(userId) {
        const user = await this.usersService.findOne(userId);
        return user && user.data && user.data.role === 'ADMIN' && user.data.isActive;
    }
    async createAuditLog(data) {
        try {
            await this.prisma.adminAuditLog.create({
                data: {
                    ...data,
                    createdAt: new Date()
                }
            });
        }
        catch (error) {
            console.error('Failed to create audit log:', error);
        }
    }
    async forgotPassword(forgotPasswordDto) {
        const { email } = forgotPasswordDto;
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            throw new common_1.BadRequestException('Invalid email format');
        }
        const user = await this.usersService.findByEmail(email.toLowerCase().trim());
        if (user) {
            await this.prisma.passwordResetToken.deleteMany({
                where: {
                    userId: user.id,
                    used: false,
                }
            });
            const resetToken = crypto.randomBytes(32).toString('hex');
            const expiresAt = new Date(Date.now() + 3600000);
            await this.prisma.passwordResetToken.create({
                data: {
                    userId: user.id,
                    token: resetToken,
                    expiresAt,
                }
            });
            const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
            const resetLink = `${frontendUrl}/auth/reset-password?token=${resetToken}&email=${encodeURIComponent(email)}`;
            try {
                await this.emailService.sendPasswordResetEmail(user.email, resetLink, user.name || undefined);
            }
            catch (emailError) {
                console.error(`Failed to send password reset email to ${email}:`, emailError);
            }
        }
        return {
            message: 'If an account with that email exists, a password reset link has been sent.'
        };
    }
    async resetPassword(resetPasswordDto) {
        const { email, token, newPassword } = resetPasswordDto;
        if (!token || !email || !newPassword) {
            throw new common_1.BadRequestException('Token, email, and new password are required');
        }
        if (newPassword.length < 8) {
            throw new common_1.BadRequestException('Password must be at least 8 characters long');
        }
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            throw new common_1.BadRequestException('Invalid email format');
        }
        const user = await this.usersService.findByEmail(email.toLowerCase().trim());
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        const resetToken = await this.prisma.passwordResetToken.findFirst({
            where: {
                userId: user.id,
                token: token.trim(),
                used: false,
                expiresAt: {
                    gt: new Date()
                }
            }
        });
        if (!resetToken) {
            throw new common_1.BadRequestException('Invalid, expired, or already used reset token. Please request a new password reset.');
        }
        const hashedPassword = await bcrypt.hash(newPassword, 10);
        await this.prisma.user.update({
            where: { id: user.id },
            data: { password: hashedPassword }
        });
        await this.prisma.passwordResetToken.update({
            where: { id: resetToken.id },
            data: { used: true }
        });
        await this.prisma.passwordResetToken.deleteMany({
            where: {
                userId: user.id,
                used: false,
            }
        });
        return { message: 'Password has been reset successfully. You can now log in with your new password.' };
    }
    async getUsersForDebug() {
        return this.usersService.findAll();
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [users_service_1.UsersService,
        jwt_1.JwtService,
        prisma_service_1.PrismaService,
        email_service_1.EmailService])
], AuthService);
//# sourceMappingURL=auth.service.js.map