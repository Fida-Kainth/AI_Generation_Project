import { SocialPlatform } from '@prisma/client';
export declare class CreateScraperJobDto {
    platform: SocialPlatform;
    keyword: string;
    googlePages: number;
    replyLimit: number;
    groqApiKey?: string;
}
