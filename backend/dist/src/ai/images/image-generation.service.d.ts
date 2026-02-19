import { ConfigService } from '@nestjs/config';
export interface ImageGenerationOptions {
    size?: '256x256' | '512x512' | '1024x1024' | '1792x1024' | '1024x1792';
    quality?: 'standard' | 'hd';
    style?: 'vivid' | 'natural';
    n?: number;
    response_format?: 'url' | 'b64_json';
    user?: string;
}
export interface ImageGenerationResult {
    images: Array<{
        url?: string;
        b64_json?: string;
        revised_prompt?: string;
    }>;
    tokensUsed: number;
    cost: number;
    metadata: {
        model: string;
        size: string;
        quality: string;
        style: string;
        prompt: string;
        generatedAt: Date;
        count?: number;
        requestedCount?: number;
    };
}
export interface ImageVariationOptions {
    size?: '256x256' | '512x512' | '1024x1024' | '1792x1024' | '1024x1792';
    n?: number;
    response_format?: 'url' | 'b64_json';
    user?: string;
}
export interface ImageEditOptions {
    size?: '256x256' | '512x512' | '1024x1024' | '1792x1024' | '1024x1792';
    n?: number;
    response_format?: 'url' | 'b64_json';
    user?: string;
}
export declare class ImageGenerationService {
    private configService;
    private readonly logger;
    private openai?;
    private isConfigured;
    constructor(configService: ConfigService);
    private initializeOpenAI;
    generateImages(prompt: string, options?: ImageGenerationOptions): Promise<ImageGenerationResult>;
    createImageVariations(imageUrl: string, options?: ImageVariationOptions): Promise<ImageGenerationResult>;
    editImage(imageUrl: string, maskUrl: string, prompt: string, options?: ImageEditOptions): Promise<ImageGenerationResult>;
    generateMarketingImages(useCase: 'social_media' | 'ad_banner' | 'product_mockup' | 'blog_header' | 'email_banner', description: string, brandStyle?: string, options?: ImageGenerationOptions): Promise<ImageGenerationResult>;
    generateStyledImages(prompt: string, style: 'minimalist' | 'vintage' | 'modern' | 'corporate' | 'creative' | 'photorealistic', options?: ImageGenerationOptions): Promise<ImageGenerationResult>;
    private enhanceImagePrompt;
    private calculateImageCost;
    private calculateVariationCost;
    private calculateEditCost;
    private estimateTokens;
    private generateMockImages;
    private generateMockVariations;
    private generateMockEdit;
}
