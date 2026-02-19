import { PrismaService } from '../prisma/prisma.service';
import { OpenAIService } from '../integrations/openai/openai.service';
import { FacebookService } from '../integrations/social/facebook.service';
import { InstagramService } from '../integrations/social/instagram.service';
export interface KeywordResult {
    platform: 'facebook' | 'instagram' | 'x';
    content: string;
    author: string;
    location?: string;
    timestamp: string;
    engagement: {
        likes: number;
        comments: number;
        shares: number;
    };
    url?: string;
}
export declare class KeywordScannerService {
    private prisma;
    private openAIService;
    private facebookService;
    private instagramService;
    private readonly logger;
    constructor(prisma: PrismaService, openAIService: OpenAIService, facebookService: FacebookService, instagramService: InstagramService);
    scanKeyword(keyword: string, platforms: string[], userId: string): Promise<KeywordResult[]>;
    private scanFacebookAPI;
    private scanInstagramAPI;
    private scanFacebook;
    private scanInstagram;
    private scanX;
    chatWithAI(message: string, context: any, userId: string): Promise<string>;
}
