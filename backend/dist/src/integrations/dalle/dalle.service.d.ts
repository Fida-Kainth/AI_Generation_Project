import { ConfigService } from '@nestjs/config';
import { OpenAIService } from '../openai/openai.service';
export interface ImageGenerationOptions {
    size?: '256x256' | '512x512' | '1024x1024' | '1792x1024' | '1024x1792';
    quality?: 'standard' | 'hd';
    style?: 'vivid' | 'natural';
    n?: number;
}
export interface ImageGenerationResult {
    imageUrl: string;
    revisedPrompt?: string;
    tokensUsed: number;
    cost: number;
    metadata: any;
}
export declare class DalleService {
    private configService;
    private openaiService;
    private readonly logger;
    constructor(configService: ConfigService, openaiService: OpenAIService);
    generateImages(prompt: string, options?: ImageGenerationOptions): Promise<ImageGenerationResult[]>;
    generateMarketingImages(productName: string, style?: 'modern' | 'classic' | 'minimalist' | 'vibrant', options?: ImageGenerationOptions): Promise<ImageGenerationResult[]>;
    generateSocialMediaImages(platform: 'instagram' | 'twitter' | 'linkedin', content: string, options?: ImageGenerationOptions): Promise<ImageGenerationResult[]>;
    generateProductMockups(productDescription: string, mockupType?: 'lifestyle' | 'studio' | 'packaging', options?: ImageGenerationOptions): Promise<ImageGenerationResult[]>;
    generateAdBanners(adCopy: string, bannerSize: '728x90' | '300x250' | '320x50' | '160x600' | 'custom', customSize?: string, options?: ImageGenerationOptions): Promise<ImageGenerationResult[]>;
    generateLogos(companyName: string, industry: string, style?: 'minimalist' | 'modern' | 'classic' | 'creative', options?: ImageGenerationOptions): Promise<ImageGenerationResult[]>;
    private generateMockImages;
}
