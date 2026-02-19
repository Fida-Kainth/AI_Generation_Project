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
var InstagramService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.InstagramService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
let InstagramService = InstagramService_1 = class InstagramService {
    constructor(config) {
        this.config = config;
        this.logger = new common_1.Logger(InstagramService_1.name);
        this.graphVersion = this.config.get('FACEBOOK_GRAPH_VERSION') ?? 'v18.0';
        this.graphBaseUrl =
            this.config.get('FACEBOOK_GRAPH_BASE_URL') ?? 'https://graph.facebook.com';
    }
    async publishPost(accessToken, instagramBusinessAccountId, payload) {
        if (!payload.imageUrl && !payload.videoUrl) {
            throw new Error('Instagram post requires imageUrl or videoUrl');
        }
        const createEndpoint = `${this.graphBaseUrl}/${this.graphVersion}/${instagramBusinessAccountId}/media`;
        const formData = {
            caption: payload.caption,
            access_token: accessToken,
        };
        if (payload.imageUrl) {
            formData.image_url = payload.imageUrl;
        }
        if (payload.videoUrl) {
            formData.video_url = payload.videoUrl;
        }
        if (payload.scheduledPublishTime) {
            formData.publish_at = Math.floor(payload.scheduledPublishTime.getTime() / 1000).toString();
        }
        const creationResponse = await fetch(createEndpoint, {
            method: 'POST',
            body: new URLSearchParams(formData),
        });
        if (!creationResponse.ok) {
            const errorText = await creationResponse.text();
            this.logger.error(`Instagram media creation failed: ${errorText}`);
            throw new Error(`Instagram media creation failed with status ${creationResponse.status}`);
        }
        const creationData = await creationResponse.json();
        const creationId = creationData?.id;
        if (!creationId) {
            throw new Error('Instagram media creation did not return an id');
        }
        const publishEndpoint = `${this.graphBaseUrl}/${this.graphVersion}/${instagramBusinessAccountId}/media_publish`;
        const publishResponse = await fetch(publishEndpoint, {
            method: 'POST',
            body: new URLSearchParams({
                creation_id: creationId,
                access_token: accessToken,
            }),
        });
        if (!publishResponse.ok) {
            const errorText = await publishResponse.text();
            this.logger.error(`Instagram publish failed: ${errorText}`);
            throw new Error(`Instagram publish failed with status ${publishResponse.status}`);
        }
        const result = await publishResponse.json();
        this.logger.log(`Instagram post published successfully: ${result?.id ?? creationId}`);
        return result;
    }
    async searchPostsByKeyword(keyword, maxResults = 50) {
        try {
            const accessToken = this.config.get('INSTAGRAM_ACCESS_TOKEN');
            const accountId = this.config.get('INSTAGRAM_BUSINESS_ACCOUNT_ID');
            if (!accessToken || !accountId) {
                this.logger.warn('Instagram credentials not configured');
                return [];
            }
            const posts = await this.getAccountMedia(accessToken, accountId, maxResults);
            return posts.filter(post => post.caption && post.caption.toLowerCase().includes(keyword.toLowerCase()));
        }
        catch (error) {
            this.logger.error(`Error searching Instagram posts: ${error}`);
            return [];
        }
    }
    getAccessToken(accessToken) {
        const token = accessToken || this.config.get('INSTAGRAM_ACCESS_TOKEN');
        if (!token) {
            throw new Error('Instagram access token is required. Set INSTAGRAM_ACCESS_TOKEN in .env file or provide it as parameter.');
        }
        return token;
    }
    async searchHashtags(keyword, accessToken, options = {}) {
        try {
            const token = this.getAccessToken(accessToken);
            const maxResults = options.maxResults || 20;
            this.logger.log(`Searching Instagram for keyword: ${keyword}`);
            const cleanKeyword = keyword.replace('#', '').trim();
            return this.searchHashtagMedia(token, cleanKeyword, maxResults, options.instagramBusinessAccountId);
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            this.logger.error(`Failed to search Instagram hashtags: ${msg}`);
            throw error;
        }
    }
    async searchHashtagMedia(accessToken, hashtag, maxResults, businessAccountId) {
        try {
            const hashtagId = await this.getHashtagId(accessToken, hashtag);
            if (!hashtagId) {
                this.logger.warn(`Hashtag ${hashtag} not found, trying alternative search`);
                return this.searchMediaByKeyword(accessToken, hashtag, maxResults);
            }
            const endpoint = `${this.graphBaseUrl}/${this.graphVersion}/${hashtagId}/recent_media`;
            const params = new URLSearchParams({
                access_token: accessToken,
                fields: 'id,caption,media_type,media_url,permalink,thumbnail_url,timestamp,like_count,comments_count,username',
                limit: Math.min(maxResults, 100).toString(),
            });
            const response = await fetch(`${endpoint}?${params}`);
            if (!response.ok) {
                const errorText = await response.text();
                this.logger.warn(`Instagram hashtag media fetch failed: ${errorText}`);
                return this.searchMediaByKeyword(accessToken, hashtag, maxResults);
            }
            const data = await response.json();
            const posts = data.data || [];
            const mappedPosts = posts.map((post) => {
                let permalink = post.permalink;
                if (!permalink || !permalink.startsWith('http')) {
                    permalink = this.constructInstagramUrl(post.id);
                }
                return {
                    id: post.id,
                    caption: post.caption || '',
                    mediaUrl: post.media_url || post.thumbnail_url || '',
                    permalink: permalink,
                    createdTime: post.timestamp ? new Date(post.timestamp) : new Date(),
                    metrics: {
                        likes: post.like_count || 0,
                        comments: post.comments_count || 0,
                    },
                    author: {
                        username: post.username || 'unknown',
                    },
                    mediaType: post.media_type || 'IMAGE',
                };
            });
            this.logger.log(`Successfully mapped ${mappedPosts.length} Instagram posts from hashtag with permalinks`);
            return mappedPosts;
        }
        catch (error) {
            this.logger.warn(`Hashtag media search failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
            return this.searchMediaByKeyword(accessToken, hashtag, maxResults);
        }
    }
    async getHashtagId(accessToken, hashtag) {
        try {
            const endpoint = `${this.graphBaseUrl}/${this.graphVersion}/ig_hashtag_search`;
            const params = new URLSearchParams({
                access_token: accessToken,
                user_id: 'me',
                q: hashtag,
            });
            const response = await fetch(`${endpoint}?${params}`);
            if (!response.ok) {
                return null;
            }
            const data = await response.json();
            if (data.data && data.data.length > 0) {
                return data.data[0].id;
            }
            return null;
        }
        catch (error) {
            this.logger.warn(`Failed to get hashtag ID: ${error instanceof Error ? error.message : 'Unknown error'}`);
            return null;
        }
    }
    async searchMediaByKeyword(accessToken, keyword, maxResults) {
        try {
            const accounts = await this.searchAccounts(accessToken, keyword, 5);
            if (accounts.length === 0) {
                this.logger.warn(`No Instagram accounts found for keyword: ${keyword}`);
                return [];
            }
            const allPosts = [];
            for (const account of accounts) {
                try {
                    const media = await this.getAccountMedia(accessToken, account.id, maxResults);
                    const filteredMedia = media.filter((post) => {
                        const caption = (post.caption || '').toLowerCase();
                        return caption.includes(keyword.toLowerCase());
                    });
                    allPosts.push(...filteredMedia);
                    if (allPosts.length >= maxResults) {
                        break;
                    }
                }
                catch (error) {
                    this.logger.warn(`Failed to get media from account ${account.id}: ${error instanceof Error ? error.message : 'Unknown error'}`);
                    continue;
                }
            }
            return allPosts.slice(0, maxResults);
        }
        catch (error) {
            this.logger.error(`Failed to search media by keyword: ${error instanceof Error ? error.message : 'Unknown error'}`);
            return [];
        }
    }
    async searchAccounts(accessToken, query, maxResults = 5) {
        try {
            const endpoint = `${this.graphBaseUrl}/${this.graphVersion}/search`;
            const params = new URLSearchParams({
                access_token: accessToken,
                type: 'ig_hashtag',
                q: query,
                limit: Math.min(maxResults, 25).toString(),
            });
            const response = await fetch(`${endpoint}?${params}`);
            if (!response.ok) {
                return [];
            }
            const data = await response.json();
            return data.data || [];
        }
        catch (error) {
            this.logger.warn(`Failed to search accounts: ${error instanceof Error ? error.message : 'Unknown error'}`);
            return [];
        }
    }
    async getAccountMedia(accessToken, accountId, maxResults) {
        try {
            const endpoint = `${this.graphBaseUrl}/${this.graphVersion}/${accountId}/media`;
            const params = new URLSearchParams({
                access_token: accessToken,
                fields: 'id,caption,media_type,media_url,permalink,thumbnail_url,timestamp,like_count,comments_count,username',
                limit: Math.min(maxResults, 100).toString(),
            });
            const response = await fetch(`${endpoint}?${params}`);
            if (!response.ok) {
                return [];
            }
            const data = await response.json();
            const posts = data.data || [];
            return posts.map((post) => ({
                id: post.id,
                caption: post.caption || '',
                mediaUrl: post.media_url || post.thumbnail_url || '',
                permalink: post.permalink || this.constructInstagramUrl(post.id),
                createdTime: post.timestamp ? new Date(post.timestamp) : new Date(),
                metrics: {
                    likes: post.like_count || 0,
                    comments: post.comments_count || 0,
                },
                author: {
                    username: post.username || 'unknown',
                },
                mediaType: post.media_type || 'IMAGE',
            }));
        }
        catch (error) {
            this.logger.warn(`Failed to get account media: ${error instanceof Error ? error.message : 'Unknown error'}`);
            return [];
        }
    }
    async searchPosts(query, accessToken, options = {}) {
        try {
            const token = this.getAccessToken(accessToken);
            const maxResults = options.maxResults || 20;
            this.logger.log(`Searching Instagram posts for query: ${query}`);
            const hashtags = query.match(/#(\w+)/g) || [];
            if (hashtags.length > 0) {
                const hashtag = hashtags[0].replace('#', '');
                return this.searchHashtagMedia(token, hashtag, maxResults, options.instagramBusinessAccountId);
            }
            return this.searchMediaByKeyword(token, query, maxResults);
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            this.logger.error(`Failed to search Instagram posts: ${msg}`);
            throw error;
        }
    }
    async getPostComments(postId, accessToken, options = {}) {
        try {
            const token = this.getAccessToken(accessToken);
            const maxResults = options.maxResults || 100;
            this.logger.log(`Fetching comments for Instagram post: ${postId}`);
            const endpoint = `${this.graphBaseUrl}/${this.graphVersion}/${postId}/comments`;
            const params = new URLSearchParams({
                access_token: token,
                fields: 'id,text,timestamp,username,like_count',
                limit: Math.min(maxResults, 100).toString(),
            });
            const response = await fetch(`${endpoint}?${params}`);
            if (!response.ok) {
                const errorText = await response.text();
                this.logger.error(`Instagram comments fetch failed: ${errorText}`);
                throw new Error(`Instagram API error: ${response.status}`);
            }
            const data = await response.json();
            const comments = data.data || [];
            return comments.map((comment) => ({
                id: comment.id,
                message: comment.text || '',
                author: {
                    username: comment.username || 'Unknown',
                },
                createdTime: comment.timestamp ? new Date(comment.timestamp) : new Date(),
                likeCount: comment.like_count || 0,
            }));
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            this.logger.error(`Failed to fetch Instagram comments: ${msg}`);
            throw error;
        }
    }
    constructInstagramUrl(postId) {
        if (!postId) {
            return 'https://www.instagram.com';
        }
        return `https://www.instagram.com/p/${postId}/`;
    }
    extractHashtags(text) {
        const hashtagRegex = /#(\w+)/g;
        const matches = text.match(hashtagRegex) || [];
        return matches.map(tag => tag.substring(1));
    }
    async postComment(accessToken, mediaId, text) {
        try {
            const endpoint = `${this.graphBaseUrl}/${this.graphVersion}/${mediaId}/comments`;
            const response = await fetch(endpoint, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    message: text,
                    access_token: accessToken,
                }),
            });
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(`Instagram API error: ${errorData.error?.message || response.statusText}`);
            }
            const data = await response.json();
            return { id: data.id };
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            this.logger.error(`Failed to post Instagram comment: ${msg}`);
            throw error;
        }
    }
    async replyToComment(accessToken, commentId, text) {
        try {
            const endpoint = `${this.graphBaseUrl}/${this.graphVersion}/${commentId}/replies`;
            const response = await fetch(endpoint, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    message: text,
                    access_token: accessToken,
                }),
            });
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(`Instagram API error: ${errorData.error?.message || response.statusText}`);
            }
            const data = await response.json();
            return { id: data.id };
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            this.logger.error(`Failed to reply to Instagram comment: ${msg}`);
            throw error;
        }
    }
};
exports.InstagramService = InstagramService;
exports.InstagramService = InstagramService = InstagramService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], InstagramService);
//# sourceMappingURL=instagram.service.js.map