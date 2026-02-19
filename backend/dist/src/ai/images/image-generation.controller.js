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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ImageGenerationController = void 0;
const common_1 = require("@nestjs/common");
const image_generation_service_1 = require("./image-generation.service");
const auth_guard_1 = require("../../auth/auth.guard");
const generate_image_dto_1 = require("./dto/generate-image.dto");
let ImageGenerationController = class ImageGenerationController {
    constructor(imageGenerationService) {
        this.imageGenerationService = imageGenerationService;
    }
    async generateImages(req, body) {
        return this.imageGenerationService.generateImages(body.prompt, {
            size: body.size,
            quality: body.quality,
            style: body.style,
            n: body.n,
            user: req.user.id,
        });
    }
    async generateMarketingImages(req, body) {
        return this.imageGenerationService.generateMarketingImages(body.useCase, body.description, body.brandStyle, {
            size: body.size,
            quality: body.quality,
            style: body.style,
            n: body.n,
            user: req.user.id,
        });
    }
    async generateStyledImages(req, body) {
        return this.imageGenerationService.generateStyledImages(body.prompt, body.style, {
            size: body.size,
            quality: body.quality,
            style: body.styleType,
            n: body.n,
            user: req.user.id,
        });
    }
    async createImageVariations(req, body) {
        return this.imageGenerationService.createImageVariations(body.imageUrl, {
            size: body.size,
            n: body.n,
            user: req.user.id,
        });
    }
    async editImage(req, body) {
        return this.imageGenerationService.editImage(body.imageUrl, body.maskUrl, body.prompt, {
            size: body.size,
            n: body.n,
            user: req.user.id,
        });
    }
    async getImageTemplates() {
        return {
            success: true,
            data: {
                useCases: [
                    {
                        id: 'social_media',
                        name: 'Social Media Post',
                        description: 'Engaging images for Instagram, Facebook, Twitter',
                        recommendedSize: '1024x1024',
                        examplePrompt: 'Create an engaging social media post about [topic] with modern design and vibrant colors',
                    },
                    {
                        id: 'ad_banner',
                        name: 'Advertisement Banner',
                        description: 'Professional banners for online advertising',
                        recommendedSize: '1792x1024',
                        examplePrompt: 'Design a professional ad banner for [product] with clean layout and compelling visuals',
                    },
                    {
                        id: 'product_mockup',
                        name: 'Product Mockup',
                        description: 'High-quality product presentation images',
                        recommendedSize: '1024x1024',
                        examplePrompt: 'Create a product mockup for [product] with professional photography style',
                    },
                    {
                        id: 'blog_header',
                        name: 'Blog Header',
                        description: 'Eye-catching headers for blog posts',
                        recommendedSize: '1792x1024',
                        examplePrompt: 'Design a blog header image for [topic] with modern, clean design',
                    },
                    {
                        id: 'email_banner',
                        name: 'Email Banner',
                        description: 'Professional banners for email campaigns',
                        recommendedSize: '1024x1024',
                        examplePrompt: 'Create an email banner for [campaign] with clear, readable design',
                    },
                ],
                styles: [
                    {
                        id: 'minimalist',
                        name: 'Minimalist',
                        description: 'Clean, simple design with minimal elements',
                        examplePrompt: 'Minimalist design, clean lines, simple composition, muted colors',
                    },
                    {
                        id: 'vintage',
                        name: 'Vintage',
                        description: 'Retro aesthetic with classic design elements',
                        examplePrompt: 'Vintage style, retro aesthetic, aged look, classic design elements',
                    },
                    {
                        id: 'modern',
                        name: 'Modern',
                        description: 'Contemporary style with current trends',
                        examplePrompt: 'Modern design, contemporary style, sleek and clean, current trends',
                    },
                    {
                        id: 'corporate',
                        name: 'Corporate',
                        description: 'Professional, business-appropriate design',
                        examplePrompt: 'Corporate style, professional appearance, business-appropriate, clean and formal',
                    },
                    {
                        id: 'creative',
                        name: 'Creative',
                        description: 'Artistic and innovative design approach',
                        examplePrompt: 'Creative and artistic style, unique composition, bold colors, innovative design',
                    },
                    {
                        id: 'photorealistic',
                        name: 'Photorealistic',
                        description: 'High-detail, realistic photography style',
                        examplePrompt: 'Photorealistic style, high detail, realistic lighting, professional photography quality',
                    },
                ],
                sizes: [
                    { id: '256x256', name: 'Small (256x256)', description: 'Thumbnails, icons' },
                    { id: '512x512', name: 'Medium (512x512)', description: 'Profile pictures, small banners' },
                    { id: '1024x1024', name: 'Large (1024x1024)', description: 'Social media posts, general use' },
                    { id: '1792x1024', name: 'Landscape (1792x1024)', description: 'Banners, headers, wide formats' },
                    { id: '1024x1792', name: 'Portrait (1024x1792)', description: 'Mobile banners, tall formats' },
                ],
            },
        };
    }
    async getImagePricing() {
        return {
            success: true,
            data: {
                dallE3: {
                    '1024x1024': {
                        standard: 0.04,
                        hd: 0.08,
                    },
                    '1792x1024': {
                        standard: 0.08,
                        hd: 0.12,
                    },
                    '1024x1792': {
                        standard: 0.08,
                        hd: 0.12,
                    },
                },
                dallE2: {
                    variations: {
                        '1024x1024': 0.02,
                        '512x512': 0.018,
                        '256x256': 0.016,
                    },
                    edits: {
                        '1024x1024': 0.02,
                        '512x512': 0.018,
                        '256x256': 0.016,
                    },
                },
                currency: 'USD',
                note: 'Prices are per image generated',
            },
        };
    }
};
exports.ImageGenerationController = ImageGenerationController;
__decorate([
    (0, common_1.Post)('generate'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, generate_image_dto_1.GenerateImageDto]),
    __metadata("design:returntype", Promise)
], ImageGenerationController.prototype, "generateImages", null);
__decorate([
    (0, common_1.Post)('generate/marketing'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, generate_image_dto_1.GenerateMarketingImageDto]),
    __metadata("design:returntype", Promise)
], ImageGenerationController.prototype, "generateMarketingImages", null);
__decorate([
    (0, common_1.Post)('generate/styled'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, generate_image_dto_1.GenerateStyledImageDto]),
    __metadata("design:returntype", Promise)
], ImageGenerationController.prototype, "generateStyledImages", null);
__decorate([
    (0, common_1.Post)('variations'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, generate_image_dto_1.CreateImageVariationDto]),
    __metadata("design:returntype", Promise)
], ImageGenerationController.prototype, "createImageVariations", null);
__decorate([
    (0, common_1.Post)('edit'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, generate_image_dto_1.EditImageDto]),
    __metadata("design:returntype", Promise)
], ImageGenerationController.prototype, "editImage", null);
__decorate([
    (0, common_1.Get)('templates'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], ImageGenerationController.prototype, "getImageTemplates", null);
__decorate([
    (0, common_1.Get)('pricing'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], ImageGenerationController.prototype, "getImagePricing", null);
exports.ImageGenerationController = ImageGenerationController = __decorate([
    (0, common_1.Controller)('ai/images'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __metadata("design:paramtypes", [image_generation_service_1.ImageGenerationService])
], ImageGenerationController);
//# sourceMappingURL=image-generation.controller.js.map