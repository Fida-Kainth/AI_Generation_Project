"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.reportWorker = void 0;
const bullmq_1 = require("bullmq");
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
exports.reportWorker = new bullmq_1.Worker("reports", async (job) => {
    const { reportId } = job.data;
    const pdfUrl = `https://example-bucket.s3.amazonaws.com/reports/${reportId}.pdf`;
    await prisma.report.update({ where: { id: reportId }, data: { metrics: { stub: true }, pdfUrl } });
    return { reportId, pdfUrl };
});
//# sourceMappingURL=report.worker.js.map