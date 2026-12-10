import { PrismaClient, IntegrationType, UserRole } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const DEFAULT_INTEGRATIONS: Array<{
  name: string;
  displayName: string;
  type: IntegrationType;
}> = [
  { name: "n8n", displayName: "n8n Cloud", type: IntegrationType.n8n },
  { name: "postgresql", displayName: "PostgreSQL", type: IntegrationType.postgresql },
  { name: "openai", displayName: "OpenAI", type: IntegrationType.openai },
  { name: "anthropic", displayName: "Anthropic", type: IntegrationType.anthropic },
  { name: "gemini", displayName: "Google Gemini", type: IntegrationType.gemini },
  { name: "slack", displayName: "Slack", type: IntegrationType.slack },
  { name: "gmail", displayName: "Gmail", type: IntegrationType.gmail },
  { name: "custom_rest_api", displayName: "Custom REST API", type: IntegrationType.custom_rest },
];

async function main() {
  const adminEmail = process.env.SEED_ADMIN_EMAIL || "admin@smartsupport.local";
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || "Admin123!";
  const passwordHash = await bcrypt.hash(adminPassword, 12);

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      name: "System Admin",
      passwordHash,
      role: UserRole.ADMIN,
    },
  });

  for (const integration of DEFAULT_INTEGRATIONS) {
    await prisma.integration.upsert({
      where: { name: integration.name },
      update: {
        displayName: integration.displayName,
        type: integration.type,
      },
      create: {
        name: integration.name,
        displayName: integration.displayName,
        type: integration.type,
        connected: false,
        configured: false,
      },
    });
  }

  console.log("Seed completed idempotently.");
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
