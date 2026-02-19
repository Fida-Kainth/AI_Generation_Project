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
var SocialScraperService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.SocialScraperService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const python_scraper_service_1 = require("./python-scraper.service");
const client_1 = require("@prisma/client");
let SocialScraperService = SocialScraperService_1 = class SocialScraperService {
    constructor(prisma, pythonScraper) {
        this.prisma = prisma;
        this.pythonScraper = pythonScraper;
        this.logger = new common_1.Logger(SocialScraperService_1.name);
    }
    async createJob(userId, dto) {
        this.logger.log(`Creating scraper job for user ${userId} on ${dto.platform}`);
        const job = await this.prisma.scraperJob.create({
            data: {
                userId,
                platform: dto.platform,
                keyword: dto.keyword,
                googlePages: dto.googlePages,
                replyLimit: dto.replyLimit,
                status: client_1.ScraperStatus.PENDING,
            },
            include: {
                comments: true,
                replies: true,
            },
        });
        this.startScrapingJob(job.id, dto).catch(err => {
            this.logger.error(`Failed to start scraper job ${job.id}:`, err);
        });
        return job;
    }
    async getJob(jobId, userId) {
        return this.prisma.scraperJob.findFirst({
            where: { id: jobId, userId },
            include: {
                comments: {
                    include: {
                        reply: true,
                    },
                },
                replies: true,
            },
        });
    }
    async getUserJobs(userId, limit = 50) {
        return this.prisma.scraperJob.findMany({
            where: { userId },
            include: {
                _count: {
                    select: {
                        comments: true,
                        replies: true,
                    },
                },
            },
            orderBy: { createdAt: 'desc' },
            take: limit,
        });
    }
    async cancelJob(jobId, userId) {
        const job = await this.prisma.scraperJob.findFirst({
            where: { id: jobId, userId },
        });
        if (!job) {
            throw new Error('Job not found');
        }
        if (job.status === client_1.ScraperStatus.COMPLETED || job.status === client_1.ScraperStatus.FAILED) {
            throw new Error('Cannot cancel completed or failed job');
        }
        return this.prisma.scraperJob.update({
            where: { id: jobId },
            data: { status: client_1.ScraperStatus.CANCELLED },
        });
    }
    async deleteJob(jobId, userId) {
        const job = await this.prisma.scraperJob.findFirst({
            where: { id: jobId, userId },
        });
        if (!job) {
            throw new Error('Job not found');
        }
        return this.prisma.scraperJob.delete({
            where: { id: jobId },
        });
    }
    async startScrapingJob(jobId, dto) {
        try {
            await this.prisma.scraperJob.update({
                where: { id: jobId },
                data: {
                    status: client_1.ScraperStatus.RUNNING,
                    startedAt: new Date(),
                },
            });
            this.logger.log(`Starting scraper job ${jobId} for ${dto.platform}`);
            const groqApiKey = dto.groqApiKey || process.env.GROQ_API_KEY;
            if (!groqApiKey) {
                throw new Error('Groq API key not provided');
            }
            const result = await this.pythonScraper.runScraper({
                platform: dto.platform,
                keyword: dto.keyword,
                googlePages: dto.googlePages,
                replyLimit: dto.replyLimit,
                groqApiKey,
                jobId,
            }, async (progress) => {
                await this.prisma.scraperJob.update({
                    where: { id: jobId },
                    data: {
                        progress: progress.progress,
                        totalComments: progress.totalComments,
                        totalReplies: progress.totalReplies,
                    },
                });
            });
            if (result.comments && result.comments.length > 0) {
                this.logger.log(`Saving ${result.comments.length} comments to database in batches...`);
                const createdComments = [];
                const batchSize = 10;
                for (let i = 0; i < result.comments.length; i += batchSize) {
                    const batch = result.comments.slice(i, i + batchSize);
                    const batchResults = await Promise.all(batch.map(async (comment) => {
                        return this.prisma.scrapedComment.create({
                            data: {
                                jobId,
                                postUrl: comment.post_url,
                                username: comment.username,
                                comment: comment.comment,
                                timePosted: comment.time,
                                platform: dto.platform,
                            },
                        });
                    }));
                    createdComments.push(...batchResults);
                    this.logger.log(`Saved batch ${Math.floor(i / batchSize) + 1}/${Math.ceil(result.comments.length / batchSize)}`);
                }
                if (result.replies && result.replies.length > 0) {
                    await Promise.all(result.replies.map(async (reply) => {
                        const comment = createdComments.find(c => c.username === reply.username);
                        if (comment) {
                            await this.prisma.scraperReply.create({
                                data: {
                                    jobId,
                                    commentId: comment.id,
                                    username: reply.username,
                                    replyText: reply.reply_text,
                                    status: reply.success ? client_1.ReplyStatus.SENT : client_1.ReplyStatus.FAILED,
                                    repliedAt: reply.success ? new Date() : null,
                                },
                            });
                        }
                    }));
                }
            }
            await this.prisma.scraperJob.update({
                where: { id: jobId },
                data: {
                    status: client_1.ScraperStatus.COMPLETED,
                    completedAt: new Date(),
                    progress: 100,
                    totalComments: result.totalComments || 0,
                    totalReplies: result.totalReplies || 0,
                },
            });
        }
        catch (error) {
            this.logger.error(`Scraper job ${jobId} failed:`, error);
            await this.prisma.scraperJob.update({
                where: { id: jobId },
                data: {
                    status: client_1.ScraperStatus.FAILED,
                    errorMessage: error instanceof Error ? error.message : String(error),
                    completedAt: new Date(),
                },
            });
        }
    }
    async getJobStats(userId) {
        const [total, pending, running, completed, failed] = await Promise.all([
            this.prisma.scraperJob.count({ where: { userId } }),
            this.prisma.scraperJob.count({ where: { userId, status: client_1.ScraperStatus.PENDING } }),
            this.prisma.scraperJob.count({ where: { userId, status: client_1.ScraperStatus.RUNNING } }),
            this.prisma.scraperJob.count({ where: { userId, status: client_1.ScraperStatus.COMPLETED } }),
            this.prisma.scraperJob.count({ where: { userId, status: client_1.ScraperStatus.FAILED } }),
        ]);
        const totalComments = await this.prisma.scrapedComment.count({
            where: { job: { userId } },
        });
        const totalReplies = await this.prisma.scraperReply.count({
            where: { job: { userId } },
        });
        return {
            total,
            pending,
            running,
            completed,
            failed,
            totalComments,
            totalReplies,
        };
    }
    async setupChromeProfile(userId) {
        this.logger.log(`User ${userId} is setting up Chrome profile`);
        try {
            const result = await this.pythonScraper.setupChromeProfile();
            return {
                success: true,
                message: 'Chrome profile setup initiated. A Chrome window will open with login pages for all social media platforms. Log in to each account and close the browser when done.',
                ...result
            };
        }
        catch (error) {
            this.logger.error('Failed to setup Chrome profile:', error);
            return {
                success: false,
                message: 'Failed to open Chrome profile setup',
                error: error?.message || 'Unknown error'
            };
        }
    }
};
exports.SocialScraperService = SocialScraperService;
exports.SocialScraperService = SocialScraperService = SocialScraperService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        python_scraper_service_1.PythonScraperService])
], SocialScraperService);
//# sourceMappingURL=social-scraper.service.js.map