import { OnModuleInit } from '@nestjs/common';
import { QueueService } from '../queue/queue.service';
import { WorkflowsService } from './workflows.service';
export declare class WorkflowProcessor implements OnModuleInit {
    private readonly queueService;
    private readonly workflowsService;
    private readonly logger;
    constructor(queueService: QueueService, workflowsService: WorkflowsService);
    onModuleInit(): void;
    private registerWorkflowWorker;
    private registerKeywordWorker;
    private registerContentWorker;
    private registerImageWorker;
    private registerSocialWorker;
    private registerOutreachWorker;
    private registerAnalyticsWorker;
    private safeProcess;
}
