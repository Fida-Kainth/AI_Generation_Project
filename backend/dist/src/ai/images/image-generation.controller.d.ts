import { ImageGenerationService } from './image-generation.service';
import { GenerateImageDto, GenerateMarketingImageDto, GenerateStyledImageDto, CreateImageVariationDto, EditImageDto } from './dto/generate-image.dto';
interface AuthenticatedRequest extends Request {
    user: {
        id: string;
        email: string;
        role: string;
    };
}
export declare class ImageGenerationController {
    private readonly imageGenerationService;
    constructor(imageGenerationService: ImageGenerationService);
    generateImages(req: AuthenticatedRequest, body: GenerateImageDto): Promise<import("./image-generation.service").ImageGenerationResult>;
    generateMarketingImages(req: AuthenticatedRequest, body: GenerateMarketingImageDto): Promise<import("./image-generation.service").ImageGenerationResult>;
    generateStyledImages(req: AuthenticatedRequest, body: GenerateStyledImageDto): Promise<import("./image-generation.service").ImageGenerationResult>;
    createImageVariations(req: AuthenticatedRequest, body: CreateImageVariationDto): Promise<import("./image-generation.service").ImageGenerationResult>;
    editImage(req: AuthenticatedRequest, body: EditImageDto): Promise<import("./image-generation.service").ImageGenerationResult>;
    getImageTemplates(): Promise<{
        success: boolean;
        data: {
            useCases: {
                id: string;
                name: string;
                description: string;
                recommendedSize: string;
                examplePrompt: string;
            }[];
            styles: {
                id: string;
                name: string;
                description: string;
                examplePrompt: string;
            }[];
            sizes: {
                id: string;
                name: string;
                description: string;
            }[];
        };
    }>;
    getImagePricing(): Promise<{
        success: boolean;
        data: {
            dallE3: {
                '1024x1024': {
                    standard: number;
                    hd: number;
                };
                '1792x1024': {
                    standard: number;
                    hd: number;
                };
                '1024x1792': {
                    standard: number;
                    hd: number;
                };
            };
            dallE2: {
                variations: {
                    '1024x1024': number;
                    '512x512': number;
                    '256x256': number;
                };
                edits: {
                    '1024x1024': number;
                    '512x512': number;
                    '256x256': number;
                };
            };
            currency: string;
            note: string;
        };
    }>;
}
export {};
