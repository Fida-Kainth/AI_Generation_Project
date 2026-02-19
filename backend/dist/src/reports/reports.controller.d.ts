import { ReportsService } from "./reports.service";
export declare class ReportsController {
    private readonly service;
    constructor(service: ReportsService);
    generate(body: {
        clientId: string;
        periodStart: string;
        periodEnd: string;
    }, req: any): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
        metrics: import("@prisma/client/runtime/library").JsonValue;
        clientId: string | null;
        periodStart: Date;
        periodEnd: Date;
        pdfUrl: string | null;
    }>;
    get(id: string): import(".prisma/client").Prisma.Prisma__ReportClient<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
        metrics: import("@prisma/client/runtime/library").JsonValue;
        clientId: string | null;
        periodStart: Date;
        periodEnd: Date;
        pdfUrl: string | null;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import(".prisma/client").Prisma.PrismaClientOptions>;
}
