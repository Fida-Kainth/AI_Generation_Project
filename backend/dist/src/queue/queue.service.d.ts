import { OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JobsOptions, QueueEvents, Worker, WorkerOptions } from 'bullmq';
export type QueueWorkerSettings = Omit<WorkerOptions, 'connection' | 'prefix'>;
export interface QueueWorkerOptions {
    concurrency?: number;
    settings?: QueueWorkerSettings;
}
export declare class QueueService implements OnModuleDestroy {
    private readonly configService;
    private readonly logger;
    private readonly connection;
    private readonly queuePrefix;
    private readonly queues;
    private readonly events;
    private readonly defaultJobOptions;
    private readonly defaultConcurrency;
    constructor(configService: ConfigService);
    addJob<T = Record<string, unknown>>(queueName: string, jobName: string, data: T, options?: JobsOptions): Promise<import("bullmq").Job<any, any, string>>;
    addBulk(queueName: string, jobs: Array<{
        name: string;
        data: any;
        options?: JobsOptions;
    }>): Promise<import("bullmq").Job<any, any, string>[]>;
    createWorker<T = any, R = any>(queueName: string, processor: (job: import('bullmq').Job<T, R>) => Promise<R>, options?: QueueWorkerOptions): Worker<T, R, string>;
    getJobCounts(queueName: string): Promise<{
        [index: string]: number;
    }>;
    getQueueEvents(queueName: string): QueueEvents;
    onModuleDestroy(): Promise<void>;
    private getQueue;
    private createRedisConnection;
}
