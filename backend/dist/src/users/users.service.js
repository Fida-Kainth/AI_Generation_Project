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
var UsersService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.UsersService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const bcrypt = __importStar(require("bcrypt"));
let UsersService = UsersService_1 = class UsersService {
    constructor(prisma) {
        this.prisma = prisma;
        this.logger = new common_1.Logger(UsersService_1.name);
    }
    async create(createUserDto) {
        try {
            this.logger.log('Creating new user');
            const createData = {
                ...createUserDto,
            };
            if (createUserDto.password) {
                createData.password = await bcrypt.hash(createUserDto.password, 10);
            }
            if (createData.role && typeof createData.role === 'string') {
                createData.role = createData.role;
            }
            const user = await this.prisma.user.create({
                data: createData,
            });
            const { password, ...userWithoutPassword } = user;
            return userWithoutPassword;
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            this.logger.error(`Failed to create user: ${msg}`);
            throw error;
        }
    }
    async findAll(options) {
        try {
            this.logger.log('Getting all users');
            const page = options?.page || 1;
            const limit = options?.limit || 30;
            const skip = (page - 1) * limit;
            const [users, total] = await Promise.all([
                this.prisma.user.findMany({
                    skip,
                    take: limit,
                    select: {
                        id: true,
                        email: true,
                        name: true,
                        role: true,
                        company: true,
                        isActive: true,
                        createdAt: true,
                        updatedAt: true,
                        _count: {
                            select: {
                                campaigns: true,
                                clients: true,
                                aiContent: true,
                            },
                        },
                    },
                    orderBy: { createdAt: 'desc' },
                }),
                this.prisma.user.count(),
            ]);
            return {
                success: true,
                data: users,
                pagination: {
                    page,
                    limit,
                    total,
                    pages: Math.ceil(total / limit),
                },
            };
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            this.logger.error(`Failed to get users: ${msg}`);
            throw error;
        }
    }
    async findOne(id) {
        try {
            this.logger.log(`Getting user ${id}`);
            const user = await this.prisma.user.findUnique({
                where: { id },
                select: {
                    id: true,
                    email: true,
                    name: true,
                    role: true,
                    company: true,
                    phone: true,
                    avatar: true,
                    isActive: true,
                    lastLoginAt: true,
                    createdAt: true,
                    updatedAt: true,
                    _count: {
                        select: {
                            campaigns: true,
                            clients: true,
                            aiContent: true,
                            socialPosts: true,
                            chatbots: true,
                        },
                    },
                },
            });
            if (!user) {
                throw new common_1.NotFoundException('User not found');
            }
            return {
                success: true,
                data: user,
            };
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            this.logger.error(`Failed to get user: ${msg}`);
            throw error;
        }
    }
    async update(id, updateUserDto) {
        try {
            this.logger.log(`Updating user ${id}`);
            const existingUser = await this.prisma.user.findUnique({
                where: { id },
            });
            if (!existingUser) {
                throw new common_1.NotFoundException('User not found');
            }
            let updateData = { ...updateUserDto };
            if (updateUserDto.password) {
                updateData.password = await bcrypt.hash(updateUserDto.password, 10);
            }
            if (updateData.role && typeof updateData.role === 'string') {
                updateData.role = updateData.role;
            }
            const user = await this.prisma.user.update({
                where: { id },
                data: updateData,
                select: {
                    id: true,
                    email: true,
                    name: true,
                    role: true,
                    company: true,
                    phone: true,
                    avatar: true,
                    isActive: true,
                    createdAt: true,
                    updatedAt: true,
                },
            });
            return {
                success: true,
                data: user,
            };
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            this.logger.error(`Failed to update user: ${msg}`);
            throw error;
        }
    }
    async remove(id) {
        try {
            this.logger.log(`Deleting user ${id}`);
            const existingUser = await this.prisma.user.findUnique({
                where: { id },
            });
            if (!existingUser) {
                throw new common_1.NotFoundException('User not found');
            }
            await this.prisma.user.update({
                where: { id },
                data: { isActive: false },
            });
            return {
                success: true,
                message: 'User deleted successfully',
            };
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            this.logger.error(`Failed to delete user: ${msg}`);
            throw error;
        }
    }
    async findByEmail(email) {
        try {
            this.logger.log(`Finding user by email: ${email}`);
            const user = await this.prisma.user.findUnique({
                where: { email },
            });
            if (user) {
                this.logger.log(`User found: ${email}`);
            }
            else {
                this.logger.log(`User not found: ${email}`);
            }
            return user;
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            this.logger.error(`Failed to find user by email: ${msg}`);
            if (msg.includes('connect') || msg.includes('ECONNREFUSED') || msg.includes('timeout')) {
                this.logger.error('Database connection error. Please check your DATABASE_URL and ensure the database server is running.');
            }
            throw error;
        }
    }
    async updateLastLogin(id) {
        try {
            await this.prisma.user.update({
                where: { id },
                data: { lastLoginAt: new Date() },
            });
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            this.logger.error(`Failed to update last login: ${msg}`);
        }
    }
};
exports.UsersService = UsersService;
exports.UsersService = UsersService = UsersService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], UsersService);
//# sourceMappingURL=users.service.js.map