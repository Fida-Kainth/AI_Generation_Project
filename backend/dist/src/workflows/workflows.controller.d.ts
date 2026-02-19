import { WorkflowsService } from './workflows.service';
import { WorkflowRunStatus } from '@prisma/client';
export declare class WorkflowsController {
    private readonly workflows;
    constructor(workflows: WorkflowsService);
    listRuns(req: any, status?: WorkflowRunStatus): Promise<{
        id: string;
        status: import(".prisma/client").$Enums.WorkflowRunStatus;
        progress: number;
        startedAt: Date | null;
        completedAt: Date | null;
        pausedAt: Date | null;
        campaign: {
            id: string;
            name: string;
        } | null;
        templateId: string | null;
        totalJobs: number;
        failedJobs: number;
        queuedJobs: number;
        metadata: import("@prisma/client/runtime/library").JsonValue;
        createdAt: Date;
    }[]>;
    getRun(id: string, req: any): Promise<{
        user: {
            id: string;
            email: string;
        };
        campaign: {
            id: string;
            name: string;
        } | null;
        jobs: {
            error: string | null;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            result: import("@prisma/client/runtime/library").JsonValue | null;
            status: import(".prisma/client").$Enums.WorkflowJobStatus;
            metadata: import("@prisma/client/runtime/library").JsonValue | null;
            startedAt: Date | null;
            completedAt: Date | null;
            runId: string;
            stepId: string;
            queueName: string | null;
            jobName: string | null;
            payload: import("@prisma/client/runtime/library").JsonValue | null;
            errorMessage: string | null;
            maxAttempts: number | null;
            attempts: number;
            scheduledFor: Date | null;
            failedAt: Date | null;
        }[];
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
        status: import(".prisma/client").$Enums.WorkflowRunStatus;
        metadata: import("@prisma/client/runtime/library").JsonValue | null;
        campaignId: string | null;
        templateId: string | null;
        progress: number;
        pausedAt: Date | null;
        startedAt: Date | null;
        completedAt: Date | null;
    }>;
    pauseRun(id: string, req: any): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
        status: import(".prisma/client").$Enums.WorkflowRunStatus;
        metadata: import("@prisma/client/runtime/library").JsonValue | null;
        campaignId: string | null;
        templateId: string | null;
        progress: number;
        pausedAt: Date | null;
        startedAt: Date | null;
        completedAt: Date | null;
    }>;
    resumeRun(id: string, req: any): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
        status: import(".prisma/client").$Enums.WorkflowRunStatus;
        metadata: import("@prisma/client/runtime/library").JsonValue | null;
        campaignId: string | null;
        templateId: string | null;
        progress: number;
        pausedAt: Date | null;
        startedAt: Date | null;
        completedAt: Date | null;
    }>;
    retryJob(id: string, req: any): Promise<{
        error: string | null;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        result: import("@prisma/client/runtime/library").JsonValue | null;
        status: import(".prisma/client").$Enums.WorkflowJobStatus;
        metadata: import("@prisma/client/runtime/library").JsonValue | null;
        startedAt: Date | null;
        completedAt: Date | null;
        runId: string;
        stepId: string;
        queueName: string | null;
        jobName: string | null;
        payload: import("@prisma/client/runtime/library").JsonValue | null;
        errorMessage: string | null;
        maxAttempts: number | null;
        attempts: number;
        scheduledFor: Date | null;
        failedAt: Date | null;
    }>;
}
