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
var ImageGenerationService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ImageGenerationService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const openai_1 = require("openai");
let ImageGenerationService = ImageGenerationService_1 = class ImageGenerationService {
    constructor(configService) {
        this.configService = configService;
        this.logger = new common_1.Logger(ImageGenerationService_1.name);
        this.isConfigured = false;
        this.initializeOpenAI();
    }
    initializeOpenAI() {
        const apiKey = this.configService.get('OPENAI_API_KEY');
        if (apiKey) {
            this.openai = new openai_1.OpenAI({ apiKey });
            this.isConfigured = true;
            this.logger.log('OpenAI client initialized for image generation');
        }
        else {
            this.logger.warn('OpenAI API key not found. Image generation will use mock responses.');
        }
    }
    async generateImages(prompt, options = {}) {
        try {
            this.logger.log(`Generating images with prompt: ${prompt.substring(0, 50)}...`);
            if (!this.isConfigured || !this.openai) {
                this.logger.warn('OpenAI not configured - returning mock images. Set OPENAI_API_KEY in environment variables to generate real images.');
                return this.generateMockImages(prompt, options);
            }
            const { size = '1024x1024', quality = 'standard', style = 'vivid', n = 1, response_format = 'url', user, } = options;
            const requestedCount = Math.min(Math.max(n, 1), 10);
            const images = [];
            let totalTokensUsed = 0;
            let totalCost = 0;
            for (let i = 0; i < requestedCount; i++) {
                try {
                    this.logger.log(`Generating image ${i + 1} of ${requestedCount}...`);
                    const enhancedPrompt = this.enhanceImagePrompt(prompt);
                    const response = await this.openai.images.generate({
                        model: 'dall-e-3',
                        prompt: enhancedPrompt,
                        size: size,
                        quality: quality,
                        style: style,
                        n: 1,
                        response_format: response_format,
                        user,
                    });
                    if (response.data && response.data.length > 0) {
                        const image = response.data[0];
                        images.push({
                            url: image.url,
                            b64_json: image.b64_json,
                            revised_prompt: image.revised_prompt,
                        });
                        const tokensUsed = this.estimateTokens(prompt);
                        const cost = this.calculateImageCost(size, quality, 1);
                        totalTokensUsed += tokensUsed;
                        totalCost += cost;
                        if (i < requestedCount - 1) {
                            await new Promise(resolve => setTimeout(resolve, 1000));
                        }
                    }
                }
                catch (error) {
                    this.logger.error(`Failed to generate image ${i + 1}: ${error instanceof Error ? error.message : 'Unknown error'}`);
                }
            }
            const tokensUsed = totalTokensUsed;
            const cost = totalCost;
            return {
                images: images,
                tokensUsed,
                cost,
                metadata: {
                    model: 'dall-e-3',
                    size,
                    quality,
                    style,
                    prompt,
                    generatedAt: new Date(),
                    count: images.length,
                    requestedCount,
                },
            };
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            const stack = error instanceof Error ? error.stack : '';
            this.logger.error(`Failed to generate images: ${msg}`, stack);
            if (msg.includes('API key') || msg.includes('authentication') || msg.includes('401') || msg.includes('403')) {
                this.logger.error('OpenAI API authentication failed. Please check your OPENAI_API_KEY environment variable.');
            }
            this.logger.warn('Falling back to mock images due to API error');
            return this.generateMockImages(prompt, options);
        }
    }
    async createImageVariations(imageUrl, options = {}) {
        try {
            this.logger.log('Creating image variations');
            if (!this.isConfigured || !this.openai) {
                return this.generateMockVariations(imageUrl, options);
            }
            const { size = '1024x1024', n = 1, response_format = 'url', user, } = options;
            const response = await this.openai.images.createVariation({
                image: imageUrl,
                size: size,
                n: Math.min(n, 4),
                response_format: response_format,
                user,
            });
            const images = response.data?.map(img => ({
                url: img.url,
                b64_json: img.b64_json,
            })) || [];
            const tokensUsed = 0;
            const cost = this.calculateVariationCost(size, n);
            return {
                images,
                tokensUsed,
                cost,
                metadata: {
                    model: 'dall-e-2',
                    size,
                    quality: 'standard',
                    style: 'natural',
                    prompt: 'Image variation',
                    generatedAt: new Date(),
                },
            };
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            this.logger.error(`Failed to create image variations: ${msg}`);
            return this.generateMockVariations(imageUrl, options);
        }
    }
    async editImage(imageUrl, maskUrl, prompt, options = {}) {
        try {
            this.logger.log(`Editing image with prompt: ${prompt.substring(0, 50)}...`);
            if (!this.isConfigured || !this.openai) {
                return this.generateMockEdit(imageUrl, prompt, options);
            }
            const { size = '1024x1024', n = 1, response_format = 'url', user, } = options;
            const response = await this.openai.images.edit({
                image: imageUrl,
                mask: maskUrl,
                prompt,
                size: size,
                n: Math.min(n, 4),
                response_format: response_format,
                user,
            });
            const images = response.data?.map(img => ({
                url: img.url,
                b64_json: img.b64_json,
            })) || [];
            const tokensUsed = this.estimateTokens(prompt);
            const cost = this.calculateEditCost(size, n);
            return {
                images,
                tokensUsed,
                cost,
                metadata: {
                    model: 'dall-e-2',
                    size,
                    quality: 'standard',
                    style: 'natural',
                    prompt,
                    generatedAt: new Date(),
                },
            };
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            this.logger.error(`Failed to edit image: ${msg}`);
            return this.generateMockEdit(imageUrl, prompt, options);
        }
    }
    async generateMarketingImages(useCase, description, brandStyle, options = {}) {
        const prompts = {
            social_media: `Create an engaging social media post image for: ${description}. ${brandStyle ? `Brand style: ${brandStyle}` : ''} High quality, modern design, eye-catching colors, suitable for Instagram/Facebook.`,
            ad_banner: `Design a professional advertisement banner for: ${description}. ${brandStyle ? `Brand style: ${brandStyle}` : ''} Clean layout, compelling visuals, call-to-action ready, banner format.`,
            product_mockup: `Create a product mockup image for: ${description}. ${brandStyle ? `Brand style: ${brandStyle}` : ''} Professional product photography style, clean background, high quality.`,
            blog_header: `Design a blog header image for: ${description}. ${brandStyle ? `Brand style: ${brandStyle}` : ''} Modern, clean design, suitable for blog post header, professional look.`,
            email_banner: `Create an email banner image for: ${description}. ${brandStyle ? `Brand style: ${brandStyle}` : ''} Email-friendly design, clear and readable, professional appearance.`,
        };
        const prompt = prompts[useCase];
        return this.generateImages(prompt, options);
    }
    async generateStyledImages(prompt, style, options = {}) {
        const stylePrompts = {
            minimalist: `${prompt}. Minimalist design, clean lines, simple composition, muted colors.`,
            vintage: `${prompt}. Vintage style, retro aesthetic, aged look, classic design elements.`,
            modern: `${prompt}. Modern design, contemporary style, sleek and clean, current trends.`,
            corporate: `${prompt}. Corporate style, professional appearance, business-appropriate, clean and formal.`,
            creative: `${prompt}. Creative and artistic style, unique composition, bold colors, innovative design.`,
            photorealistic: `${prompt}. Photorealistic style, high detail, realistic lighting, professional photography quality.`,
        };
        const styledPrompt = stylePrompts[style];
        return this.generateImages(styledPrompt, options);
    }
    enhanceImagePrompt(prompt) {
        const lowerPrompt = prompt.toLowerCase().trim();
        if (lowerPrompt.includes('car') && lowerPrompt.includes('showroom') ||
            lowerPrompt.includes('showroom') && (lowerPrompt.includes('car') || lowerPrompt.includes('automotive') || lowerPrompt.includes('vehicle')) ||
            lowerPrompt.includes('automotive') && lowerPrompt.includes('showroom') ||
            lowerPrompt.includes('car dealership')) {
            return `Professional automotive car showroom interior showcasing luxury vehicles. Empty showroom floor with multiple cars on display, polished concrete or tile floors, bright modern lighting, glass windows, car showroom environment. Absolutely no people, no humans, no animals, no deer, no dogs, no cats, no living creatures. Only cars, vehicles, and showroom interior architecture. Professional automotive photography, photorealistic, high quality, commercial car dealership style.`;
        }
        if ((lowerPrompt.includes('car') || lowerPrompt.includes('automotive') || lowerPrompt.includes('vehicle')) && !lowerPrompt.includes('showroom')) {
            return `Professional automotive photography of cars and vehicles. Modern cars, luxury vehicles, automotive design. No people, no animals, no living creatures. Only vehicles and automotive elements. High quality, photorealistic style.`;
        }
        if (lowerPrompt.includes('restaurant') || lowerPrompt.includes('food') || lowerPrompt.includes('cafe') || lowerPrompt.includes('dining')) {
            return `Professional interior/exterior of a restaurant or dining establishment. Beautiful food presentation, clean environment, professional photography. ${prompt}`;
        }
        if (lowerPrompt.includes('retail') || lowerPrompt.includes('store') || lowerPrompt.includes('shop') || lowerPrompt.includes('boutique')) {
            return `Modern retail store interior or exterior. Clean, organized product displays, professional lighting, modern store design. ${prompt}`;
        }
        if (lowerPrompt.includes('office') || lowerPrompt.includes('workspace') || lowerPrompt.includes('business')) {
            return `Professional modern office or workspace interior. Clean, organized, professional environment, business setting. ${prompt}`;
        }
        if (lowerPrompt.includes('hotel') || lowerPrompt.includes('hospitality') || lowerPrompt.includes('resort')) {
            return `Luxury hotel or hospitality establishment interior or exterior. Elegant design, professional photography, hospitality environment. ${prompt}`;
        }
        const enhanced = `${prompt}. Professional, high-quality, accurate representation. Clear and specific subject matter with no ambiguity. Photorealistic style with proper lighting and composition.`;
        return enhanced;
    }
    calculateImageCost(size, quality, n) {
        const pricing = {
            '1024x1024': quality === 'hd' ? 0.08 : 0.04,
            '1792x1024': quality === 'hd' ? 0.12 : 0.08,
            '1024x1792': quality === 'hd' ? 0.12 : 0.08,
        };
        const pricePerImage = pricing[size] || 0.04;
        return pricePerImage * n;
    }
    calculateVariationCost(size, n) {
        const pricing = {
            '1024x1024': 0.02,
            '512x512': 0.018,
            '256x256': 0.016,
        };
        const pricePerImage = pricing[size] || 0.02;
        return pricePerImage * n;
    }
    calculateEditCost(size, n) {
        const pricing = {
            '1024x1024': 0.02,
            '512x512': 0.018,
            '256x256': 0.016,
        };
        const pricePerImage = pricing[size] || 0.02;
        return pricePerImage * n;
    }
    estimateTokens(prompt) {
        return Math.ceil(prompt.length / 4);
    }
    generateMockImages(prompt, options) {
        const { size = '1024x1024', quality = 'standard', style = 'vivid', n = 1 } = options;
        const mockImages = Array.from({ length: n }, (_, i) => ({
            url: `https://picsum.photos/1024/1024?random=${Date.now() + i}`,
            revised_prompt: `Mock image ${i + 1} for: ${prompt}`,
        }));
        return {
            images: mockImages,
            tokensUsed: this.estimateTokens(prompt),
            cost: this.calculateImageCost(size, quality, n),
            metadata: {
                model: 'dall-e-3-mock',
                size,
                quality,
                style,
                prompt,
                generatedAt: new Date(),
            },
        };
    }
    generateMockVariations(imageUrl, options) {
        const { size = '1024x1024', n = 1 } = options;
        const mockImages = Array.from({ length: n }, (_, i) => ({
            url: `https://picsum.photos/1024/1024?random=${Date.now() + i + 100}`,
        }));
        return {
            images: mockImages,
            tokensUsed: 0,
            cost: this.calculateVariationCost(size, n),
            metadata: {
                model: 'dall-e-2-mock',
                size,
                quality: 'standard',
                style: 'natural',
                prompt: 'Image variation',
                generatedAt: new Date(),
            },
        };
    }
    generateMockEdit(imageUrl, prompt, options) {
        const { size = '1024x1024', n = 1 } = options;
        const mockImages = Array.from({ length: n }, (_, i) => ({
            url: `https://picsum.photos/1024/1024?random=${Date.now() + i + 200}`,
        }));
        return {
            images: mockImages,
            tokensUsed: this.estimateTokens(prompt),
            cost: this.calculateEditCost(size, n),
            metadata: {
                model: 'dall-e-2-mock',
                size,
                quality: 'standard',
                style: 'natural',
                prompt,
                generatedAt: new Date(),
            },
        };
    }
};
exports.ImageGenerationService = ImageGenerationService;
exports.ImageGenerationService = ImageGenerationService = ImageGenerationService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], ImageGenerationService);
//# sourceMappingURL=image-generation.service.js.map