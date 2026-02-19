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
var WorkflowProcessor_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.WorkflowProcessor = void 0;
const common_1 = require("@nestjs/common");
const queue_service_1 = require("../queue/queue.service");
const queue_constants_1 = require("../queue/queue.constants");
const workflows_service_1 = require("./workflows.service");
const workflows_constants_1 = require("./workflows.constants");
let WorkflowProcessor = WorkflowProcessor_1 = class WorkflowProcessor {
    constructor(queueService, workflowsService) {
        this.queueService = queueService;
        this.workflowsService = workflowsService;
        this.logger = new common_1.Logger(WorkflowProcessor_1.name);
    }
    onModuleInit() {
        this.registerWorkflowWorker();
        this.registerKeywordWorker();
        this.registerContentWorker();
        this.registerImageWorker();
        this.registerSocialWorker();
        this.registerOutreachWorker();
        this.registerAnalyticsWorker();
    }
    registerWorkflowWorker() {
        this.queueService.createWorker(queue_constants_1.QueueName.WORKFLOW, async (job) => {
            if (job.name === workflows_constants_1.WORKFLOW_JOB_NAMES.DISPATCH) {
                await this.workflowsService.dispatchWorkflow(job.data);
            }
            else if (job.name === workflows_constants_1.WORKFLOW_JOB_NAMES.REFRESH) {
                await this.workflowsService.dispatchWorkflow({
                    runId: job.data.runId,
                    reason: 'manual',
                });
            }
            else {
                this.logger.warn(`Unknown workflow job name "${job.name}". Skipping.`);
            }
        }, { concurrency: 2 });
    }
    registerKeywordWorker() {
        this.queueService.createWorker(queue_constants_1.QueueName.KEYWORDS, (job) => this.safeProcess(job, this.workflowsService.processKeywordJob.bind(this.workflowsService)), { concurrency: 1 });
    }
    registerContentWorker() {
        this.queueService.createWorker(queue_constants_1.QueueName.CONTENT, (job) => this.safeProcess(job, this.workflowsService.processContentJob.bind(this.workflowsService)), { concurrency: 1 });
    }
    registerImageWorker() {
        this.queueService.createWorker(queue_constants_1.QueueName.IMAGE, (job) => this.safeProcess(job, this.workflowsService.processImageJob.bind(this.workflowsService)), { concurrency: 1 });
    }
    registerSocialWorker() {
        this.queueService.createWorker(queue_constants_1.QueueName.SOCIAL, (job) => this.safeProcess(job, async (payload) => {
            if (job.name === 'social.publish') {
                await this.workflowsService.processSocialPublishJob(payload);
            }
            else {
                await this.workflowsService.processSocialJob(payload);
            }
        }), { concurrency: 2 });
    }
    registerOutreachWorker() {
        this.queueService.createWorker(queue_constants_1.QueueName.OUTREACH, (job) => this.safeProcess(job, this.workflowsService.processOutreachJob.bind(this.workflowsService)), { concurrency: 1 });
    }
    registerAnalyticsWorker() {
        this.queueService.createWorker(queue_constants_1.QueueName.ANALYTICS, (job) => this.safeProcess(job, this.workflowsService.processAnalyticsJob.bind(this.workflowsService)), { concurrency: 1 });
    }
    async safeProcess(job, handler) {
        try {
            await handler(job.data);
        }
        catch (error) {
            const message = error instanceof Error ? error.message : String(error);
            this.logger.error(`Job "${job.name}" failed for workflow ${job.data?.runId}: ${message}`, error instanceof Error ? error.stack : undefined);
            throw error;
        }
    }
};
exports.WorkflowProcessor = WorkflowProcessor;
exports.WorkflowProcessor = WorkflowProcessor = WorkflowProcessor_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [queue_service_1.QueueService,
        workflows_service_1.WorkflowsService])
], WorkflowProcessor);
//# sourceMappingURL=workflow.processor.js.map