import { ConfigService } from '@nestjs/config';
export declare class EmailService {
    private configService;
    private readonly logger;
    private transporter;
    constructor(configService: ConfigService);
    private initializeTransporter;
    sendPasswordResetEmail(email: string, resetLink: string, userName?: string): Promise<void>;
    sendEmail(to: string, subject: string, html: string, from?: string): Promise<void>;
    private getPasswordResetEmailTemplate;
}
