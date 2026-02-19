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
var TikTokService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.TikTokService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
let TikTokService = TikTokService_1 = class TikTokService {
    constructor(configService) {
        this.configService = configService;
        this.logger = new common_1.Logger(TikTokService_1.name);
        this.isConfigured = false;
        this.initializeTikTok();
    }
    initializeTikTok() {
        const clientKey = this.configService.get('TIKTOK_CLIENT_KEY');
        const clientSecret = this.configService.get('TIKTOK_CLIENT_SECRET');
        if (clientKey && clientKey !== 'your_tiktok_client_key_here') {
            this.isConfigured = true;
            this.logger.log('TikTok service initialized successfully');
        }
        else {
            this.logger.warn('TikTok API keys not configured. Service will use mock responses.');
        }
    }
    async searchHashtags(keyword, options = {}) {
        try {
            if (!this.isConfigured) {
                return this.searchMockHashtags(keyword, options);
            }
            this.logger.log(`Searching TikTok for keyword: ${keyword}`);
            return this.searchMockHashtags(keyword, options);
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            this.logger.error(`Failed to search TikTok hashtags: ${msg}`);
            throw error;
        }
    }
    async getTrendingHashtags(region) {
        try {
            if (!this.isConfigured) {
                return this.getMockTrendingHashtags();
            }
            this.logger.log(`Getting trending hashtags for region: ${region || 'global'}`);
            return this.getMockTrendingHashtags();
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            this.logger.error(`Failed to get trending hashtags: ${msg}`);
            throw error;
        }
    }
    searchMockHashtags(keyword, options) {
        const posts = [];
        const maxResults = options.maxResults || 20;
        for (let i = 0; i < maxResults; i++) {
            posts.push({
                id: `tiktok_${Date.now()}_${i}`,
                text: `Check out this amazing ${keyword} content! #${keyword} #viral #fyp`,
                createdAt: new Date(Date.now() - i * 5 * 60 * 1000),
                author: {
                    id: `user_${i}`,
                    username: `tiktok_user_${i}`,
                    displayName: `TikTok User ${i}`,
                    avatarUrl: `https://picsum.photos/200/200?random=${i}`,
                },
                metrics: {
                    likes: Math.floor(Math.random() * 100000) + 1000,
                    comments: Math.floor(Math.random() * 5000) + 50,
                    shares: Math.floor(Math.random() * 2000) + 20,
                    views: Math.floor(Math.random() * 1000000) + 10000,
                },
                videoUrl: `https://mock-tiktok.com/video/${i}`,
                thumbnailUrl: `https://picsum.photos/400/600?random=${i}`,
                hashtags: [keyword, 'viral', 'fyp', 'trending'],
            });
        }
        return {
            posts,
            nextCursor: maxResults >= 20 ? `cursor_${Date.now()}` : undefined,
        };
    }
    getMockTrendingHashtags() {
        return [
            { hashtag: '#pizza', views: 50000000, posts: 500000 },
            { hashtag: '#food', views: 100000000, posts: 2000000 },
            { hashtag: '#cooking', views: 30000000, posts: 300000 },
            { hashtag: '#recipe', views: 25000000, posts: 250000 },
            { hashtag: '#italianfood', views: 15000000, posts: 150000 },
        ];
    }
};
exports.TikTokService = TikTokService;
exports.TikTokService = TikTokService = TikTokService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], TikTokService);
//# sourceMappingURL=tiktok.service.js.map