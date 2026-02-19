export declare class ProcessMessageDto {
    message: string;
    sessionId: string;
    previousMessages?: Array<{
        role: 'user' | 'assistant' | 'system';
        content: string;
    }>;
    intent?: string;
    entities?: any[];
}
