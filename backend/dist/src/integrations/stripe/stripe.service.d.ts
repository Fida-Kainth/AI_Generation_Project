import { ConfigService } from '@nestjs/config';
export interface StripeCustomer {
    id: string;
    email: string;
    name?: string;
    metadata?: any;
}
export interface StripeSubscription {
    id: string;
    customerId: string;
    priceId: string;
    status: string;
    currentPeriodEnd: Date;
    cancelAtPeriodEnd: boolean;
}
export interface StripeInvoice {
    id: string;
    customerId: string;
    amount: number;
    currency: string;
    status: string;
    dueDate?: Date;
    paidAt?: Date;
}
export declare class StripeService {
    private configService;
    private readonly logger;
    private stripe;
    private isConfigured;
    constructor(configService: ConfigService);
    private initializeStripe;
    createCustomer(email: string, name?: string, metadata?: any): Promise<StripeCustomer>;
    getCustomer(customerId: string): Promise<StripeCustomer>;
    createSubscription(customerId: string, priceId: string, metadata?: any): Promise<StripeSubscription>;
    cancelSubscription(subscriptionId: string, immediately?: boolean): Promise<StripeSubscription>;
    createPaymentIntent(amount: number, currency?: string, customerId?: string, metadata?: any): Promise<any>;
    createCheckoutSession(customerId: string, priceId: string, successUrl: string, cancelUrl: string, metadata?: any): Promise<any>;
    getInvoice(invoiceId: string): Promise<StripeInvoice>;
    handleWebhook(payload: string, signature: string): Promise<any>;
    getSubscription(subscriptionId: string): Promise<StripeSubscription>;
    private handleSubscriptionCreated;
    private handleSubscriptionUpdated;
    private handleSubscriptionDeleted;
    private handlePaymentSucceeded;
    private handlePaymentFailed;
    private createMockCustomer;
    private getMockCustomer;
    private createMockSubscription;
    private cancelMockSubscription;
    private getMockSubscription;
    private createMockPaymentIntent;
    private createMockCheckoutSession;
    private getMockInvoice;
    private handleMockWebhook;
}
