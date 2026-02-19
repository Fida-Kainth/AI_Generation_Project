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
var SocialAutomationService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.SocialAutomationService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const prisma_service_1 = require("../../prisma/prisma.service");
const openai_1 = require("openai");
const schedule_1 = require("@nestjs/schedule");
let SocialAutomationService = SocialAutomationService_1 = class SocialAutomationService {
    constructor(configService, prisma) {
        this.configService = configService;
        this.prisma = prisma;
        this.logger = new common_1.Logger(SocialAutomationService_1.name);
        const apiKey = this.configService.get('OPENAI_API_KEY');
        if (apiKey) {
            this.openai = new openai_1.OpenAI({ apiKey });
        }
        else {
            this.openai = null;
        }
    }
    async generatePost(userId, request) {
        try {
            this.logger.log(`Generating ${request.platform} post for user: ${userId}`);
            const mainContent = await this.generateContentWithAI(request);
            const hashtags = await this.generateHashtags(request.topic, request.platform, request.keywords);
            let variations = [];
            if (request.generateVariations && request.generateVariations > 0) {
                variations = await this.generateContentVariations(request, request.generateVariations);
            }
            const engagementPrediction = await this.predictEngagement(mainContent, hashtags, request.platform);
            const optimalTime = await this.getOptimalPostingTime(userId, request.platform);
            const post = await this.prisma.socialPost.create({
                data: {
                    userId,
                    platform: request.platform,
                    content: mainContent.content,
                    caption: mainContent.caption,
                    hashtags: hashtags.join(' '),
                    aiGenerated: true,
                    generationPrompt: JSON.stringify(request),
                    engagementScore: engagementPrediction,
                    optimalPostTime: optimalTime?.datetime,
                    targetAudience: request.targetAudience ? { audience: request.targetAudience } : undefined,
                    status: 'DRAFT',
                    mediaUrls: '',
                },
            });
            return {
                content: mainContent.content,
                caption: mainContent.caption,
                hashtags,
                engagementPrediction,
                optimalPostTime: optimalTime?.datetime,
                targetAudience: request.targetAudience,
                variations,
            };
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            this.logger.error(`Failed to generate post: ${msg}`);
            throw error;
        }
    }
    async generateContentWithAI(request) {
        if (!this.openai) {
            return this.generateMockContent(request);
        }
        try {
            const platformGuidelines = this.getPlatformGuidelines(request.platform);
            const prompt = `
        Generate a ${request.tone || 'engaging'} social media post for ${request.platform}.
        
        Topic: ${request.topic}
        ${request.targetAudience ? `Target Audience: ${request.targetAudience}` : ''}
        ${request.keywords ? `Keywords to include: ${request.keywords.join(', ')}` : ''}
        ${request.callToAction ? `Call to Action: ${request.callToAction}` : ''}
        
        Platform Guidelines:
        - Character limit: ${platformGuidelines.charLimit}
        - Best practices: ${platformGuidelines.bestPractices}
        
        Requirements:
        - Length: ${request.length || 'medium'}
        - ${request.includeEmojis !== false ? 'Include relevant emojis' : 'No emojis'}
        - Make it engaging and shareable
        - Follow ${request.platform} best practices
        ${request.platform === 'LINKEDIN' ? '- Professional tone with insights' : ''}
        ${request.platform === 'TWITTER' ? '- Concise and impactful' : ''}
        ${request.platform === 'INSTAGRAM' ? '- Visual-focused with storytelling' : ''}
        ${request.platform === 'TIKTOK' ? '- Trending and entertaining' : ''}
        
        Format the response as JSON:
        {
          "content": "main post content",
          "caption": "optional caption for image/video posts"
        }
      `;
            const response = await this.openai.chat.completions.create({
                model: 'gpt-4',
                messages: [{ role: 'user', content: prompt }],
                temperature: 0.8,
                max_tokens: 500,
            });
            const content = response.choices[0]?.message?.content;
            if (!content)
                throw new Error('No content generated');
            try {
                return JSON.parse(content);
            }
            catch {
                return { content: content };
            }
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            this.logger.warn(`AI content generation failed, using mock data: ${msg}`);
            return this.generateMockContent(request);
        }
    }
    async generateHashtags(topic, platform, keywords) {
        if (!this.openai) {
            return this.generateMockHashtags(topic);
        }
        try {
            const prompt = `
        Generate 10-15 relevant, trending hashtags for a ${platform} post about: ${topic}
        ${keywords ? `Include these keywords: ${keywords.join(', ')}` : ''}
        
        Mix of:
        - 3-5 highly popular hashtags (100k+ uses)
        - 5-7 moderately popular hashtags (10k-100k uses)
        - 2-3 niche-specific hashtags (1k-10k uses)
        
        Return as a JSON array of strings (hashtags without #):
        ["hashtag1", "hashtag2", ...]
      `;
            const response = await this.openai.chat.completions.create({
                model: 'gpt-4',
                messages: [{ role: 'user', content: prompt }],
                temperature: 0.7,
                max_tokens: 200,
            });
            const content = response.choices[0]?.message?.content;
            if (!content)
                throw new Error('No hashtags generated');
            const hashtags = JSON.parse(content);
            return Array.isArray(hashtags) ? hashtags.map(h => h.startsWith('#') ? h.slice(1) : h) : [];
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            this.logger.warn(`AI hashtag generation failed, using mock data: ${msg}`);
            return this.generateMockHashtags(topic);
        }
    }
    async generateContentVariations(request, count) {
        const variations = [];
        const tones = ['professional', 'casual', 'humorous', 'inspirational'];
        for (let i = 0; i < Math.min(count, 4); i++) {
            const tone = tones[i % tones.length];
            const variantRequest = { ...request, tone: tone };
            try {
                const content = await this.generateContentWithAI(variantRequest);
                const hashtags = await this.generateHashtags(request.topic, request.platform);
                const score = await this.predictEngagement(content, hashtags, request.platform);
                variations.push({
                    content: content.content,
                    caption: content.caption,
                    hashtags,
                    tone,
                    score,
                });
            }
            catch (error) {
                const msg = error instanceof Error ? error.message : String(error);
                this.logger.warn(`Failed to generate variation ${i}: ${msg}`);
            }
        }
        return variations.sort((a, b) => b.score - a.score);
    }
    async predictEngagement(content, hashtags, platform) {
        let score = 50;
        const text = typeof content === 'string' ? content : content.content;
        const wordCount = text.split(' ').length;
        if (platform === 'TWITTER' && wordCount >= 15 && wordCount <= 30)
            score += 10;
        if (platform === 'LINKEDIN' && wordCount >= 100 && wordCount <= 300)
            score += 15;
        if (platform === 'INSTAGRAM' && wordCount >= 50 && wordCount <= 150)
            score += 12;
        if (hashtags.length >= 5 && hashtags.length <= 15)
            score += 10;
        if (hashtags.length > 20)
            score -= 5;
        const emojiCount = (text.match(/[\u{1F600}-\u{1F64F}]/gu) || []).length;
        if (emojiCount >= 1 && emojiCount <= 3)
            score += 8;
        if (text.includes('?'))
            score += 5;
        const ctas = ['click', 'share', 'comment', 'like', 'follow', 'learn more', 'check out'];
        if (ctas.some(cta => text.toLowerCase().includes(cta)))
            score += 7;
        return Math.min(100, Math.max(0, score));
    }
    async getOptimalPostingTime(userId, platform) {
        try {
            const accounts = await this.prisma.socialMediaAccount.findMany({
                where: { userId, platform: platform },
                include: {
                    schedules: {
                        where: { isOptimal: true },
                        orderBy: { engagementScore: 'desc' },
                        take: 5,
                    },
                },
            });
            if (accounts.length === 0 || accounts[0].schedules.length === 0) {
                return this.getDefaultOptimalTime(platform);
            }
            const bestSchedule = accounts[0].schedules[0];
            const now = new Date();
            const targetDate = new Date(now);
            const targetDay = bestSchedule.dayOfWeek;
            const daysUntilTarget = (targetDay - now.getDay() + 7) % 7 || 7;
            targetDate.setDate(now.getDate() + daysUntilTarget);
            const [hours, minutes] = bestSchedule.timeSlot.split(':').map(Number);
            targetDate.setHours(hours, minutes, 0, 0);
            return {
                datetime: targetDate,
                score: bestSchedule.engagementScore || 75,
                reasoning: `Based on historical data, ${this.getDayName(targetDay)} at ${bestSchedule.timeSlot} has ${bestSchedule.avgEngagementRate}% engagement rate`,
            };
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            this.logger.warn(`Failed to get optimal posting time: ${msg}`);
            return this.getDefaultOptimalTime(platform);
        }
    }
    getDefaultOptimalTime(platform) {
        const now = new Date();
        const optimalTimes = {
            TWITTER: { day: 3, hour: 12, minute: 0 },
            INSTAGRAM: { day: 5, hour: 11, minute: 0 },
            LINKEDIN: { day: 2, hour: 8, minute: 0 },
            FACEBOOK: { day: 4, hour: 13, minute: 0 },
            TIKTOK: { day: 2, hour: 19, minute: 0 },
        };
        const optimal = optimalTimes[platform] || optimalTimes.INSTAGRAM;
        const targetDate = new Date(now);
        const daysUntilTarget = (optimal.day - now.getDay() + 7) % 7 || 7;
        targetDate.setDate(now.getDate() + daysUntilTarget);
        targetDate.setHours(optimal.hour, optimal.minute, 0, 0);
        return {
            datetime: targetDate,
            score: 70,
            reasoning: `Industry best practice for ${platform}`,
        };
    }
    async analyzeHashtags(hashtags, platform) {
        const analyses = [];
        for (const hashtag of hashtags) {
            const analysis = {
                hashtag: hashtag.startsWith('#') ? hashtag : `#${hashtag}`,
                volume: Math.floor(Math.random() * 1000000) + 10000,
                engagementRate: Math.random() * 5 + 1,
                competition: ['low', 'medium', 'high'][Math.floor(Math.random() * 3)],
                relevance: Math.random() * 40 + 60,
                trending: Math.random() > 0.7,
                relatedHashtags: this.generateRelatedHashtags(hashtag),
            };
            analyses.push(analysis);
        }
        return analyses.sort((a, b) => b.relevance - a.relevance);
    }
    async schedulePost(userId, postId, scheduledTime) {
        try {
            const post = await this.prisma.socialPost.findUnique({
                where: { id: postId },
            });
            if (!post) {
                throw new Error('Post not found');
            }
            let finalScheduleTime = scheduledTime;
            if (!finalScheduleTime) {
                const optimal = await this.getOptimalPostingTime(userId, post.platform);
                finalScheduleTime = optimal?.datetime || new Date(Date.now() + 24 * 60 * 60 * 1000);
            }
            const updated = await this.prisma.socialPost.update({
                where: { id: postId },
                data: {
                    scheduledAt: finalScheduleTime,
                    status: 'SCHEDULED',
                    autoScheduled: !scheduledTime,
                },
            });
            this.logger.log(`Post ${postId} scheduled for ${finalScheduleTime}`);
            return updated;
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            this.logger.error(`Failed to schedule post: ${msg}`);
            throw error;
        }
    }
    async publishScheduledPosts() {
        try {
            const now = new Date();
            const postsToPublish = await this.prisma.socialPost.findMany({
                where: {
                    status: 'SCHEDULED',
                    scheduledAt: {
                        lte: now,
                    },
                },
                include: {
                    user: {
                        include: {
                            socialMediaAccounts: true,
                        },
                    },
                },
                take: 10,
            });
            for (const post of postsToPublish) {
                try {
                    await this.publishPost(post);
                }
                catch (error) {
                    const msg = error instanceof Error ? error.message : String(error);
                    this.logger.error(`Failed to publish post ${post.id}: ${msg}`);
                    await this.prisma.socialPost.update({
                        where: { id: post.id },
                        data: { status: 'FAILED' },
                    });
                }
            }
            if (postsToPublish.length > 0) {
                this.logger.log(`Published ${postsToPublish.length} scheduled posts`);
            }
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            this.logger.error(`Error in publishScheduledPosts: ${msg}`);
        }
    }
    async publishPost(post) {
        const account = post.user.socialMediaAccounts?.find((acc) => acc.platform === post.platform && acc.isActive);
        if (!account) {
            throw new Error(`No active ${post.platform} account found for user`);
        }
        await this.simulatePublish(post, account);
        await this.prisma.socialPost.update({
            where: { id: post.id },
            data: {
                status: 'PUBLISHED',
                postedAt: new Date(),
                platformPostId: `mock_${Date.now()}`,
            },
        });
        this.logger.log(`Published post ${post.id} to ${post.platform}`);
    }
    async simulatePublish(post, account) {
        await new Promise(resolve => setTimeout(resolve, 100));
        this.logger.log(`Simulated publish to ${post.platform}`);
    }
    getPlatformGuidelines(platform) {
        const guidelines = {
            TWITTER: {
                charLimit: 280,
                bestPractices: 'Concise, use hashtags (1-2), tag relevant accounts, use threads for longer content',
            },
            INSTAGRAM: {
                charLimit: 2200,
                bestPractices: 'Visual-first, storytelling, 5-10 hashtags, ask questions, use first comment for additional hashtags',
            },
            LINKEDIN: {
                charLimit: 3000,
                bestPractices: 'Professional, value-driven, insights, industry trends, 3-5 hashtags, engage with comments',
            },
            FACEBOOK: {
                charLimit: 63206,
                bestPractices: 'Engaging, conversational, mix of content types, ask questions, create discussions',
            },
            TIKTOK: {
                charLimit: 150,
                bestPractices: 'Trending, entertaining, use trending sounds/hashtags, clear hook in first 3 seconds',
            },
        };
        return guidelines[platform] || guidelines.INSTAGRAM;
    }
    generateMockContent(request) {
        const content = `🚀 Exciting insights on ${request.topic}!\n\n${request.tone === 'professional' ? 'In today\'s rapidly evolving landscape,' : 'Let me share something cool with you -'} ${request.topic} is transforming the way we work and live.\n\n${request.callToAction || 'What are your thoughts?'} 💭`;
        return { content };
    }
    generateMockHashtags(topic) {
        const words = topic.toLowerCase().split(' ');
        const baseHashtags = words.map(w => w.replace(/[^a-z0-9]/g, ''));
        return [
            ...baseHashtags,
            'trending',
            'viral',
            'socialmedia',
            'marketing',
            'growth',
            'business',
            'entrepreneur',
            'success',
        ].slice(0, 10);
    }
    generateRelatedHashtags(hashtag) {
        const base = hashtag.replace('#', '');
        return [
            `${base}tips`,
            `${base}marketing`,
            `${base}strategy`,
            `${base}growth`,
            `${base}success`,
        ].slice(0, 3);
    }
    getDayName(day) {
        const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        return days[day];
    }
};
exports.SocialAutomationService = SocialAutomationService;
__decorate([
    (0, schedule_1.Cron)(schedule_1.CronExpression.EVERY_5_MINUTES),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], SocialAutomationService.prototype, "publishScheduledPosts", null);
exports.SocialAutomationService = SocialAutomationService = SocialAutomationService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService,
        prisma_service_1.PrismaService])
], SocialAutomationService);
//# sourceMappingURL=social-automation.service.js.map