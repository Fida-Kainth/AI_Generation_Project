import { CampaignType } from '@prisma/client';
export declare class CampaignBusinessProfileDto {
    companyName?: string;
    industry?: string;
    website?: string;
    primaryProductOrService?: string;
    brandVoice?: string;
    uniqueValueProp?: string;
    location?: string;
}
export declare class CampaignAudienceProfileDto {
    description?: string;
    demographics?: string[];
    interests?: string[];
    painPoints?: string[];
}
export declare class CreateCampaignDto {
    userId?: string;
    name: string;
    type: CampaignType;
    plan?: string;
    description: string;
    status?: string;
    startDate?: string;
    endDate?: string;
    budget?: number;
    businessProfile?: CampaignBusinessProfileDto;
    audienceProfile?: CampaignAudienceProfileDto;
    goals?: string[];
    focusKeywords?: string[];
    autoStart?: boolean;
}
