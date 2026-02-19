import { ConfigService } from '@nestjs/config';
export interface OpenAIResponse {
    content: string;
    tokensUsed: number;
    cost: number;
    model: string;
    finishReason: string;
}
export interface ImageGenerationResponse {
    imageUrl: string;
    revisedPrompt?: string;
    tokensUsed: number;
    cost: number;
}
export declare class OpenAIService {
    private configService;
    private readonly logger;
    private openai?;
    private isConfigured;
    constructor(configService: ConfigService);
    private initializeOpenAI;
    generateText(prompt: string, options?: {
        model?: string;
        maxTokens?: number;
        temperature?: number;
        systemPrompt?: string;
        conversationHistory?: Array<{
            role: string;
            content: string;
        }>;
    }): Promise<OpenAIResponse>;
    generateImage(prompt: string, options?: {
        size?: '256x256' | '512x512' | '1024x1024' | '1792x1024' | '1024x1792';
        quality?: 'standard' | 'hd';
        style?: 'vivid' | 'natural';
        n?: number;
    }): Promise<ImageGenerationResponse[]>;
    createEmbeddings(text: string, options?: {
        model?: 'text-embedding-3-small' | 'text-embedding-3-large' | 'text-embedding-ada-002';
    }): Promise<{
        embeddings: number[];
        tokensUsed: number;
        cost: number;
    }>;
    fineTuneModel(trainingData: any[], options?: {
        model?: string;
        suffix?: string;
    }): Promise<{
        fineTunedModel: string;
        status: string;
        trainingCost: number;
    }>;
    getModels(): Promise<any[]>;
    private calculateCost;
    private calculateImageCost;
    private calculateEmbeddingCost;
    private calculateFineTuningCost;
    private generateMockTextResponse;
    private generateMockImageResponse;
    private generateMockEmbeddings;
    private generateMockFineTuneResponse;
    private getMockModels;
}
