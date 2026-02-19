"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
async function main() {
    const admin = await prisma.user.upsert({
        where: { email: "admin@example.com" },
        update: {},
        create: { email: "admin@example.com", name: "Admin", password: "12345678", role: client_1.Role.ADMIN },
    });
    const campaign = await prisma.campaign.create({
        data: {
            userId: admin.id,
            name: "Social Media Campaign",
            type: client_1.CampaignType.SOCIAL,
            status: "active",
            budget: 2000
        },
    });
    console.log("Seed complete");
}
main().finally(async () => prisma.$disconnect());
//# sourceMappingURL=seed.js.map