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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const app_module_1 = require("./app.module");
const common_1 = require("@nestjs/common");
const helmet_1 = __importDefault(require("helmet"));
const cookie_parser_1 = __importDefault(require("cookie-parser"));
const pino_http_1 = __importDefault(require("pino-http"));
const bodyParser = __importStar(require("body-parser"));
const path_1 = require("path");
async function bootstrap() {
    const app = await core_1.NestFactory.create(app_module_1.AppModule, { bufferLogs: true, abortOnError: false });
    app.useStaticAssets((0, path_1.join)(process.cwd(), 'uploads'), {
        prefix: '/uploads/',
    });
    app.useGlobalPipes(new common_1.ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: false,
        transform: true,
        disableErrorMessages: false,
        validationError: {
            target: false,
            value: false,
        },
        transformOptions: {
            enableImplicitConversion: true,
        },
    }));
    const isDevelopment = process.env.NODE_ENV !== 'production';
    const allowedOrigins = [
        'http://localhost:3000',
        'http://localhost:3001',
        'http://127.0.0.1:3000',
        'http://127.0.0.1:3001',
    ];
    if (process.env.APP_URL) {
        allowedOrigins.push(process.env.APP_URL);
        console.log(`✅ Added APP_URL to CORS: ${process.env.APP_URL}`);
    }
    if (process.env.FRONTEND_URL && process.env.FRONTEND_URL !== process.env.APP_URL) {
        allowedOrigins.push(process.env.FRONTEND_URL);
        console.log(`✅ Added FRONTEND_URL to CORS: ${process.env.FRONTEND_URL}`);
    }
    if (process.env.BACKEND_URL) {
        allowedOrigins.push(process.env.BACKEND_URL);
        console.log(`✅ Added BACKEND_URL (ngrok) to CORS: ${process.env.BACKEND_URL}`);
    }
    if (process.env.ADDITIONAL_FRONTEND_URLS) {
        const additionalUrls = process.env.ADDITIONAL_FRONTEND_URLS.split(',').map(url => url.trim());
        additionalUrls.forEach(url => {
            if (url && !allowedOrigins.includes(url)) {
                allowedOrigins.push(url);
                console.log(`✅ Added additional frontend URL to CORS: ${url}`);
            }
        });
    }
    const vercelUrl = 'https://ai-marketing-agency-frontend.vercel.app';
    if (!allowedOrigins.includes(vercelUrl)) {
        allowedOrigins.push(vercelUrl);
        console.log(`✅ Added Vercel URL to CORS: ${vercelUrl}`);
    }
    console.log('🌐 CORS Configuration:');
    console.log(`   Environment: ${isDevelopment ? 'Development' : 'Production'}`);
    console.log(`   Allowed Origins:`, allowedOrigins);
    app.enableCors({
        origin: (origin, callback) => {
            if (!origin) {
                return callback(null, true);
            }
            if (isDevelopment) {
                return callback(null, true);
            }
            if (allowedOrigins.includes(origin)) {
                console.log(`✅ CORS allowed origin: ${origin}`);
                return callback(null, true);
            }
            if (origin.match(/^https:\/\/[a-z0-9-]+\.ngrok(-free)?\.app$/i) ||
                origin.match(/^https:\/\/[a-z0-9-]+\.ngrok\.io$/i)) {
                console.log(`✅ CORS allowed ngrok origin: ${origin}`);
                return callback(null, true);
            }
            if (origin.match(/^https:\/\/.*\.vercel\.app$/i)) {
                console.log(`✅ CORS allowed Vercel origin: ${origin}`);
                return callback(null, true);
            }
            console.warn(`⚠️  CORS blocked origin: ${origin}`);
            console.warn(`   Allowed origins are:`, allowedOrigins);
            console.warn(`   Also allowing: *.ngrok.io, *.ngrok-free.app, *.vercel.app`);
            callback(new Error(`Origin ${origin} not allowed by CORS`));
        },
        credentials: true,
        methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS', 'HEAD'],
        allowedHeaders: [
            'Content-Type',
            'Authorization',
            'x-org-id',
            'Accept',
            'Origin',
            'X-Requested-With',
            'Access-Control-Request-Method',
            'Access-Control-Request-Headers',
        ],
        exposedHeaders: ['Content-Type', 'Authorization'],
        maxAge: 86400,
        preflightContinue: false,
        optionsSuccessStatus: 204,
    });
    if (isDevelopment) {
        app.use((0, helmet_1.default)({
            contentSecurityPolicy: false,
            crossOriginEmbedderPolicy: false,
        }));
    }
    else {
        app.use((0, helmet_1.default)({
            contentSecurityPolicy: false,
            crossOriginEmbedderPolicy: false,
        }));
    }
    app.use((0, cookie_parser_1.default)());
    app.use((0, pino_http_1.default)({
        transport: process.env.NODE_ENV === "development" ? { target: "pino-pretty" } : undefined,
    }));
    app.use('/billing/webhook', bodyParser.raw({ type: 'application/json' }));
    const port = process.env.PORT || 3001;
    await app.listen(port);
    console.log(`🚀 Backend server is running on: http://localhost:${port}`);
    console.log(`📡 API endpoints available at: http://localhost:${port}/auth/*`);
    console.log(`🏥 Health check: http://localhost:${port}/ping`);
}
bootstrap().catch((error) => {
    console.error('❌ Failed to start the server:', error);
    console.error('Error details:', error.message);
    if (error.message?.includes('connect') || error.message?.includes('ECONNREFUSED')) {
        console.error('\n💡 Common issues:');
        console.error('   1. Database not running - Check PostgreSQL is running');
        console.error('   2. DATABASE_URL not set - Check your .env file');
        console.error('   3. Redis not running (optional but recommended)');
    }
    process.exit(1);
});
//# sourceMappingURL=main.js.map