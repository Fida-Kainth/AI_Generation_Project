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
var NotificationsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationsService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const email_service_1 = require("../email/email.service");
let NotificationsService = NotificationsService_1 = class NotificationsService {
    constructor(config, emailService) {
        this.config = config;
        this.emailService = emailService;
        this.logger = new common_1.Logger(NotificationsService_1.name);
        this.alertEmails = [];
        this.slackWebhook = this.config.get('SLACK_WEBHOOK_URL') || undefined;
        const alertRecipients = this.config.get('ALERT_EMAILS');
        if (alertRecipients) {
            this.alertEmails = alertRecipients
                .split(',')
                .map((email) => email.trim())
                .filter(Boolean);
        }
    }
    async notifyWorkflowFailure(context) {
        const payload = this.buildNotificationPayload('Workflow Failure', context);
        await Promise.allSettled([
            this.sendSlackNotification(payload),
            this.sendEmailNotification(payload, context.userEmail),
        ]);
    }
    async notifyWorkflowRecovery(context) {
        const payload = this.buildNotificationPayload('Workflow Recovered', context);
        await Promise.allSettled([
            this.sendSlackNotification(payload),
            this.sendEmailNotification(payload, context.userEmail),
        ]);
    }
    async notifyWorkflowUpdate(context) {
        const payload = this.buildNotificationPayload('Workflow Update', context);
        await Promise.allSettled([
            this.sendSlackNotification(payload),
            this.sendEmailNotification(payload, context.userEmail, false),
        ]);
    }
    buildNotificationPayload(title, context) {
        return {
            title,
            message: context.message,
            runId: context.runId,
            jobId: context.jobId,
            campaignName: context.campaignName,
            severity: context.severity ?? 'warning',
            errorStack: context.errorStack,
            timestamp: new Date().toISOString(),
        };
    }
    async sendEmailNotification(payload, userEmail, includeAdmins = true) {
        const recipients = new Set();
        if (includeAdmins) {
            this.alertEmails.forEach((email) => recipients.add(email));
        }
        if (userEmail) {
            recipients.add(userEmail);
        }
        if (recipients.size === 0) {
            return;
        }
        const subject = `[${payload.severity.toUpperCase()}] ${payload.title} (Run ${payload.runId})`;
        const html = `
      <h2>${payload.title}</h2>
      <p>${payload.message}</p>
      <ul>
        <li><strong>Workflow Run:</strong> ${payload.runId}</li>
        ${payload.jobId
            ? `<li><strong>Job:</strong> ${payload.jobId}</li>`
            : ''}
        ${payload.campaignName
            ? `<li><strong>Campaign:</strong> ${payload.campaignName}</li>`
            : ''}
        <li><strong>Severity:</strong> ${payload.severity}</li>
        <li><strong>Timestamp:</strong> ${payload.timestamp}</li>
      </ul>
      ${payload.errorStack
            ? `<pre style="background:#111;color:#f5f5f5;padding:12px;border-radius:4px;">${payload.errorStack}</pre>`
            : ''}
    `;
        await Promise.all(Array.from(recipients).map((recipient) => this.emailService
            .sendEmail(recipient, subject, html)
            .catch((error) => this.logger.error(`Failed to send workflow email notification to ${recipient}: ${error instanceof Error ? error.message : String(error)}`))));
    }
    async sendSlackNotification(payload) {
        if (!this.slackWebhook) {
            return;
        }
        try {
            await fetch(this.slackWebhook, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    text: `*${payload.title}*\n${payload.message}\n• Run: ${payload.runId}${payload.jobId ? `\n• Job: ${payload.jobId}` : ''}${payload.campaignName ? `\n• Campaign: ${payload.campaignName}` : ''}\n• Severity: ${payload.severity}\n• Timestamp: ${payload.timestamp}`,
                }),
            });
        }
        catch (error) {
            this.logger.error(`Failed to send Slack notification: ${error instanceof Error ? error.message : String(error)}`);
        }
    }
};
exports.NotificationsService = NotificationsService;
exports.NotificationsService = NotificationsService = NotificationsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService,
        email_service_1.EmailService])
], NotificationsService);
//# sourceMappingURL=notifications.service.js.map