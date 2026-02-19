export declare enum SocialPlatform {
    TWITTER = "twitter",
    INSTAGRAM = "instagram",
    LINKEDIN = "linkedin",
    FACEBOOK = "facebook",
    TIKTOK = "tiktok"
}
export declare class GenerateSocialDto {
    platform: SocialPlatform;
    campaignId?: string;
    topic?: string;
    targetAudience?: string;
    tone?: string;
    scheduledAt?: string;
    options?: any;
}
