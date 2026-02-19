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
var DalleService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.DalleService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const openai_service_1 = require("../openai/openai.service");
let DalleService = DalleService_1 = class DalleService {
    constructor(configService, openaiService) {
        this.configService = configService;
        this.openaiService = openaiService;
        this.logger = new common_1.Logger(DalleService_1.name);
    }
    async generateImages(prompt, options = {}) {
        try {
            this.logger.log(`Generating images with prompt: ${prompt.substring(0, 50)}...`);
            const images = await this.openaiService.generateImage(prompt, options);
            return images.map(image => ({
                imageUrl: image.imageUrl,
                revisedPrompt: image.revisedPrompt,
                tokensUsed: image.tokensUsed,
                cost: image.cost,
                metadata: {
                    prompt,
                    options,
                    generatedAt: new Date(),
                    model: 'dall-e-3',
                },
            }));
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            this.logger.error(`Failed to generate images: ${msg}`);
            throw error;
        }
    }
    async generateMarketingImages(productName, style = 'modern', options = {}) {
        const stylePrompts = {
            modern: `Modern, sleek, professional marketing image for ${productName}, clean design, contemporary style, high-quality product photography`,
            classic: `Classic, elegant marketing image for ${productName}, timeless design, sophisticated style, premium product photography`,
            minimalist: `Minimalist marketing image for ${productName}, clean lines, simple composition, white background, modern typography`,
            vibrant: `Vibrant, colorful marketing image for ${productName}, bold colors, energetic style, eye-catching design`,
        };
        const prompt = stylePrompts[style];
        return this.generateImages(prompt, options);
    }
    async generateSocialMediaImages(platform, content, options = {}) {
        const platformPrompts = {
            instagram: `Instagram post image: ${content}, square format, vibrant colors, trendy design, social media optimized`,
            twitter: `Twitter post image: ${content}, horizontal format, clean design, social media optimized`,
            linkedin: `LinkedIn post image: ${content}, professional design, business-oriented, clean and modern`,
        };
        const prompt = platformPrompts[platform];
        const platformSizes = {
            instagram: '1024x1024',
            twitter: '1200x675',
            linkedin: '1200x627',
        };
        const finalOptions = {
            ...options,
            size: (options.size || platformSizes[platform]),
        };
        return this.generateImages(prompt, finalOptions);
    }
    async generateProductMockups(productDescription, mockupType = 'lifestyle', options = {}) {
        const mockupPrompts = {
            lifestyle: `Lifestyle product mockup: ${productDescription}, natural setting, real-world usage, high-quality photography`,
            studio: `Studio product mockup: ${productDescription}, clean white background, professional lighting, product photography`,
            packaging: `Product packaging mockup: ${productDescription}, branded packaging design, retail display, marketing materials`,
        };
        const prompt = mockupPrompts[mockupType];
        return this.generateImages(prompt, options);
    }
    async generateAdBanners(adCopy, bannerSize, customSize, options = {}) {
        let size = '1024x1024';
        if (bannerSize === 'custom' && customSize) {
            size = customSize;
        }
        else if (bannerSize !== 'custom') {
            size = bannerSize;
        }
        const prompt = `Advertisement banner: ${adCopy}, banner format, eye-catching design, call-to-action elements, marketing optimized, ${size} dimensions`;
        const finalOptions = {
            ...options,
            size: size,
        };
        return this.generateImages(prompt, finalOptions);
    }
    async generateLogos(companyName, industry, style = 'modern', options = {}) {
        const stylePrompts = {
            minimalist: `Minimalist logo design for ${companyName}, ${industry} company, clean lines, simple typography, monochrome`,
            modern: `Modern logo design for ${companyName}, ${industry} company, contemporary style, sleek typography, professional`,
            classic: `Classic logo design for ${companyName}, ${industry} company, timeless design, traditional typography, elegant`,
            creative: `Creative logo design for ${companyName}, ${industry} company, unique concept, innovative design, memorable`,
        };
        const prompt = stylePrompts[style];
        const finalOptions = {
            ...options,
            size: options.size || '1024x1024',
        };
        return this.generateImages(prompt, finalOptions);
    }
    generateMockImages(prompt, options) {
        const count = options.n || 1;
        const images = [];
        for (let i = 0; i < count; i++) {
            images.push({
                imageUrl: `https://via.placeholder.com/${options.size || '1024x1024'}/0066CC/FFFFFF?text=Mock+Image+${i + 1}`,
                revisedPrompt: `Revised: ${prompt}`,
                tokensUsed: 0,
                cost: 0.02,
                metadata: {
                    prompt,
                    options,
                    generatedAt: new Date(),
                    model: 'mock-dall-e',
                    note: 'This is a mock image. Real images will be generated when OpenAI API key is provided.',
                },
            });
        }
        return images;
    }
};
exports.DalleService = DalleService;
exports.DalleService = DalleService = DalleService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService,
        openai_service_1.OpenAIService])
], DalleService);
//# sourceMappingURL=dalle.service.js.map