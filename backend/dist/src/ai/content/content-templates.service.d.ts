export interface ContentTemplate {
    id: string;
    name: string;
    description: string;
    type: string;
    industry?: string;
    template: {
        prompt: string;
        variables: string[];
        systemPrompt?: string;
        options?: {
            tone?: string;
            length?: string;
            style?: string;
        };
    };
    examples?: string[];
    tags: string[];
}
export interface IndustryPreset {
    id: string;
    name: string;
    description: string;
    templates: string[];
    defaultOptions: {
        tone: string;
        style: string;
        targetAudience?: string;
    };
}
export declare class ContentTemplatesService {
    private readonly logger;
    private readonly templates;
    private readonly industryPresets;
    getAllTemplates(): ContentTemplate[];
    getTemplatesByType(type: string): ContentTemplate[];
    getTemplatesByIndustry(industry: string): ContentTemplate[];
    getTemplateById(id: string): ContentTemplate | undefined;
    getAllIndustryPresets(): IndustryPreset[];
    getIndustryPresetById(id: string): IndustryPreset | undefined;
    generateFromTemplate(templateId: string, variables: Record<string, string>, customOptions?: any): {
        prompt: string;
        options: any;
    };
    getRecommendedTemplates(type: string, industry?: string, tags?: string[]): ContentTemplate[];
    searchTemplates(query: string): ContentTemplate[];
}
