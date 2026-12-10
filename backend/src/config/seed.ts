import { IntegrationType, UserRole } from "@prisma/client";
import { hash } from "bcryptjs";
import { prisma } from "./prisma.js";
import { logger } from "./logger.js";

const DEFAULT_INTEGRATIONS: Array<{
  name: string;
  displayName: string;
  type: IntegrationType;
}> = [
  { name: "n8n", displayName: "n8n Cloud", type: IntegrationType.N8N },
  { name: "postgresql", displayName: "PostgreSQL", type: IntegrationType.POSTGRESQL },
  { name: "openai", displayName: "OpenAI", type: IntegrationType.OPENAI },
  { name: "anthropic", displayName: "Anthropic", type: IntegrationType.ANTHROPIC },
  { name: "gemini", displayName: "Google Gemini", type: IntegrationType.GEMINI },
  { name: "slack", displayName: "Slack", type: IntegrationType.SLACK },
  { name: "gmail", displayName: "Gmail", type: IntegrationType.GMAIL },
  { name: "custom_rest_api", displayName: "Custom REST API", type: IntegrationType.CUSTOM_REST },
];

export async function ensureDatabaseSeeded(): Promise<void> {
  try {
    const demoEmail = process.env.SEED_DEMO_EMAIL || "agent@example.com";
    const demoPassword = process.env.SEED_DEMO_PASSWORD || "password123";
    const passwordHash = await hash(demoPassword, 10);

    await prisma.user.upsert({
      where: { email: demoEmail },
      update: {},
      create: {
        email: demoEmail,
        name: "Support Agent",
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

    logger.info("Idempotent database seed verified");
  } catch (err) {
    logger.error(err, "Startup database seed failed (non-fatal)");
  }
}
