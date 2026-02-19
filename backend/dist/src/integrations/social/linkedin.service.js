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
var LinkedInService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.LinkedInService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
let LinkedInService = LinkedInService_1 = class LinkedInService {
    constructor(config) {
        this.config = config;
        this.logger = new common_1.Logger(LinkedInService_1.name);
        this.apiBase = this.config.get('LINKEDIN_API_BASE') ?? 'https://api.linkedin.com';
    }
    async publishPost(accessToken, payload) {
        const endpoint = `${this.apiBase}/v2/ugcPosts`;
        const body = {
            author: payload.authorUrn,
            lifecycleState: 'PUBLISHED',
            specificContent: {
                'com.linkedin.ugc.ShareContent': {
                    shareCommentary: {
                        text: payload.text,
                    },
                    shareMediaCategory: payload.media && payload.media.length > 0 ? 'ARTICLE' : 'NONE',
                    media: payload.media?.map((item) => ({
                        status: item.status ?? 'READY',
                        description: item.description ? { text: item.description } : undefined,
                        originalUrl: item.media,
                        title: item.title ? { text: item.title } : undefined,
                    })),
                },
            },
            visibility: {
                'com.linkedin.ugc.MemberNetworkVisibility': payload.visibility ?? 'PUBLIC',
            },
        };
        const response = await fetch(endpoint, {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${accessToken}`,
                'X-Restli-Protocol-Version': '2.0.0',
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(body),
        });
        if (!response.ok) {
            const errorText = await response.text();
            this.logger.error(`LinkedIn publish failed: ${errorText}`);
            throw new Error(`LinkedIn publish failed with status ${response.status}`);
        }
        const result = await response.json();
        this.logger.log(`LinkedIn post published successfully: ${result?.id ?? 'unknown id'}`);
        return result;
    }
    async sendMessage(accessToken, payload) {
        const endpoint = `${this.apiBase}/v2/messages`;
        const body = {
            recipients: {
                values: payload.recipients.map((urn) => ({ person: urn.startsWith('urn:') ? urn : `urn:li:person:${urn}` })),
            },
            subject: payload.subject ?? 'Message from AI Marketing Agency',
            body: payload.text,
        };
        const response = await fetch(endpoint, {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${accessToken}`,
                'X-Restli-Protocol-Version': '2.0.0',
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(body),
        });
        if (!response.ok) {
            const errorText = await response.text();
            this.logger.error(`LinkedIn message failed: ${errorText}`);
            throw new Error(`LinkedIn message failed with status ${response.status}`);
        }
        const result = await response.json();
        this.logger.log(`LinkedIn message sent successfully.`);
        return result;
    }
    async searchHashtags(keyword, accessToken, options = {}) {
        try {
            this.logger.log(`Searching LinkedIn for keyword: ${keyword}`);
            return this.searchMockHashtags(keyword, options);
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            this.logger.error(`Failed to search LinkedIn hashtags: ${msg}`);
            throw error;
        }
    }
    searchMockHashtags(keyword, options) {
        const posts = [];
        const maxResults = options.maxResults || 20;
        for (let i = 0; i < maxResults; i++) {
            posts.push({
                id: `linkedin_${Date.now()}_${i}`,
                text: `Professional insights about ${keyword}. #${keyword} #business #professional`,
                author: {
                    id: `user_${i}`,
                    name: `LinkedIn User ${i}`,
                    headline: `Professional in ${keyword} industry`,
                },
                metrics: {
                    likes: Math.floor(Math.random() * 5000) + 50,
                    comments: Math.floor(Math.random() * 500) + 10,
                    shares: Math.floor(Math.random() * 200) + 5,
                },
                postedAt: new Date(Date.now() - i * 30 * 60 * 1000),
                permalink: `https://linkedin.com/posts/mock_${i}`,
            });
        }
        return posts;
    }
    async searchPosts(accessToken, keyword, options = {}) {
        try {
            this.logger.log(`Searching LinkedIn posts for keyword: ${keyword}`);
            return this.searchMockHashtags(keyword, options).map(post => ({
                id: post.id,
                commentary: post.text,
                text: post.text,
                author: post.author,
                createdAt: post.postedAt,
                shareUrl: post.permalink,
                profileUrl: `https://linkedin.com/in/mock_${post.author.id}`,
            }));
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            this.logger.error(`Failed to search LinkedIn posts: ${msg}`);
            throw error;
        }
    }
    async postComment(accessToken, postId, text) {
        try {
            const endpoint = `${this.apiBase}/v2/socialActions/${postId}/comments`;
            const body = {
                actor: 'urn:li:person:me',
                message: {
                    text,
                },
            };
            const response = await fetch(endpoint, {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                    'X-Restli-Protocol-Version': '2.0.0',
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(body),
            });
            if (!response.ok) {
                const errorText = await response.text();
                this.logger.error(`LinkedIn comment failed: ${errorText}`);
                this.logger.log(`Mock: Commenting on LinkedIn post ${postId} with: ${text}`);
                return { id: `comment_mock_${Date.now()}` };
            }
            const result = await response.json();
            this.logger.log(`LinkedIn comment posted successfully: ${result?.id ?? 'unknown id'}`);
            return { id: result?.id ?? `comment_mock_${Date.now()}` };
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            this.logger.error(`Failed to post LinkedIn comment: ${msg}`);
            this.logger.log(`Mock: Commenting on LinkedIn post ${postId} with: ${text}`);
            return { id: `comment_mock_${Date.now()}` };
        }
    }
};
exports.LinkedInService = LinkedInService;
exports.LinkedInService = LinkedInService = LinkedInService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], LinkedInService);
//# sourceMappingURL=linkedin.service.js.map