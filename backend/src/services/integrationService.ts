import { Prisma } from "@prisma/client";
import { prisma } from "../config/prisma.js";
import { logger } from "../config/logger.js";

export type IntegrationName =
  | "n8n"
  | "postgresql"
  | "openai"
  | "anthropic"
  | "gemini"
  | "slack"
  | "gmail"
  | "custom_rest";

export interface IntegrationRecord {
  id: string;
  name: string;
  displayName: string;
  type: string;
  connected: boolean;
  configured: boolean;
  lastTestedAt: Date | null;
  lastTestResult: string | null;
  lastTestError: string | null;
  createdAt: Date;
  updatedAt: Date;
}

const DEFAULT_INTEGRATIONS: Array<{
  name: IntegrationName;
  displayName: string;
  type: string;
}> = [
  { name: "n8n", displayName: "n8n", type: "n8n" },
  { name: "postgresql", displayName: "PostgreSQL", type: "postgresql" },
  { name: "openai", displayName: "OpenAI", type: "openai" },
  { name: "anthropic", displayName: "Anthropic", type: "anthropic" },
  { name: "gemini", displayName: "Google Gemini", type: "gemini" },
  { name: "slack", displayName: "Slack", type: "slack" },
  { name: "gmail", displayName: "Gmail", type: "gmail" },
  { name: "custom_rest", displayName: "Custom REST API", type: "custom_rest" },
];

export async function getIntegrations(): Promise<IntegrationRecord[]> {
  let integrations = await prisma.integration.findMany({
    orderBy: { name: "asc" },
  });

  // Seed default integrations if none exist.
  if (integrations.length === 0) {
    integrations = await prisma.integration.createManyAndReturn({
      data: DEFAULT_INTEGRATIONS.map((d) => ({
        name: d.name,
        displayName: d.displayName,
        type: d.type as any,
        connected: false,
        configured: false,
      })),
    });
  }

  return integrations.map(mapIntegration);
}

export async function getIntegrationById(id: string) {
  const integration = await prisma.integration.findUnique({ where: { id } });
  if (!integration) return null;
  return mapIntegration(integration);
}

export async function testConnection(
  id: string,
): Promise<{
  success: boolean;
  testedAt: Date;
  error?: string;
}> {
  const integration = await prisma.integration.findUnique({ where: { id } });
  if (!integration) {
    throw new Error("Integration not found");
  }

  const testedAt = new Date();
  let success = false;
  let error: string | undefined;

  try {
    switch (integration.name) {
      case "n8n": {
        const health = await (await import("./n8nService.js")).n8nService.health();
        success = health.connected;
        if (!success) error = health.error;
        break;
      }
      case "postgresql": {
        await prisma.$queryRaw`SELECT 1`;
        success = true;
        break;
      }
      default: {
        // Configurable integrations (openai, anthropic, gemini, slack, gmail, custom_rest)
        // require server-side credentials that are never exposed to the frontend.
        // A real implementation would call each service's health/auth endpoint here.
        success = false;
        error = "Not configured; server-side credentials required";
      }
    }
  } catch (err: any) {
    success = false;
    error = err.message || "Connection test failed";
  }

  await prisma.integration.update({
    where: { id },
    data: {
      connected: success,
      lastTestedAt: testedAt,
      lastTestResult: success ? "success" : "failed",
      lastTestError: error ?? null,
    },
  });

  logger.info({ integrationId: id, success, error }, "Integration connection test");

  return { success, testedAt, error };
}

export async function configureIntegration(
  id: string,
  configData: Record<string, unknown>,
) {
  const integration = await prisma.integration.update({
    where: { id },
    data: {
      configured: true,
      config: configData as unknown as Prisma.InputJsonValue,
    },
  });
  return mapIntegration(integration);
}

function mapIntegration(i: any) {
  return {
    id: i.id,
    name: i.name,
    displayName: i.displayName,
    type: i.type,
    connected: i.connected,
    configured: i.configured,
    lastTestedAt: i.lastTestedAt,
    lastTestResult: i.lastTestResult,
    lastTestError: i.lastTestError,
    createdAt: i.createdAt,
    updatedAt: i.updatedAt,
  };
}
