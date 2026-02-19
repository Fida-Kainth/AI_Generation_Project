import { PrismaService } from "../prisma/prisma.service";
export declare class ReportsService {
    private prisma;
    constructor(prisma: PrismaService);
    createAndEnqueue(userId: string, periodStart: Date, periodEnd: Date): Promise<{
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
