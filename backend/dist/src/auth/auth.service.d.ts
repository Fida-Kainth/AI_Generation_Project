import { UsersService } from '../users/users.service';
import { RegisterDto } from './dto/register.dto';
import { ForgotPasswordDto, ResetPasswordDto } from './dto/forgot-password.dto';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import { EmailService } from '../email/email.service';
export declare class AuthService {
    private usersService;
    private jwtService;
    private prisma;
    private emailService;
    constructor(usersService: UsersService, jwtService: JwtService, prisma: PrismaService, emailService: EmailService);
    signIn(email: string, password: string, ipAddress?: string, userAgent?: string): Promise<{
        access_token: string;
        user: any;
    }>;
    register(registerDto: RegisterDto): Promise<any>;
    validateOAuthUser(profile: any): Promise<any>;
    generateJwtForOAuthUser(user: any): Promise<{
        access_token: string;
        user: any;
    }>;
    getUserProfile(userId: string): Promise<any>;
    updateProfile(userId: string, updateData: any): Promise<any>;
    createAdminUser(createAdminUserDto: any): Promise<any>;
    validateAdminUser(userId: string): Promise<boolean>;
    private createAuditLog;
    forgotPassword(forgotPasswordDto: ForgotPasswordDto): Promise<{
        message: string;
    }>;
    resetPassword(resetPasswordDto: ResetPasswordDto): Promise<{
        message: string;
    }>;
    getUsersForDebug(): Promise<{
        success: boolean;
        data: {
            id: string;
            email: string;
            name: string | null;
            role: import(".prisma/client").$Enums.Role;
            company: string | null;
            isActive: boolean;
            createdAt: Date;
            updatedAt: Date;
            _count: {
                aiContent: number;
                campaigns: number;
                clients: number;
            };
        }[];
        pagination: {
            page: number;
            limit: number;
            total: number;
            pages: number;
        };
    }>;
}
