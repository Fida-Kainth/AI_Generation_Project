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
var FacebookService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.FacebookService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
let FacebookService = FacebookService_1 = class FacebookService {
    constructor(config) {
        this.config = config;
        this.logger = new common_1.Logger(FacebookService_1.name);
        this.graphVersion = this.config.get('FACEBOOK_GRAPH_VERSION') ?? 'v18.0';
        this.graphBaseUrl =
            this.config.get('FACEBOOK_GRAPH_BASE_URL') ?? 'https://graph.facebook.com';
    }
    async publishPagePost(accessToken, pageId, payload) {
        if (payload.imageUrl) {
            return this.publishPhoto(accessToken, pageId, payload);
        }
        const endpoint = `${this.graphBaseUrl}/${this.graphVersion}/${pageId}/feed`;
        const body = new URLSearchParams({
            message: payload.message,
            access_token: accessToken,
        });
        if (payload.link) {
            body.append('link', payload.link);
        }
        if (payload.scheduledPublishTime) {
            body.append('scheduled_publish_time', Math.floor(payload.scheduledPublishTime.getTime() / 1000).toString());
            body.append('published', 'false');
        }
        const response = await fetch(endpoint, {
            method: 'POST',
            body,
        });
        if (!response.ok) {
            const errorText = await response.text();
            this.logger.error(`Facebook post failed: ${errorText}`);
            throw new Error(`Facebook post failed with status ${response.status}`);
        }
        const result = await response.json();
        this.logger.log(`Facebook post created successfully: ${result?.id ?? 'unknown id'}`);
        return result;
    }
    async publishPhoto(accessToken, pageId, payload) {
        const endpoint = `${this.graphBaseUrl}/${this.graphVersion}/${pageId}/photos`;
        const body = new URLSearchParams({
            caption: payload.message,
            url: payload.imageUrl,
            access_token: accessToken,
        });
        if (payload.scheduledPublishTime) {
            body.append('scheduled_publish_time', Math.floor(payload.scheduledPublishTime.getTime() / 1000).toString());
            body.append('published', 'false');
        }
        const response = await fetch(endpoint, {
            method: 'POST',
            body,
        });
        if (!response.ok) {
            const errorText = await response.text();
            this.logger.error(`Facebook photo publish failed: ${errorText}`);
            throw new Error(`Facebook photo publish failed with status ${response.status}`);
        }
        const result = await response.json();
        this.logger.log(`Facebook photo post created successfully: ${result?.post_id ?? 'unknown id'}`);
        return result;
    }
    getAccessToken(accessToken) {
        const token = accessToken || this.config.get('FACEBOOK_ACCESS_TOKEN');
        if (!token) {
            throw new Error('Facebook access token is required. Set FACEBOOK_ACCESS_TOKEN in .env file or provide it as parameter.');
        }
        return token;
    }
    async searchPosts(query, accessToken, options = {}) {
        try {
            const token = this.getAccessToken(accessToken);
            const maxResults = options.maxResults || 20;
            this.logger.log(`Searching Facebook posts for query: ${query}`);
            if (options.pageId) {
                return this.searchPagePosts(token, options.pageId, query, maxResults);
            }
            return this.searchPublicPosts(token, query, maxResults);
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            this.logger.error(`Failed to search Facebook posts: ${msg}`);
            throw error;
        }
    }
    async searchPagePosts(accessToken, pageId, query, maxResults) {
        const endpoint = `${this.graphBaseUrl}/${this.graphVersion}/${pageId}/posts`;
        const params = new URLSearchParams({
            access_token: accessToken,
            fields: 'id,message,created_time,permalink_url,attachments{media{image{src}}},shares,reactions.summary(true),comments.summary(true)',
            limit: Math.min(maxResults, 100).toString(),
        });
        const response = await fetch(`${endpoint}?${params}`);
        if (!response.ok) {
            const errorText = await response.text();
            this.logger.error(`Facebook page posts fetch failed: ${errorText}`);
            throw new Error(`Facebook API error: ${response.status}`);
        }
        const data = await response.json();
        const posts = data.data || [];
        const keywords = query.toLowerCase().split(/\s+/);
        const filteredPosts = posts
            .filter((post) => {
            const message = (post.message || '').toLowerCase();
            return keywords.some(keyword => message.includes(keyword));
        })
            .slice(0, maxResults);
        const mappedPosts = filteredPosts.map((post) => {
            let permalink = post.permalink_url;
            if (!permalink || !permalink.startsWith('http')) {
                permalink = this.constructFacebookUrl(post.id);
            }
            return {
                id: post.id,
                message: post.message || '',
                permalink: permalink,
                createdTime: post.created_time ? new Date(post.created_time) : new Date(),
                metrics: {
                    likes: post.reactions?.summary?.total_count || 0,
                    comments: post.comments?.summary?.total_count || 0,
                    shares: post.shares?.count || 0,
                },
                mediaUrl: post.attachments?.data?.[0]?.media?.image?.src,
            };
        });
        this.logger.log(`Successfully mapped ${mappedPosts.length} Facebook posts with permalinks`);
        return mappedPosts;
    }
    async searchPublicPosts(accessToken, query, maxResults) {
        try {
            this.logger.log(`Searching public Facebook posts for query: "${query}"`);
            const keywords = query.toLowerCase().split(/\s+/).filter(k => k.length > 2);
            if (keywords.length === 0) {
                this.logger.warn('No valid keywords for search');
                return [];
            }
            this.logger.log(`Searching for Facebook pages matching query: "${query}"`);
            const pages = await this.searchPages(accessToken, query, 5);
            this.logger.log(`Found ${pages.length} Facebook pages for query: "${query}"`);
            if (pages.length === 0) {
                this.logger.warn(`No pages found for query: ${query}. Trying hashtag search as fallback.`);
                if (query.includes('#')) {
                    const hashtag = query.match(/#(\w+)/)?.[1];
                    if (hashtag) {
                        this.logger.log(`Trying hashtag search for: #${hashtag}`);
                        return this.searchHashtagPosts(accessToken, hashtag, maxResults);
                    }
                }
                this.logger.warn(`No posts found for query: ${query}`);
                return [];
            }
            const allPosts = [];
            for (const page of pages) {
                try {
                    this.logger.log(`Fetching posts from page: ${page.name || page.id}`);
                    const pagePosts = await this.searchPagePosts(accessToken, page.id, query, maxResults);
                    this.logger.log(`Retrieved ${pagePosts.length} posts from page: ${page.name || page.id}`);
                    const filteredPosts = pagePosts.filter((post) => {
                        const message = (post.message || '').toLowerCase();
                        return keywords.some(keyword => message.includes(keyword));
                    });
                    allPosts.push(...filteredPosts);
                    if (allPosts.length >= maxResults) {
                        break;
                    }
                }
                catch (error) {
                    const errorMsg = error instanceof Error ? error.message : 'Unknown error';
                    this.logger.warn(`Failed to get posts from page ${page.id}: ${errorMsg}`);
                    continue;
                }
            }
            this.logger.log(`Total posts found: ${allPosts.length} for query: "${query}"`);
            return allPosts.slice(0, maxResults);
        }
        catch (error) {
            const errorMsg = error instanceof Error ? error.message : 'Unknown error';
            const errorStack = error instanceof Error ? error.stack : '';
            this.logger.error(`Failed to search public posts for query "${query}": ${errorMsg}`, errorStack);
            if (query.includes('#')) {
                const hashtag = query.match(/#(\w+)/)?.[1];
                if (hashtag) {
                    this.logger.log(`Trying hashtag search fallback for: #${hashtag}`);
                    try {
                        return this.searchHashtagPosts(accessToken, hashtag, maxResults);
                    }
                    catch (fallbackError) {
                        this.logger.error(`Hashtag search fallback also failed: ${fallbackError instanceof Error ? fallbackError.message : 'Unknown error'}`);
                    }
                }
            }
            return [];
        }
    }
    async searchPages(accessToken, query, maxResults = 5) {
        try {
            const endpoint = `${this.graphBaseUrl}/${this.graphVersion}/search`;
            const params = new URLSearchParams({
                access_token: accessToken,
                type: 'page',
                q: query,
                fields: 'id,name,username,category',
                limit: Math.min(maxResults, 25).toString(),
            });
            const response = await fetch(`${endpoint}?${params}`);
            if (!response.ok) {
                const errorText = await response.text();
                this.logger.warn(`Facebook page search failed: ${errorText}`);
                return [];
            }
            const data = await response.json();
            return data.data || [];
        }
        catch (error) {
            this.logger.warn(`Failed to search pages: ${error instanceof Error ? error.message : 'Unknown error'}`);
            return [];
        }
    }
    async searchPostsByKeyword(keyword, maxResults = 50) {
        try {
            const accessToken = this.config.get('FACEBOOK_ACCESS_TOKEN');
            const pageId = this.config.get('FACEBOOK_PAGE_ID');
            if (!accessToken || !pageId) {
                this.logger.warn('Facebook credentials not configured');
                return [];
            }
            const posts = await this.getPagePosts(accessToken, pageId, maxResults);
            return posts.filter(post => post.message && post.message.toLowerCase().includes(keyword.toLowerCase()));
        }
        catch (error) {
            this.logger.error(`Error searching Facebook posts: ${error}`);
            return [];
        }
    }
    async getPagePosts(accessToken, pageId, maxResults) {
        const endpoint = `${this.graphBaseUrl}/${this.graphVersion}/${pageId}/posts`;
        const params = new URLSearchParams({
            access_token: accessToken,
            fields: 'id,message,created_time,permalink_url,attachments{media{image{src}}},shares,reactions.summary(true),comments.summary(true)',
            limit: Math.min(maxResults, 100).toString(),
        });
        const response = await fetch(`${endpoint}?${params}`);
        if (!response.ok) {
            const errorText = await response.text();
            this.logger.warn(`Failed to get page posts: ${errorText}`);
            return [];
        }
        const data = await response.json();
        const posts = data.data || [];
        const mappedPosts = posts.map((post) => {
            let permalink = post.permalink_url;
            if (!permalink || !permalink.startsWith('http')) {
                permalink = this.constructFacebookUrl(post.id);
            }
            return {
                id: post.id,
                message: post.message || '',
                permalink: permalink,
                createdTime: post.created_time ? new Date(post.created_time) : new Date(),
                metrics: {
                    likes: post.reactions?.summary?.total_count || 0,
                    comments: post.comments?.summary?.total_count || 0,
                    shares: post.shares?.count || 0,
                },
                mediaUrl: post.attachments?.data?.[0]?.media?.image?.src,
            };
        });
        this.logger.log(`Successfully mapped ${mappedPosts.length} Facebook posts from page with permalinks`);
        return mappedPosts;
    }
    async searchHashtags(keyword, accessToken, options = {}) {
        try {
            this.logger.log(`Searching Facebook for keyword: ${keyword}`);
            if (options.pageId) {
                return this.searchPosts(keyword, accessToken, options);
            }
            if (keyword.startsWith('#')) {
                return this.searchHashtagPosts(this.getAccessToken(accessToken), keyword.substring(1), options.maxResults || 20);
            }
            return this.searchPosts(keyword, accessToken, options);
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            this.logger.error(`Failed to search Facebook hashtags: ${msg}`);
            return [];
        }
    }
    async searchHashtagPosts(accessToken, hashtag, maxResults) {
        const cleanHashtag = hashtag.replace('#', '').trim();
        try {
            const pages = await this.searchPages(accessToken, `#${cleanHashtag}`, 10);
            if (pages.length > 0) {
                const allPosts = [];
                for (const page of pages) {
                    try {
                        const pagePosts = await this.getPagePosts(accessToken, page.id, maxResults);
                        const hashtagPosts = pagePosts.filter((post) => {
                            const message = (post.message || '').toLowerCase();
                            return message.includes(`#${cleanHashtag}`) || message.includes(cleanHashtag);
                        });
                        allPosts.push(...hashtagPosts);
                        if (allPosts.length >= maxResults) {
                            break;
                        }
                    }
                    catch (error) {
                        continue;
                    }
                }
                if (allPosts.length > 0) {
                    return allPosts.slice(0, maxResults);
                }
            }
        }
        catch (error) {
            this.logger.warn(`Hashtag page search failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
        try {
            const pages = await this.searchPages(accessToken, cleanHashtag, 10);
            const allPosts = [];
            for (const page of pages) {
                try {
                    const pagePosts = await this.getPagePosts(accessToken, page.id, maxResults);
                    const hashtagPosts = pagePosts.filter((post) => {
                        const message = (post.message || '').toLowerCase();
                        return message.includes(`#${cleanHashtag}`) || message.includes(cleanHashtag);
                    });
                    allPosts.push(...hashtagPosts);
                    if (allPosts.length >= maxResults) {
                        break;
                    }
                }
                catch (error) {
                    continue;
                }
            }
            if (allPosts.length > 0) {
                return allPosts.slice(0, maxResults);
            }
        }
        catch (error) {
            this.logger.warn(`Hashtag keyword search failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
        this.logger.warn(`No posts found for hashtag: #${cleanHashtag}`);
        return [];
    }
    async getPostComments(postId, accessToken, options = {}) {
        try {
            const token = this.getAccessToken(accessToken);
            const maxResults = options.maxResults || 100;
            this.logger.log(`Fetching comments for Facebook post: ${postId}`);
            const endpoint = `${this.graphBaseUrl}/${this.graphVersion}/${postId}/comments`;
            const params = new URLSearchParams({
                access_token: token,
                fields: 'id,message,created_time,from{id,name,picture},like_count,comment_count',
                limit: Math.min(maxResults, 100).toString(),
                order: 'chronological',
            });
            const response = await fetch(`${endpoint}?${params}`);
            if (!response.ok) {
                const errorText = await response.text();
                this.logger.error(`Facebook comments fetch failed: ${errorText}`);
                throw new Error(`Facebook API error: ${response.status}`);
            }
            const data = await response.json();
            const comments = data.data || [];
            return comments.map((comment) => ({
                id: comment.id,
                message: comment.message || '',
                author: {
                    id: comment.from?.id,
                    name: comment.from?.name || 'Unknown',
                    picture: comment.from?.picture?.data?.url,
                },
                createdTime: comment.created_time ? new Date(comment.created_time) : new Date(),
                likeCount: comment.like_count || 0,
                replyCount: comment.comment_count || 0,
            }));
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            this.logger.error(`Failed to fetch Facebook comments: ${msg}`);
            throw error;
        }
    }
    constructFacebookUrl(postId) {
        if (!postId) {
            return 'https://www.facebook.com';
        }
        if (postId.includes('_')) {
            const [pageId, actualPostId] = postId.split('_');
            return `https://www.facebook.com/${pageId}/posts/${actualPostId}`;
        }
        return `https://www.facebook.com/${postId}`;
    }
    extractHashtags(text) {
        const hashtagRegex = /#(\w+)/g;
        const matches = text.match(hashtagRegex) || [];
        return matches.map(tag => tag.substring(1));
    }
    extractHashtagsFromPosts(posts) {
        const allHashtags = new Set();
        posts.forEach(post => {
            if (post.message) {
                const hashtags = this.extractHashtags(post.message);
                hashtags.forEach(tag => allHashtags.add(tag.toLowerCase()));
            }
        });
        return Array.from(allHashtags);
    }
    async postComment(accessToken, postOrCommentId, message) {
        try {
            const endpoint = `${this.graphBaseUrl}/${this.graphVersion}/${postOrCommentId}/comments`;
            const response = await fetch(endpoint, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    message,
                    access_token: accessToken,
                }),
            });
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(`Facebook API error: ${errorData.error?.message || response.statusText}`);
            }
            const data = await response.json();
            return { id: data.id };
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            this.logger.error(`Failed to post Facebook comment: ${msg}`);
            throw error;
        }
    }
};
exports.FacebookService = FacebookService;
exports.FacebookService = FacebookService = FacebookService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], FacebookService);
//# sourceMappingURL=facebook.service.js.map