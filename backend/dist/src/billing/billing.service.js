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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
var BillingService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.BillingService = void 0;
const common_1 = require("@nestjs/common");
const stripe_1 = __importDefault(require("stripe"));
const prisma_service_1 = require("../prisma/prisma.service");
let BillingService = BillingService_1 = class BillingService {
    constructor(prisma) {
        this.prisma = prisma;
        this.logger = new common_1.Logger(BillingService_1.name);
        this.stripe = null;
        this.isStripeConfigured = false;
        this.initializeStripe();
    }
    initializeStripe() {
        const secretKey = process.env.STRIPE_SECRET_KEY;
        if (!secretKey) {
            this.logger.warn('STRIPE_SECRET_KEY not configured. Payment features will be disabled.');
            this.isStripeConfigured = false;
            return;
        }
        if (!secretKey.startsWith('sk_')) {
            this.logger.error('Invalid STRIPE_SECRET_KEY format. Must start with "sk_"');
            this.isStripeConfigured = false;
            return;
        }
        if (secretKey.includes('your_stripe') || secretKey.includes('here') || secretKey.length < 32) {
            this.logger.warn('STRIPE_SECRET_KEY appears to be a placeholder. Payment features will be disabled.');
            this.isStripeConfigured = false;
            return;
        }
        try {
            this.stripe = new stripe_1.default(secretKey, {
                apiVersion: "2024-06-20",
            });
            this.isStripeConfigured = true;
            this.logger.log('Stripe initialized successfully');
        }
        catch (error) {
            this.logger.error('Failed to initialize Stripe:', error);
            this.isStripeConfigured = false;
        }
    }
    ensureStripeConfigured() {
        if (!this.isStripeConfigured || !this.stripe) {
            throw new common_1.BadRequestException('Payment service is not configured. Please contact support or check your Stripe API keys.');
        }
    }
    createCheckoutSession(amount, currency, metadata) {
        this.ensureStripeConfigured();
        if (!this.stripe) {
            throw new common_1.InternalServerErrorException('Payment service not available');
        }
        return this.stripe.paymentIntents
            .create({
            amount: amount,
            currency: currency,
            metadata: metadata,
            automatic_payment_methods: {
                enabled: true,
            },
        })
            .catch((err) => {
            this.logger.error('createCheckoutSession error', err);
            if (err.type === 'StripeAuthenticationError') {
                throw new common_1.BadRequestException('Invalid payment configuration. Please contact support.');
            }
            throw new common_1.InternalServerErrorException('Failed to create payment session. Please try again.');
        });
    }
    async ensureCustomerForUser(userId) {
        this.ensureStripeConfigured();
        if (!this.stripe) {
            throw new common_1.InternalServerErrorException('Payment service not available');
        }
        const user = await this.prisma.user.findUnique({ where: { id: userId } });
        if (!user)
            throw new common_1.BadRequestException('User not found');
        const sub = await this.prisma.subscription.findUnique({ where: { userId } });
        if (sub?.stripeCustomerId)
            return sub.stripeCustomerId;
        try {
            const customer = await this.stripe.customers.create({
                email: user.email,
                name: user.name || undefined,
                metadata: { userId },
            });
            await this.prisma.subscription.upsert({
                where: { userId },
                create: { userId, stripeCustomerId: customer.id, status: 'pending' },
                update: { stripeCustomerId: customer.id },
            });
            return customer.id;
        }
        catch (error) {
            this.logger.error('Failed to create Stripe customer:', error);
            if (error.type === 'StripeAuthenticationError') {
                throw new common_1.BadRequestException('Invalid payment configuration. Please contact support.');
            }
            throw new common_1.InternalServerErrorException('Failed to create customer. Please try again.');
        }
    }
    async createSubscriptionCheckoutSession(userId, priceId) {
        this.ensureStripeConfigured();
        if (!this.stripe) {
            throw new common_1.InternalServerErrorException('Payment service not available');
        }
        if (!priceId || !priceId.startsWith('price_')) {
            throw new common_1.BadRequestException('Invalid price ID format. Must start with "price_"');
        }
        try {
            const customerId = await this.ensureCustomerForUser(userId);
            const successUrl = process.env.STRIPE_SUCCESS_URL || `${process.env.FRONTEND_URL || 'http://localhost:3000'}/billing/success?session_id={CHECKOUT_SESSION_ID}`;
            const cancelUrl = process.env.STRIPE_CANCEL_URL || `${process.env.FRONTEND_URL || 'http://localhost:3000'}/billing/cancel`;
            const session = await this.stripe.checkout.sessions.create({
                mode: 'subscription',
                customer: customerId,
                line_items: [{ price: priceId, quantity: 1 }],
                success_url: successUrl,
                cancel_url: cancelUrl,
                metadata: { userId },
                subscription_data: {
                    metadata: { userId },
                },
            });
            return session;
        }
        catch (error) {
            this.logger.error('Failed to create checkout session:', error);
            if (error.type === 'StripeAuthenticationError') {
                throw new common_1.BadRequestException('Invalid payment configuration. Please contact support.');
            }
            if (error.type === 'StripeInvalidRequestError') {
                throw new common_1.BadRequestException(error.message || 'Invalid request. Please check your subscription plan.');
            }
            throw new common_1.InternalServerErrorException('Failed to create checkout session. Please try again.');
        }
    }
    async createBillingPortalSession(userId) {
        this.ensureStripeConfigured();
        if (!this.stripe) {
            throw new common_1.InternalServerErrorException('Payment service not available');
        }
        try {
            const customerId = await this.ensureCustomerForUser(userId);
            const session = await this.stripe.billingPortal.sessions.create({
                customer: customerId,
                return_url: process.env.FRONTEND_URL || 'http://localhost:3000',
            });
            return session;
        }
        catch (error) {
            this.logger.error('Failed to create billing portal session:', error);
            if (error.type === 'StripeAuthenticationError') {
                throw new common_1.BadRequestException('Invalid payment configuration. Please contact support.');
            }
            throw new common_1.InternalServerErrorException('Failed to create billing portal session. Please try again.');
        }
    }
    async cancelSubscriptionByUser(userId) {
        this.ensureStripeConfigured();
        if (!this.stripe) {
            throw new common_1.InternalServerErrorException('Payment service not available');
        }
        const sub = await this.prisma.subscription.findUnique({ where: { userId } });
        if (!sub?.stripeSubId) {
            throw new common_1.BadRequestException('No active subscription found');
        }
        try {
            const result = await this.stripe.subscriptions.cancel(sub.stripeSubId);
            await this.prisma.subscription.update({ where: { userId }, data: { status: result.status } });
            return result;
        }
        catch (error) {
            this.logger.error('Failed to cancel subscription:', error);
            if (error.type === 'StripeAuthenticationError') {
                throw new common_1.BadRequestException('Invalid payment configuration. Please contact support.');
            }
            throw new common_1.InternalServerErrorException('Failed to cancel subscription. Please try again.');
        }
    }
};
exports.BillingService = BillingService;
exports.BillingService = BillingService = BillingService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], BillingService);
//# sourceMappingURL=billing.service.js.map