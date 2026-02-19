import { BillingService } from "./billing.service";
import { PrismaService } from "src/prisma/prisma.service";
import { Stripe } from "stripe";
export declare class BillingController {
    private billing;
    private prisma;
    constructor(billing: BillingService, prisma: PrismaService);
    checkout(body: {
        userId?: string;
        amount: number;
        currency: string;
    }, req: any): Promise<Stripe.Response<Stripe.PaymentIntent>>;
    createSubscriptionSession(body: {
        userId?: string;
        priceId: string;
    }, req: any): Promise<{
        url: string | null;
        id: string;
    }>;
    createPortalSession(body: {
        userId?: string;
    }, req: any): Promise<{
        url: string;
    }>;
    getSubscription(userId: string, req: any): Promise<{
        id: string;
        userId: string;
        plan: string | null;
        status: string | null;
        stripeCustomerId: string | null;
        stripeSubId: string | null;
        currentPeriodEnd: Date | null;
    } | null>;
    cancelSubscription(body: {
        userId?: string;
    }, req: any): Promise<Stripe.Response<Stripe.Subscription>>;
    webhook(req: any, sig: string): Promise<{
        received: boolean;
    }>;
}
