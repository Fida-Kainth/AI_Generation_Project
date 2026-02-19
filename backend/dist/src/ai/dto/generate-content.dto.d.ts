export declare enum ContentType {
    BLOG = "blog",
    AD_COPY = "ad_copy",
    EMAIL = "email",
    PRODUCT_DESCRIPTION = "product_description",
    VIDEO_SCRIPT = "video_script",
    CAPTION = "caption",
    HEADLINE = "headline"
}
export declare enum ContentTone {
    PROFESSIONAL = "professional",
    CASUAL = "casual",
    FRIENDLY = "friendly",
    AUTHORITATIVE = "authoritative"
}
export declare enum ContentLength {
    SHORT = "short",
    MEDIUM = "medium",
    LONG = "long"
}
export declare enum ContentStyle {
    INFORMATIVE = "informative",
    PERSUASIVE = "persuasive",
    ENTERTAINING = "entertaining",
    EDUCATIONAL = "educational"
}
export declare class GenerateContentDto {
    type: ContentType;
    prompt: string;
    tone?: ContentTone;
    length?: ContentLength;
    style?: ContentStyle;
    targetAudience?: string;
    language?: string;
    model?: string;
    title?: string;
    options?: any;
}
