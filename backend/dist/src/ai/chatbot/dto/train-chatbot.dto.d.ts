export declare class TrainChatbotDto {
    trainingData: Array<{
        input: string;
        output: string;
        intent?: string;
        context?: any;
    }>;
}
