import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { ForgotPasswordDto, ResetPasswordDto } from './dto/forgot-password.dto';
import { Response } from 'express';
export declare class AuthController {
    private authService;
    constructor(authService: AuthService);
    signIn(signInDto: LoginDto, req: any): Promise<{
        access_token: string;
        user: any;
        success: boolean;
    }>;
    register(registerDto: RegisterDto): Promise<{
        success: boolean;
        message: string;
        user: {
            id: any;
            name: any;
            email: any;
            role: any;
        };
    }>;
    getProfile(request: any): Promise<any>;
    updateProfile(request: any, updateData: any): Promise<any>;
    uploadAvatar(request: any, file: Express.Multer.File): Promise<{
        success: boolean;
        message: string;
        avatarUrl: string;
        user: any;
    }>;
    forgotPassword(forgotPasswordDto: ForgotPasswordDto): Promise<{
        message: string;
        success: boolean;
    }>;
    resetPassword(resetPasswordDto: ResetPasswordDto): Promise<{
        message: string;
        success: boolean;
    }>;
    getUsers(): Promise<{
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
    googleAuth(req: any): Promise<void>;
    googleAuthRedirect(req: any, res: Response): Promise<void>;
    health(): {
        ok: boolean;
        message: string;
        timestamp: string;
    };
}
