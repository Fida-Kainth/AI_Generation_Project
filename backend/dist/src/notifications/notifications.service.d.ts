import { ConfigService } from '@nestjs/config';
import { EmailService } from '../email/email.service';
export interface WorkflowNotificationContext {
    runId: string;
    jobId?: string;
    campaignName?: string | null;
    userEmail?: string | null;
    message: string;
    errorStack?: string;
    severity?: 'info' | 'warning' | 'critical';
}
export declare class NotificationsService {
    private readonly config;
    private readonly emailService;
    private readonly logger;
    private readonly slackWebhook;
    private readonly alertEmails;
    constructor(config: ConfigService, emailService: EmailService);
    notifyWorkflowFailure(context: WorkflowNotificationContext): Promise<void>;
    notifyWorkflowRecovery(context: WorkflowNotificationContext): Promise<void>;
    notifyWorkflowUpdate(context: WorkflowNotificationContext): Promise<void>;
    private buildNotificationPayload;
    private sendEmailNotification;
    private sendSlackNotification;
}
