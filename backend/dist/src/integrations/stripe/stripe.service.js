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
var StripeService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.StripeService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const stripe_1 = __importDefault(require("stripe"));
let StripeService = StripeService_1 = class StripeService {
    constructor(configService) {
        this.configService = configService;
        this.logger = new common_1.Logger(StripeService_1.name);
        this.isConfigured = false;
        this.initializeStripe();
    }
    initializeStripe() {
        const secretKey = this.configService.get('STRIPE_SECRET_KEY');
        const publishableKey = this.configService.get('STRIPE_PUBLISHABLE_KEY');
        if (secretKey && secretKey !== 'your_stripe_secret_key_here') {
            this.stripe = new stripe_1.default(secretKey, {
                apiVersion: '2024-06-20',
            });
            this.isConfigured = true;
            this.logger.log('Stripe service initialized successfully');
        }
        else {
            this.logger.warn('Stripe API keys not configured. Service will use mock responses.');
        }
    }
    async createCustomer(email, name, metadata) {
        try {
            if (!this.isConfigured) {
                return this.createMockCustomer(email, name, metadata);
            }
            this.logger.log(`Creating Stripe customer for email: ${email}`);
            const customer = await this.stripe.customers.create({
                email,
                name,
                metadata,
            });
            return {
                id: customer.id,
                email: customer.email || email,
                name: customer.name || name,
                metadata: customer.metadata,
            };
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            this.logger.error(`Failed to create customer: ${msg}`);
            throw error;
        }
    }
    async getCustomer(customerId) {
        try {
            if (!this.isConfigured) {
                return this.getMockCustomer(customerId);
            }
            const customerRaw = await this.stripe.customers.retrieve(customerId);
            if ('deleted' in customerRaw && customerRaw.deleted) {
                throw new Error('Customer has been deleted');
            }
            const customer = customerRaw;
            return {
                id: customer.id,
                email: customer.email || '',
                name: customer.name || undefined,
                metadata: customer.metadata,
            };
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            this.logger.error(`Failed to get customer: ${msg}`);
            throw error;
        }
    }
    async createSubscription(customerId, priceId, metadata) {
        try {
            if (!this.isConfigured) {
                return this.createMockSubscription(customerId, priceId, metadata);
            }
            this.logger.log(`Creating subscription for customer: ${customerId}`);
            const subscription = await this.stripe.subscriptions.create({
                customer: customerId,
                items: [{ price: priceId }],
                metadata,
                expand: ['latest_invoice.payment_intent'],
            });
            return {
                id: subscription.id,
                customerId: subscription.customer,
                priceId: subscription.items.data[0].price.id,
                status: subscription.status,
                currentPeriodEnd: new Date(subscription.current_period_end * 1000),
                cancelAtPeriodEnd: subscription.cancel_at_period_end,
            };
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            this.logger.error(`Failed to create subscription: ${msg}`);
            throw error;
        }
    }
    async cancelSubscription(subscriptionId, immediately = false) {
        try {
            if (!this.isConfigured) {
                return this.cancelMockSubscription(subscriptionId);
            }
            this.logger.log(`Canceling subscription: ${subscriptionId}`);
            const subscription = immediately
                ? await this.stripe.subscriptions.cancel(subscriptionId)
                : await this.stripe.subscriptions.update(subscriptionId, {
                    cancel_at_period_end: true,
                });
            return {
                id: subscription.id,
                customerId: subscription.customer,
                priceId: subscription.items.data[0].price.id,
                status: subscription.status,
                currentPeriodEnd: new Date(subscription.current_period_end * 1000),
                cancelAtPeriodEnd: subscription.cancel_at_period_end,
            };
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            this.logger.error(`Failed to cancel subscription: ${msg}`);
            throw error;
        }
    }
    async createPaymentIntent(amount, currency = 'usd', customerId, metadata) {
        try {
            if (!this.isConfigured) {
                return this.createMockPaymentIntent(amount, currency, customerId, metadata);
            }
            this.logger.log(`Creating payment intent for amount: ${amount} ${currency}`);
            const paymentIntent = await this.stripe.paymentIntents.create({
                amount: Math.round(amount * 100),
                currency,
                customer: customerId,
                metadata,
                automatic_payment_methods: {
                    enabled: true,
                },
            });
            return {
                id: paymentIntent.id,
                clientSecret: paymentIntent.client_secret,
                amount: paymentIntent.amount,
                currency: paymentIntent.currency,
                status: paymentIntent.status,
            };
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            this.logger.error(`Failed to create payment intent: ${msg}`);
            throw error;
        }
    }
    async createCheckoutSession(customerId, priceId, successUrl, cancelUrl, metadata) {
        try {
            if (!this.isConfigured) {
                return this.createMockCheckoutSession(customerId, priceId, successUrl, cancelUrl, metadata);
            }
            this.logger.log(`Creating checkout session for customer: ${customerId}`);
            const session = await this.stripe.checkout.sessions.create({
                customer: customerId,
                payment_method_types: ['card'],
                line_items: [
                    {
                        price: priceId,
                        quantity: 1,
                    },
                ],
                mode: 'subscription',
                success_url: successUrl,
                cancel_url: cancelUrl,
                metadata,
            });
            return {
                id: session.id,
                url: session.url,
                customerId: session.customer,
                priceId,
                status: session.payment_status,
            };
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            this.logger.error(`Failed to create checkout session: ${msg}`);
            throw error;
        }
    }
    async getInvoice(invoiceId) {
        try {
            if (!this.isConfigured) {
                return this.getMockInvoice(invoiceId);
            }
            const invoice = await this.stripe.invoices.retrieve(invoiceId);
            return {
                id: invoice.id,
                customerId: invoice.customer,
                amount: invoice.amount_paid,
                currency: invoice.currency,
                status: invoice.status || 'draft',
                dueDate: invoice.due_date ? new Date(invoice.due_date * 1000) : undefined,
                paidAt: invoice.status_transitions?.paid_at ? new Date(invoice.status_transitions.paid_at * 1000) : undefined,
            };
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            this.logger.error(`Failed to get invoice: ${msg}`);
            throw error;
        }
    }
    async handleWebhook(payload, signature) {
        try {
            if (!this.isConfigured) {
                return this.handleMockWebhook(payload);
            }
            const webhookSecret = this.configService.get('STRIPE_WEBHOOK_SECRET');
            if (!webhookSecret) {
                throw new Error('Webhook secret not configured');
            }
            const event = this.stripe.webhooks.constructEvent(payload, signature, webhookSecret);
            this.logger.log(`Handling webhook event: ${event.type}`);
            switch (event.type) {
                case 'customer.subscription.created':
                    return this.handleSubscriptionCreated(event.data.object);
                case 'customer.subscription.updated':
                    return this.handleSubscriptionUpdated(event.data.object);
                case 'customer.subscription.deleted':
                    return this.handleSubscriptionDeleted(event.data.object);
                case 'invoice.payment_succeeded':
                    return this.handlePaymentSucceeded(event.data.object);
                case 'invoice.payment_failed':
                    return this.handlePaymentFailed(event.data.object);
                default:
                    this.logger.warn(`Unhandled webhook event type: ${event.type}`);
                    return { received: true };
            }
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            this.logger.error(`Failed to handle webhook: ${msg}`);
            throw error;
        }
    }
    async getSubscription(subscriptionId) {
        try {
            if (!this.isConfigured) {
                return this.getMockSubscription(subscriptionId);
            }
            const subscription = await this.stripe.subscriptions.retrieve(subscriptionId);
            return {
                id: subscription.id,
                customerId: subscription.customer,
                priceId: subscription.items.data[0].price.id,
                status: subscription.status,
                currentPeriodEnd: new Date(subscription.current_period_end * 1000),
                cancelAtPeriodEnd: subscription.cancel_at_period_end,
            };
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            this.logger.error(`Failed to get subscription: ${msg}`);
            throw error;
        }
    }
    async handleSubscriptionCreated(subscription) {
        this.logger.log(`Subscription created: ${subscription.id}`);
        return { processed: true, event: 'subscription.created' };
    }
    async handleSubscriptionUpdated(subscription) {
        this.logger.log(`Subscription updated: ${subscription.id}`);
        return { processed: true, event: 'subscription.updated' };
    }
    async handleSubscriptionDeleted(subscription) {
        this.logger.log(`Subscription deleted: ${subscription.id}`);
        return { processed: true, event: 'subscription.deleted' };
    }
    async handlePaymentSucceeded(invoice) {
        this.logger.log(`Payment succeeded for invoice: ${invoice.id}`);
        return { processed: true, event: 'payment.succeeded' };
    }
    async handlePaymentFailed(invoice) {
        this.logger.log(`Payment failed for invoice: ${invoice.id}`);
        return { processed: true, event: 'payment.failed' };
    }
    createMockCustomer(email, name, metadata) {
        return {
            id: `cus_mock_${Date.now()}`,
            email,
            name,
            metadata,
        };
    }
    getMockCustomer(customerId) {
        return {
            id: customerId,
            email: 'mock@example.com',
            name: 'Mock Customer',
            metadata: {},
        };
    }
    createMockSubscription(customerId, priceId, metadata) {
        return {
            id: `sub_mock_${Date.now()}`,
            customerId,
            priceId,
            status: 'active',
            currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
            cancelAtPeriodEnd: false,
        };
    }
    cancelMockSubscription(subscriptionId) {
        return {
            id: subscriptionId,
            customerId: 'cus_mock',
            priceId: 'price_mock',
            status: 'canceled',
            currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
            cancelAtPeriodEnd: false,
        };
    }
    getMockSubscription(subscriptionId) {
        return {
            id: subscriptionId,
            customerId: 'cus_mock',
            priceId: 'price_mock',
            status: 'active',
            currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
            cancelAtPeriodEnd: false,
        };
    }
    createMockPaymentIntent(amount, currency, customerId, metadata) {
        return {
            id: `pi_mock_${Date.now()}`,
            clientSecret: `pi_mock_${Date.now()}_secret_mock`,
            amount: Math.round(amount * 100),
            currency,
            status: 'requires_payment_method',
            customer: customerId,
            metadata,
        };
    }
    createMockCheckoutSession(customerId, priceId, successUrl, cancelUrl, metadata) {
        return {
            id: `cs_mock_${Date.now()}`,
            url: 'https://checkout.stripe.com/mock',
            customerId,
            priceId,
            status: 'open',
            metadata,
        };
    }
    getMockInvoice(invoiceId) {
        return {
            id: invoiceId,
            customerId: 'cus_mock',
            amount: 9999,
            currency: 'usd',
            status: 'paid',
            dueDate: new Date(),
            paidAt: new Date(),
        };
    }
    handleMockWebhook(payload) {
        this.logger.log('Handling mock webhook');
        return { processed: true, mock: true };
    }
};
exports.StripeService = StripeService;
exports.StripeService = StripeService = StripeService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], StripeService);
//# sourceMappingURL=stripe.service.js.map