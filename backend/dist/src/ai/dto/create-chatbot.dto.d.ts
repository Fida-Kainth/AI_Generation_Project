export declare enum ChatbotPersonality {
    PROFESSIONAL = "professional",
    FRIENDLY = "friendly",
    CASUAL = "casual",
    EXPERT = "expert"
}
export declare class CreateChatbotDto {
    clientId?: string;
    campaignId?: string;
    name: string;
    description?: string;
    platform?: string;
    webhookUrl?: string;
    personality?: ChatbotPersonality;
    language?: string;
    capabilities?: string[];
    trainingData?: any;
    config?: any;
}
