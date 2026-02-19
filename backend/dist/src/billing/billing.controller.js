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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BillingController = void 0;
const common_1 = require("@nestjs/common");
const billing_service_1 = require("./billing.service");
const prisma_service_1 = require("../prisma/prisma.service");
const stripe_1 = require("stripe");
const auth_guard_1 = require("../auth/auth.guard");
let BillingController = class BillingController {
    constructor(billing, prisma) {
        this.billing = billing;
        this.prisma = prisma;
    }
    checkout(body, req) {
        const authenticatedUserId = req.user?.sub || req.user?.id;
        if (!authenticatedUserId) {
            throw new common_1.HttpException('User ID is required', common_1.HttpStatus.UNAUTHORIZED);
        }
        return this.billing.createCheckoutSession(body.amount, body.currency, { userId: authenticatedUserId });
    }
    async createSubscriptionSession(body, req) {
        const userId = req.user?.sub || req.user?.id;
        if (!userId) {
            throw new common_1.HttpException('User ID is required', common_1.HttpStatus.UNAUTHORIZED);
        }
        if (!body.priceId) {
            throw new common_1.HttpException('Price ID is required', common_1.HttpStatus.BAD_REQUEST);
        }
        try {
            const session = await this.billing.createSubscriptionCheckoutSession(userId, body.priceId);
            return { url: session.url, id: session.id };
        }
        catch (error) {
            if (error instanceof common_1.HttpException) {
                throw error;
            }
            throw new common_1.HttpException(error.message || 'Failed to create subscription session', error.status || common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async createPortalSession(body, req) {
        const userId = req.user?.sub || req.user?.id;
        if (!userId) {
            throw new common_1.HttpException('User ID is required', common_1.HttpStatus.UNAUTHORIZED);
        }
        try {
            const session = await this.billing.createBillingPortalSession(userId);
            return { url: session.url };
        }
        catch (error) {
            if (error instanceof common_1.HttpException) {
                throw error;
            }
            throw new common_1.HttpException(error.message || 'Failed to create portal session', error.status || common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async getSubscription(userId, req) {
        const requestingUserId = req.user?.sub || req.user?.id;
        if (requestingUserId !== userId) {
            throw new common_1.HttpException('Unauthorized: You can only access your own subscription', common_1.HttpStatus.FORBIDDEN);
        }
        try {
            const sub = await this.prisma.subscription.findUnique({ where: { userId } });
            return sub || null;
        }
        catch (error) {
            throw new common_1.HttpException(error.message || 'Failed to fetch subscription', common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async cancelSubscription(body, req) {
        const userId = req.user?.sub || req.user?.id;
        if (!userId) {
            throw new common_1.HttpException('User ID is required', common_1.HttpStatus.UNAUTHORIZED);
        }
        try {
            const result = await this.billing.cancelSubscriptionByUser(userId);
            return result;
        }
        catch (error) {
            if (error instanceof common_1.HttpException) {
                throw error;
            }
            throw new common_1.HttpException(error.message || 'Failed to cancel subscription', error.status || common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async webhook(req, sig) {
        const secretKey = process.env.STRIPE_SECRET_KEY;
        const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
        if (!secretKey || !webhookSecret) {
            throw new common_1.HttpException('Webhook configuration missing', common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
        if (!secretKey.startsWith('sk_')) {
            throw new common_1.HttpException('Invalid webhook configuration', common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
        const buf = req.rawBody || req.rawBody || req.body;
        const stripe = new stripe_1.Stripe(secretKey, { apiVersion: "2024-06-20" });
        let event;
        try {
            event = stripe.webhooks.constructEvent(buf, sig, webhookSecret);
        }
        catch (err) {
            throw new common_1.HttpException('Invalid webhook signature', common_1.HttpStatus.BAD_REQUEST);
        }
        switch (event.type) {
            case "customer.subscription.created":
            case "customer.subscription.updated": {
                const sub = event.data.object;
                const userId = sub.metadata?.userId;
                if (userId) {
                    await this.prisma.subscription.upsert({
                        where: { userId },
                        create: {
                            userId,
                            stripeCustomerId: typeof sub.customer === "string" ? sub.customer : sub.customer.id,
                            stripeSubId: sub.id,
                            plan: (sub.items.data[0]?.price?.id) || undefined,
                            status: sub.status,
                            currentPeriodEnd: sub.current_period_end ? new Date(sub.current_period_end * 1000) : undefined,
                        },
                        update: {
                            stripeSubId: sub.id,
                            status: sub.status,
                            currentPeriodEnd: sub.current_period_end ? new Date(sub.current_period_end * 1000) : undefined,
                        },
                    });
                }
                break;
            }
            case "invoice.payment_succeeded": {
                const invoice = event.data.object;
                const subscriptionId = invoice.subscription;
                if (subscriptionId) {
                    const sub = await stripe.subscriptions.retrieve(subscriptionId);
                    const userId = sub.metadata?.userId;
                    if (userId) {
                        await this.prisma.subscription.updateMany({
                            where: { userId },
                            data: { status: "active" }
                        });
                    }
                }
                else {
                    const userId = invoice.metadata?.userId;
                    if (userId) {
                        await this.prisma.subscription.updateMany({
                            where: { userId },
                            data: { status: "active" }
                        });
                    }
                }
                break;
            }
            case "customer.subscription.deleted": {
                const sub = event.data.object;
                const userId = sub.metadata?.userId;
                if (userId) {
                    await this.prisma.subscription.updateMany({
                        where: { userId },
                        data: { status: "canceled", stripeSubId: null },
                    });
                }
                break;
            }
            case "checkout.session.completed": {
                const session = event.data.object;
                const subscriptionId = session.subscription;
                if (subscriptionId && session.mode === 'subscription') {
                    const sub = await stripe.subscriptions.retrieve(subscriptionId);
                    const userId = sub.metadata?.userId || session.metadata?.userId;
                    if (userId) {
                        await this.prisma.subscription.upsert({
                            where: { userId },
                            create: {
                                userId,
                                stripeCustomerId: typeof sub.customer === "string" ? sub.customer : sub.customer.id,
                                stripeSubId: sub.id,
                                plan: (sub.items.data[0]?.price?.id) || undefined,
                                status: sub.status,
                                currentPeriodEnd: sub.current_period_end ? new Date(sub.current_period_end * 1000) : undefined,
                            },
                            update: {
                                stripeSubId: sub.id,
                                status: sub.status,
                                currentPeriodEnd: sub.current_period_end ? new Date(sub.current_period_end * 1000) : undefined,
                            },
                        });
                    }
                }
                break;
            }
            default:
                break;
        }
        return { received: true };
    }
};
exports.BillingController = BillingController;
__decorate([
    (0, common_1.Post)("intent"),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], BillingController.prototype, "checkout", null);
__decorate([
    (0, common_1.Post)('create-subscription-session'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], BillingController.prototype, "createSubscriptionSession", null);
__decorate([
    (0, common_1.Post)('create-portal-session'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], BillingController.prototype, "createPortalSession", null);
__decorate([
    (0, common_1.Get)('subscription/:userId'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Param)('userId')),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], BillingController.prototype, "getSubscription", null);
__decorate([
    (0, common_1.Post)('cancel-subscription'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], BillingController.prototype, "cancelSubscription", null);
__decorate([
    (0, common_1.Post)("webhook"),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Headers)("stripe-signature")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], BillingController.prototype, "webhook", null);
exports.BillingController = BillingController = __decorate([
    (0, common_1.Controller)("billing"),
    __metadata("design:paramtypes", [billing_service_1.BillingService, prisma_service_1.PrismaService])
], BillingController);
//# sourceMappingURL=billing.controller.js.map