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
var QueueService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.QueueService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const bullmq_1 = require("bullmq");
const ioredis_1 = __importDefault(require("ioredis"));
let QueueService = QueueService_1 = class QueueService {
    constructor(configService) {
        this.configService = configService;
        this.logger = new common_1.Logger(QueueService_1.name);
        this.queues = new Map();
        this.events = new Map();
        this.queuePrefix =
            this.configService.get('QUEUE_PREFIX') ||
                this.configService.get('APP_NAME') ||
                'ai-marketing';
        const attempts = Number(this.configService.get('QUEUE_DEFAULT_ATTEMPTS') ?? 5);
        const concurrency = Number(this.configService.get('QUEUE_DEFAULT_CONCURRENCY') ?? 5);
        const backoffDelay = Number(this.configService.get('QUEUE_BACKOFF_DELAY_MS') ?? 5000);
        this.defaultJobOptions = {
            attempts,
            removeOnComplete: true,
            removeOnFail: false,
            backoff: {
                type: 'exponential',
                delay: backoffDelay,
            },
        };
        this.defaultConcurrency = concurrency;
        this.connection = this.createRedisConnection(this.queuePrefix);
        this.logger.log(`QueueService initialized with prefix "${this.queuePrefix}", attempts=${attempts}, concurrency=${concurrency}`);
    }
    async addJob(queueName, jobName, data, options) {
        const queue = this.getQueue(queueName);
        return queue.add(jobName, data, {
            ...this.defaultJobOptions,
            ...options,
        });
    }
    async addBulk(queueName, jobs) {
        const queue = this.getQueue(queueName);
        return queue.addBulk(jobs.map((job) => ({
            name: job.name,
            data: job.data,
            opts: {
                ...this.defaultJobOptions,
                ...job.options,
            },
        })));
    }
    createWorker(queueName, processor, options) {
        const worker = new bullmq_1.Worker(queueName, processor, {
            prefix: this.queuePrefix,
            connection: this.connection,
            concurrency: options?.concurrency ?? this.defaultConcurrency,
            ...options?.settings,
        });
        worker.on('completed', (job) => {
            this.logger.debug(`Queue "${queueName}" job "${job.name}" completed (id=${job.id}).`);
        });
        worker.on('failed', (job, err) => {
            this.logger.error(`Queue "${queueName}" job "${job?.name}" failed (id=${job?.id}): ${err?.message}`, err?.stack);
        });
        return worker;
    }
    async getJobCounts(queueName) {
        const queue = this.getQueue(queueName);
        return queue.getJobCounts('wait', 'active', 'delayed', 'failed', 'completed');
    }
    getQueueEvents(queueName) {
        if (!this.events.has(queueName)) {
            this.events.set(queueName, new bullmq_1.QueueEvents(queueName, {
                prefix: this.queuePrefix,
                connection: this.connection,
            }));
        }
        return this.events.get(queueName);
    }
    async onModuleDestroy() {
        this.logger.log('Shutting down queues and Redis connection...');
        for (const queue of this.queues.values()) {
            await queue.close();
        }
        for (const events of this.events.values()) {
            await events.close();
        }
        await this.connection.quit();
    }
    getQueue(queueName) {
        if (!this.queues.has(queueName)) {
            this.logger.log(`Creating queue "${queueName}"`);
            const queue = new bullmq_1.Queue(queueName, {
                prefix: this.queuePrefix,
                connection: this.connection,
                defaultJobOptions: this.defaultJobOptions,
            });
            this.queues.set(queueName, queue);
        }
        return this.queues.get(queueName);
    }
    createRedisConnection(prefix) {
        const redisUrl = this.configService.get('REDIS_URL');
        const enableTLS = this.configService.get('REDIS_TLS') === 'true' ||
            this.configService.get('REDIS_TLS') === '1';
        let connection;
        if (redisUrl) {
            connection = new ioredis_1.default(redisUrl, {
                maxRetriesPerRequest: null,
                tls: enableTLS ? {} : undefined,
                retryStrategy: (times) => {
                    const delay = Math.min(times * 50, 2000);
                    if (times > 10) {
                        this.logger.warn('Redis connection failed after 10 retries. Queue features will be unavailable.');
                        return null;
                    }
                    return delay;
                },
                lazyConnect: true,
            });
        }
        else {
            const options = {
                host: this.configService.get('REDIS_HOST') ?? '127.0.0.1',
                port: Number(this.configService.get('REDIS_PORT') ?? 6379),
                db: Number(this.configService.get('REDIS_DB') ?? 0),
                username: this.configService.get('REDIS_USERNAME'),
                password: this.configService.get('REDIS_PASSWORD'),
                maxRetriesPerRequest: null,
                retryStrategy: (times) => {
                    const delay = Math.min(times * 50, 2000);
                    if (times > 10) {
                        this.logger.warn('Redis connection failed after 10 retries. Queue features will be unavailable.');
                        return null;
                    }
                    return delay;
                },
                lazyConnect: true,
            };
            if (enableTLS) {
                options.tls = {};
            }
            connection = new ioredis_1.default(options);
        }
        connection.on('error', (err) => {
            this.logger.warn(`Redis connection error: ${err.message}. Queue features may be unavailable.`);
        });
        connection.on('connect', () => {
            this.logger.log('Connected to Redis successfully.');
        });
        connection.on('close', () => {
            this.logger.warn('Redis connection closed.');
        });
        connection.connect().catch((err) => {
            this.logger.warn(`Redis connection failed: ${err.message}. Queue features will be unavailable until Redis is started.`);
        });
        return connection;
    }
};
exports.QueueService = QueueService;
exports.QueueService = QueueService = QueueService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], QueueService);
//# sourceMappingURL=queue.service.js.map