export declare enum ImageSize {
    SMALL = "256x256",
    MEDIUM = "512x512",
    LARGE = "1024x1024",
    LANDSCAPE = "1792x1024",
    PORTRAIT = "1024x1792"
}
export declare enum ImageQuality {
    STANDARD = "standard",
    HD = "hd"
}
export declare enum ImageStyle {
    VIVID = "vivid",
    NATURAL = "natural"
}
export declare enum ImageUseCase {
    SOCIAL_MEDIA = "social_media",
    AD_BANNER = "ad_banner",
    PRODUCT_MOCKUP = "product_mockup",
    BLOG_HEADER = "blog_header",
    EMAIL_BANNER = "email_banner"
}
export declare enum ImageStyleType {
    MINIMALIST = "minimalist",
    VINTAGE = "vintage",
    MODERN = "modern",
    CORPORATE = "corporate",
    CREATIVE = "creative",
    PHOTOREALISTIC = "photorealistic"
}
export declare class GenerateImageDto {
    prompt: string;
    size?: ImageSize;
    quality?: ImageQuality;
    style?: ImageStyle;
    n?: number;
    user?: string;
}
export declare class GenerateMarketingImageDto {
    useCase: ImageUseCase;
    description: string;
    brandStyle?: string;
    size?: ImageSize;
    quality?: ImageQuality;
    style?: ImageStyle;
    n?: number;
}
export declare class GenerateStyledImageDto {
    prompt: string;
    style: ImageStyleType;
    size?: ImageSize;
    quality?: ImageQuality;
    styleType?: ImageStyle;
    n?: number;
}
export declare class CreateImageVariationDto {
    imageUrl: string;
    size?: ImageSize;
    n?: number;
    user?: string;
}
export declare class EditImageDto {
    imageUrl: string;
    maskUrl: string;
    prompt: string;
    size?: ImageSize;
    n?: number;
    user?: string;
}
