"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var OpenAIService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.OpenAIService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const openai_1 = require("openai");
let OpenAIService = OpenAIService_1 = class OpenAIService {
    constructor(configService) {
        this.configService = configService;
        this.logger = new common_1.Logger(OpenAIService_1.name);
        this.isConfigured = false;
        this.initializeOpenAI();
    }
    initializeOpenAI() {
        const apiKey = this.configService.get('OPENAI_API_KEY');
        const organizationId = this.configService.get('OPENAI_ORGANIZATION_ID');
        if (apiKey && apiKey !== 'your-openai-api-key-here' && apiKey.trim() !== '' && apiKey.startsWith('sk-')) {
            try {
                this.openai = new openai_1.OpenAI({
                    apiKey: apiKey.trim(),
                    organization: organizationId && organizationId.trim() !== '' ? organizationId.trim() : undefined,
                });
                this.isConfigured = true;
                this.logger.log('✅ OpenAI service initialized successfully with API key from .env');
                this.logger.debug(`Using OpenAI model: ${this.configService.get('OPENAI_CHATBOT_MODEL') || 'gpt-4'}`);
            }
            catch (error) {
                this.logger.error(`Failed to initialize OpenAI client: ${error}`);
                this.isConfigured = false;
            }
        }
        else {
            this.isConfigured = false;
            if (!apiKey || apiKey.trim() === '' || apiKey === 'your-openai-api-key-here') {
                this.logger.warn('⚠️  OPENAI_API_KEY not found in .env file. Chatbot will use mock responses.');
                this.logger.warn('⚠️  To enable real AI responses, add OPENAI_API_KEY=sk-... to your backend/.env file');
            }
            else if (!apiKey.startsWith('sk-')) {
                this.logger.warn('⚠️  OPENAI_API_KEY appears to be invalid (should start with "sk-"). Chatbot will use mock responses.');
            }
        }
    }
    async generateText(prompt, options = {}) {
        try {
            if (!this.isConfigured) {
                return this.generateMockTextResponse(prompt, options);
            }
            this.logger.log(`Generating text with model: ${options.model || 'gpt-4'}`);
            const messages = [];
            if (options.systemPrompt) {
                messages.push({ role: 'system', content: options.systemPrompt });
            }
            if (options.conversationHistory && Array.isArray(options.conversationHistory)) {
                const formattedHistory = options.conversationHistory
                    .filter(msg => msg && (msg.role === 'user' || msg.role === 'assistant'))
                    .map(msg => ({
                    role: msg.role === 'assistant' ? 'assistant' : 'user',
                    content: msg.content || ''
                }));
                messages.push(...formattedHistory);
            }
            messages.push({ role: 'user', content: prompt });
            let completion;
            try {
                completion = await this.openai.chat.completions.create({
                    model: options.model || 'gpt-4',
                    messages: messages,
                    max_tokens: options.maxTokens || 1500,
                    temperature: options.temperature || 0.7,
                });
            }
            catch (apiError) {
                const errorStatus = apiError?.status || apiError?.response?.status;
                const errorMessage = apiError?.message || String(apiError);
                const enhancedError = new Error(errorMessage);
                enhancedError.status = errorStatus;
                throw enhancedError;
            }
            const choice = completion.choices[0];
            const content = choice?.message?.content || '';
            const tokensUsed = completion.usage?.total_tokens || 0;
            const cost = this.calculateCost(tokensUsed, options.model || 'gpt-4');
            this.logger.log(`OpenAI response generated: ${tokensUsed} tokens, cost: $${cost.toFixed(4)}`);
            return {
                content,
                tokensUsed,
                cost,
                model: options.model || 'gpt-4',
                finishReason: choice?.finish_reason || 'stop',
            };
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            this.logger.error(`Failed to generate text: ${msg}`, error);
            if (this.isConfigured) {
                if (error?.status === 429 || msg.includes('429') || msg.includes('quota') || msg.includes('billing')) {
                    this.logger.error('OpenAI API quota exceeded. Please check your billing and plan details.');
                    throw new Error('QUOTA_EXCEEDED: Your OpenAI account has exceeded its quota or billing limit. Please check your OpenAI account billing and upgrade your plan at https://platform.openai.com/account/billing');
                }
                if (error?.status === 401 || msg.includes('401') || msg.includes('Invalid API key') || msg.includes('authentication')) {
                    this.logger.error('OpenAI API authentication failed. Please check your API key.');
                    throw new Error('AUTH_ERROR: Invalid OpenAI API key. Please verify your OPENAI_API_KEY in .env file is correct.');
                }
                this.logger.error('OpenAI API request failed.');
                throw new Error(`OpenAI API error: ${msg}`);
            }
            this.logger.warn('Using mock response because OpenAI is not configured. Set OPENAI_API_KEY in .env file.');
            return this.generateMockTextResponse(prompt, options);
        }
    }
    async generateImage(prompt, options = {}) {
        try {
            if (!this.isConfigured) {
                return [this.generateMockImageResponse(prompt, options)];
            }
            this.logger.log(`Generating image with prompt: ${prompt.substring(0, 50)}...`);
            const response = await this.openai.images.generate({
                model: 'dall-e-3',
                prompt,
                size: options.size || '1024x1024',
                quality: options.quality || 'standard',
                style: options.style || 'vivid',
                n: options.n || 1,
            });
            const imagesData = response.data || [];
            const images = imagesData.map((image) => ({
                imageUrl: image.url || '',
                revisedPrompt: image.revised_prompt,
                tokensUsed: 0,
                cost: this.calculateImageCost(options.size || '1024x1024', options.quality || 'standard'),
            }));
            return images;
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            this.logger.error(`Failed to generate image: ${msg}`);
            return [this.generateMockImageResponse(prompt, options)];
        }
    }
    async createEmbeddings(text, options = {}) {
        try {
            if (!this.isConfigured) {
                return this.generateMockEmbeddings(text, options);
            }
            this.logger.log(`Creating embeddings for text of length: ${text.length}`);
            const response = await this.openai.embeddings.create({
                model: options.model || 'text-embedding-3-small',
                input: text,
            });
            const embeddings = response.data[0]?.embedding || [];
            const tokensUsed = response.usage?.total_tokens || 0;
            const cost = this.calculateEmbeddingCost(tokensUsed, options.model || 'text-embedding-3-small');
            return {
                embeddings,
                tokensUsed,
                cost,
            };
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            this.logger.error(`Failed to create embeddings: ${msg}`);
            return this.generateMockEmbeddings(text, options);
        }
    }
    async fineTuneModel(trainingData, options = {}) {
        try {
            if (!this.isConfigured) {
                return this.generateMockFineTuneResponse(trainingData, options);
            }
            this.logger.log(`Fine-tuning model with ${trainingData.length} training examples`);
            const trainingFile = await this.openai.files.create({
                file: new File([JSON.stringify(trainingData)], 'training.jsonl', {
                    type: 'application/json',
                }),
                purpose: 'fine-tune',
            });
            const fineTuneJob = await this.openai.fineTuning.jobs.create({
                training_file: trainingFile.id,
                model: options.model || 'gpt-3.5-turbo',
                suffix: options.suffix,
            });
            return {
                fineTunedModel: fineTuneJob.id,
                status: fineTuneJob.status,
                trainingCost: this.calculateFineTuningCost(trainingData.length),
            };
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            this.logger.error(`Failed to fine-tune model: ${msg}`);
            throw error;
        }
    }
    async getModels() {
        try {
            if (!this.isConfigured) {
                return this.getMockModels();
            }
            const models = await this.openai.models.list();
            return models.data.map(model => ({
                id: model.id,
                object: model.object,
                created: model.created,
                owned_by: model.owned_by,
            }));
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            this.logger.error(`Failed to get models: ${msg}`);
            return this.getMockModels();
        }
    }
    calculateCost(tokens, model) {
        const pricing = {
            'gpt-4': 0.03,
            'gpt-4-turbo': 0.01,
            'gpt-3.5-turbo': 0.002,
            'gpt-3.5-turbo-16k': 0.004,
        };
        const pricePer1K = pricing[model] || 0.002;
        return (tokens / 1000) * pricePer1K;
    }
    calculateImageCost(size, quality) {
        const pricing = {
            '256x256': 0.016,
            '512x512': 0.018,
            '1024x1024': 0.02,
            '1792x1024': 0.04,
            '1024x1792': 0.04,
        };
        const basePrice = pricing[size] || 0.02;
        return quality === 'hd' ? basePrice * 2 : basePrice;
    }
    calculateEmbeddingCost(tokens, model) {
        const pricing = {
            'text-embedding-3-small': 0.00002,
            'text-embedding-3-large': 0.00013,
            'text-embedding-ada-002': 0.0001,
        };
        const pricePer1K = pricing[model] || 0.00002;
        return (tokens / 1000) * pricePer1K;
    }
    calculateFineTuningCost(trainingExamples) {
        return trainingExamples * 0.008;
    }
    generateMockTextResponse(prompt, options) {
        return {
            content: `This is a mock response for: "${prompt.substring(0, 100)}...". In production, this would be generated by OpenAI's ${options.model || 'gpt-4'} model.`,
            tokensUsed: Math.floor(Math.random() * 500) + 100,
            cost: Math.random() * 0.02 + 0.001,
            model: options.model || 'gpt-4',
            finishReason: 'stop',
        };
    }
    generateMockImageResponse(prompt, options) {
        return {
            imageUrl: `https://via.placeholder.com/${options.size || '1024x1024'}/0000FF/FFFFFF?text=Mock+Image+for+${encodeURIComponent(prompt.substring(0, 20))}`,
            revisedPrompt: `Revised: ${prompt}`,
            tokensUsed: 0,
            cost: this.calculateImageCost(options.size || '1024x1024', options.quality || 'standard'),
        };
    }
    generateMockEmbeddings(text, options) {
        return {
            embeddings: Array.from({ length: 1536 }, () => Math.random() * 2 - 1),
            tokensUsed: Math.ceil(text.length / 4),
            cost: Math.random() * 0.001 + 0.0001,
        };
    }
    generateMockFineTuneResponse(trainingData, options) {
        return {
            fineTunedModel: `ft:${options.model || 'gpt-3.5-turbo'}:${Date.now()}`,
            status: 'succeeded',
            trainingCost: this.calculateFineTuningCost(trainingData.length),
        };
    }
    getMockModels() {
        return [
            { id: 'gpt-4', object: 'model', created: 1640995200, owned_by: 'openai' },
            { id: 'gpt-4-turbo', object: 'model', created: 1699123200, owned_by: 'openai' },
            { id: 'gpt-3.5-turbo', object: 'model', created: 1677619200, owned_by: 'openai' },
            { id: 'dall-e-3', object: 'model', created: 1699123200, owned_by: 'openai' },
            { id: 'text-embedding-3-small', object: 'model', created: 1677619200, owned_by: 'openai' },
        ];
    }
};
exports.OpenAIService = OpenAIService;
exports.OpenAIService = OpenAIService = OpenAIService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], OpenAIService);
//# sourceMappingURL=openai.service.js.map