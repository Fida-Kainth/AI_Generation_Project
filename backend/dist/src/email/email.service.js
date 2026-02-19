"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var EmailService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmailService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const nodemailer = __importStar(require("nodemailer"));
let EmailService = EmailService_1 = class EmailService {
    constructor(configService) {
        this.configService = configService;
        this.logger = new common_1.Logger(EmailService_1.name);
        this.transporter = null;
        this.initializeTransporter();
    }
    initializeTransporter() {
        const emailProvider = this.configService.get('EMAIL_PROVIDER') || 'console';
        if (emailProvider === 'smtp') {
            this.transporter = nodemailer.createTransport({
                host: this.configService.get('EMAIL_HOST'),
                port: parseInt(this.configService.get('EMAIL_PORT') || '587'),
                secure: this.configService.get('EMAIL_SECURE') === 'true',
                auth: {
                    user: this.configService.get('EMAIL_USER'),
                    pass: this.configService.get('EMAIL_PASSWORD'),
                },
            });
            this.logger.log('Email service initialized with SMTP');
        }
        else if (emailProvider === 'sendgrid') {
            const sendGridApiKey = this.configService.get('SENDGRID_API_KEY');
            if (sendGridApiKey) {
                this.transporter = nodemailer.createTransport({
                    service: 'SendGrid',
                    auth: {
                        user: 'apikey',
                        pass: sendGridApiKey,
                    },
                });
                this.logger.log('Email service initialized with SendGrid');
            }
            else {
                this.logger.warn('SendGrid API key not found, falling back to console logging');
                this.transporter = null;
            }
        }
        else if (emailProvider === 'gmail') {
            this.transporter = nodemailer.createTransport({
                service: 'gmail',
                auth: {
                    user: this.configService.get('GMAIL_USER'),
                    pass: this.configService.get('GMAIL_APP_PASSWORD'),
                },
            });
            this.logger.log('Email service initialized with Gmail');
        }
        else {
            this.logger.warn('Email provider not configured or set to console mode. Emails will be logged to console.');
            this.transporter = null;
        }
    }
    async sendPasswordResetEmail(email, resetLink, userName) {
        const subject = 'Password Reset Request';
        const htmlContent = this.getPasswordResetEmailTemplate(userName || 'User', resetLink);
        await this.sendEmail(email, subject, htmlContent);
    }
    async sendEmail(to, subject, html, from) {
        const fromEmail = from || this.configService.get('EMAIL_FROM') || 'noreply@ai-marketing-agency.com';
        try {
            if (this.transporter) {
                await this.transporter.sendMail({
                    from: fromEmail,
                    to,
                    subject,
                    html,
                });
                this.logger.log(`Email sent successfully to ${to}`);
            }
            else {
                this.logger.log('\n=== EMAIL TO BE SENT ===');
                this.logger.log(`To: ${to}`);
                this.logger.log(`From: ${fromEmail}`);
                this.logger.log(`Subject: ${subject}`);
                this.logger.log(`HTML Content: ${html}`);
                this.logger.log('=======================\n');
            }
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            this.logger.error(`Failed to send email to ${to}: ${msg}`);
            throw error;
        }
    }
    getPasswordResetEmailTemplate(userName, resetLink) {
        return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <style>
          body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
            background-color: #f4f4f4;
          }
          .container {
            background-color: #ffffff;
            border-radius: 8px;
            padding: 40px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
          }
          .header {
            text-align: center;
            margin-bottom: 30px;
          }
          .logo {
            font-size: 24px;
            font-weight: bold;
            color: #8b5cf6;
            margin-bottom: 10px;
          }
          .content {
            margin-bottom: 30px;
          }
          .button {
            display: inline-block;
            padding: 14px 28px;
            background-color: #8b5cf6;
            color: #ffffff;
            text-decoration: none;
            border-radius: 6px;
            font-weight: bold;
            text-align: center;
            margin: 20px 0;
          }
          .button:hover {
            background-color: #7c3aed;
          }
          .footer {
            margin-top: 30px;
            padding-top: 20px;
            border-top: 1px solid #e5e7eb;
            font-size: 12px;
            color: #6b7280;
            text-align: center;
          }
          .warning {
            background-color: #fef3c7;
            border-left: 4px solid #f59e0b;
            padding: 12px;
            margin: 20px 0;
            border-radius: 4px;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <div class="logo">AI Marketing Pro</div>
          </div>
          
          <div class="content">
            <h2>Password Reset Request</h2>
            <p>Hello ${userName},</p>
            <p>We received a request to reset your password for your AI Marketing Pro account. Click the button below to create a new password:</p>
            
            <div style="text-align: center;">
              <a href="${resetLink}" class="button">Reset Password</a>
            </div>
            
            <div class="warning">
              <strong>⚠️ Security Notice:</strong> This link will expire in 1 hour. If you didn't request this password reset, please ignore this email or contact support if you have concerns.
            </div>
            
            <p>Or copy and paste this link into your browser:</p>
            <p style="word-break: break-all; color: #6b7280; font-size: 12px;">${resetLink}</p>
          </div>
          
          <div class="footer">
            <p>This email was sent by AI Marketing Pro. If you have any questions, please contact our support team.</p>
            <p>&copy; ${new Date().getFullYear()} AI Marketing Pro. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `;
    }
};
exports.EmailService = EmailService;
exports.EmailService = EmailService = EmailService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], EmailService);
//# sourceMappingURL=email.service.js.map