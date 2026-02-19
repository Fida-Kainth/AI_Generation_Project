import { ConfigService } from '@nestjs/config';
export interface ContentGenerationOptions {
    tone?: 'professional' | 'casual' | 'friendly' | 'authoritative';
    length?: 'short' | 'medium' | 'long';
    style?: 'informative' | 'persuasive' | 'entertaining' | 'educational';
    targetAudience?: string;
    language?: string;
    model?: string;
    keywords?: string[];
}
export interface ContentResult {
    content: string;
    tokensUsed: number;
    cost: number;
    metadata: any;
}
export declare class ContentService {
    private configService;
    private readonly logger;
    private openai?;
    constructor(configService: ConfigService);
    generateContent(type: string, prompt: string, options?: ContentGenerationOptions): Promise<ContentResult>;
    generateBlogPost(topic: string, options?: ContentGenerationOptions): Promise<ContentResult>;
    private extractTopicFromPrompt;
    private generateBlogHashtagsFromContent;
    private extractMainTopicFromContent;
    private generateIntelligentMockHashtags;
    private formatHashtagsSection;
    generateAdCopy(product: string, targetAudience: string, options?: ContentGenerationOptions): Promise<ContentResult>;
    generateEmailContent(purpose: string, recipient: string, options?: ContentGenerationOptions): Promise<ContentResult>;
    generateProductDescription(productName: string, features: string[], options?: ContentGenerationOptions): Promise<ContentResult>;
    generateVideoScript(topic: string, duration: number, options?: ContentGenerationOptions): Promise<ContentResult>;
    generateCaptions(platform: string, content: string, options?: ContentGenerationOptions): Promise<ContentResult>;
    generateHeadlines(topic: string, count?: number, options?: ContentGenerationOptions): Promise<ContentResult>;
    private getSystemPrompt;
    private getMaxTokens;
    private calculateCost;
    private generateMockContent;
}
