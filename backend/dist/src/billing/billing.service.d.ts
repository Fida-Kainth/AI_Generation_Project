import Stripe from "stripe";
import { PrismaService } from "src/prisma/prisma.service";
export declare class BillingService {
    private prisma;
    private readonly logger;
    private stripe;
    private isStripeConfigured;
    constructor(prisma: PrismaService);
    private initializeStripe;
    private ensureStripeConfigured;
    createCheckoutSession(amount: number, currency: string, metadata: any): Promise<Stripe.Response<Stripe.PaymentIntent>>;
    ensureCustomerForUser(userId: string): Promise<string>;
    createSubscriptionCheckoutSession(userId: string, priceId: string): Promise<Stripe.Response<Stripe.Checkout.Session>>;
    createBillingPortalSession(userId: string): Promise<Stripe.Response<Stripe.BillingPortal.Session>>;
    cancelSubscriptionByUser(userId: string): Promise<Stripe.Response<Stripe.Subscription>>;
}
