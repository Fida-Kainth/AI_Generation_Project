import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma/prisma.service';
export interface SEOAnalysis {
    score: number;
    suggestions: string[];
    keywordDensity: Record<string, number>;
    readabilityScore: number;
    metaTags: {
        title?: string;
        description?: string;
        keywords?: string[];
    };
}
export interface KeywordResearch {
    keyword: string;
    volume: number;
    difficulty: number;
    cpc: number;
    competition: string;
    trends: number[];
}
export interface SEOContentResult {
    content: string;
    title: string;
    seoScore: number;
    seoAnalysis: SEOAnalysis;
    tokensUsed: number;
    cost: number;
    metadata: any;
}
export declare class SEOService {
    private configService;
    private prisma;
    private readonly logger;
    constructor(configService: ConfigService, prisma: PrismaService);
    generateSEOContent(keywords: string[], contentType: string, options?: any): Promise<SEOContentResult>;
    analyzeContent(content: string, keywords: string[]): Promise<SEOAnalysis>;
    researchKeywords(topic: string): Promise<KeywordResearch[]>;
    trackRankings(keywords: string[], url: string): Promise<any>;
    generateMetaTags(content: string, keywords: string[]): Promise<any>;
    private calculateSEOScore;
    private generateSEOSuggestions;
    private calculateKeywordDensity;
    private calculateReadabilityScore;
    private generateMetaTitle;
    private generateMetaDescription;
    private generateMockSEOContent;
    private generateMockKeywords;
}
