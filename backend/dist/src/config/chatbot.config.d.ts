declare const _default: (() => {
    openai: {
        apiKey: string | undefined;
        organizationId: string | undefined;
        model: string;
        maxTokens: number;
        temperature: number;
        topP: number;
        frequencyPenalty: number;
        presencePenalty: number;
    };
    rateLimit: {
        requestsPerMinute: number;
        requestsPerHour: number;
        requestsPerDay: number;
    };
    session: {
        timeoutMinutes: number;
        maxConversationHistory: number;
        defaultLanguage: string;
    };
    costManagement: {
        limitPerUserMonthly: number;
        limitPerDay: number;
        alertThresholdPercentage: number;
    };
    features: {
        faqEnabled: boolean;
        bookingEnabled: boolean;
        upsellingEnabled: boolean;
        multilingualEnabled: boolean;
        analyticsEnabled: boolean;
    };
    security: {
        maxMessageLength: number;
        allowedDomains: string[];
        requireAuthentication: boolean;
    };
    monitoring: {
        logLevel: string;
        enableMetrics: boolean;
        enableTracing: boolean;
    };
}) & import("@nestjs/config").ConfigFactoryKeyHost<{
    openai: {
        apiKey: string | undefined;
        organizationId: string | undefined;
        model: string;
        maxTokens: number;
        temperature: number;
        topP: number;
        frequencyPenalty: number;
        presencePenalty: number;
    };
    rateLimit: {
        requestsPerMinute: number;
        requestsPerHour: number;
        requestsPerDay: number;
    };
    session: {
        timeoutMinutes: number;
        maxConversationHistory: number;
        defaultLanguage: string;
    };
    costManagement: {
        limitPerUserMonthly: number;
        limitPerDay: number;
        alertThresholdPercentage: number;
    };
    features: {
        faqEnabled: boolean;
        bookingEnabled: boolean;
        upsellingEnabled: boolean;
        multilingualEnabled: boolean;
        analyticsEnabled: boolean;
    };
    security: {
        maxMessageLength: number;
        allowedDomains: string[];
        requireAuthentication: boolean;
    };
    monitoring: {
        logLevel: string;
        enableMetrics: boolean;
        enableTracing: boolean;
    };
}>;
export default _default;
