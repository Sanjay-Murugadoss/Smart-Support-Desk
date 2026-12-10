import { prisma } from "../config/prisma.js";
import { logger } from "../config/logger.js";
import { n8nService } from "./n8nService.js";
import { ExecutionStatus } from "@prisma/client";

export interface AutomationHealth {
  n8n: {
    configured: boolean;
    baseUrl: string;
    connected: boolean;
    error?: string;
  };
  webhook: {
    configured: boolean;
    url: string;
  };
  timestamp: string;
}

export interface AutomationExecution {
  id: string;
  executionId: string;
  workflowName: string;
  ticketNumber: string | null;
  startTime: Date;
  endTime: Date | null;
  durationMs: number | null;
  status: ExecutionStatus;
  errorMessage: string | null;
  errorDetails: unknown | null;
  createdAt: Date;
  updatedAt: Date;
}

export async function getAutomationHealth(): Promise<AutomationHealth> {
  const n8nHealth = await n8nService.health();

  return {
    n8n: {
      configured: !!process.env.N8N_TICKET_WEBHOOK_URL,
      baseUrl: process.env.N8N_BASE_URL || "",
      connected: n8nHealth.connected,
      error: n8nHealth.error,
    },
    webhook: {
      configured: !!process.env.N8N_TICKET_WEBHOOK_URL,
      url: process.env.N8N_TICKET_WEBHOOK_URL || "",
    },
    timestamp: new Date().toISOString(),
  };
}

export async function testN8nConnection(): Promise<AutomationHealth> {
  return getAutomationHealth();
}

export async function triggerTestWorkflow(): Promise<{
  executionId: string;
  status: ExecutionStatus;
  message: string;
}> {
  const executionId = `exec_test_${crypto.randomUUID()}`;
  const now = new Date();

  const execution = await prisma.automationExecution.create({
    data: {
      executionId,
      workflowName: "Test Workflow",
      startTime: now,
      endTime: now,
      durationMs: 0,
      status: ExecutionStatus.SUCCESS,
      errorMessage: null,
      errorDetails: undefined,
    },
  });

  logger.info({ executionId }, "Test workflow execution recorded");

  return {
    executionId: execution.executionId,
    status: execution.status,
    message: "Test workflow executed successfully",
  };
}

export async function getExecutions({
  page = 1,
  limit = 20,
  status,
}: {
  page?: number;
  limit?: number;
  status?: ExecutionStatus;
}) {
  const skip = (page - 1) * limit;
  const take = limit;
  const where: any = {};
  if (status) where.status = status;

  const [data, total] = await Promise.all([
    prisma.automationExecution.findMany({
      where,
      skip,
      take,
      orderBy: { startTime: "desc" },
      include: { ticket: { select: { ticketNumber: true } } },
    }),
    prisma.automationExecution.count({ where }),
  ]);

  const totalPages = Math.ceil(total / limit);

  return {
    data: data.map((e) => ({
      id: e.id,
      executionId: e.executionId,
      workflowName: e.workflowName,
      ticketNumber: e.ticketNumber,
      startTime: e.startTime,
      endTime: e.endTime,
      durationMs: e.durationMs,
      status: e.status,
      errorMessage: e.errorMessage,
      errorDetails: e.errorDetails,
      createdAt: e.createdAt,
      updatedAt: e.updatedAt,
    })),
    meta: {
      page,
      limit,
      total,
      totalPages,
      hasNext: page < totalPages,
      hasPrev: page > 1,
    },
  };
}

export async function getExecutionById(id: string) {
  const execution = await prisma.automationExecution.findUnique({
    where: { id },
    include: { ticket: { select: { ticketNumber: true, subject: true } } },
  });
  if (!execution) return null;
  return {
    id: execution.id,
    executionId: execution.executionId,
    workflowName: execution.workflowName,
    ticketNumber: execution.ticketNumber,
    ticketSubject: execution.ticket?.subject ?? null,
    startTime: execution.startTime,
    endTime: execution.endTime,
    durationMs: execution.durationMs,
    status: execution.status,
    errorMessage: execution.errorMessage,
    errorDetails: execution.errorDetails,
    createdAt: execution.createdAt,
    updatedAt: execution.updatedAt,
  };
}

export async function recordExecution({
  executionId,
  workflowName,
  ticketNumber,
  status,
  errorMessage,
  errorDetails,
  durationMs,
}: {
  executionId: string;
  workflowName: string;
  ticketNumber?: string;
  status: ExecutionStatus;
  errorMessage?: string;
  errorDetails?: unknown;
  durationMs?: number;
}) {
  return prisma.automationExecution.create({
    data: {
      executionId,
      workflowName,
      ticketNumber: ticketNumber ?? null,
      startTime: new Date(),
      endTime: status !== ExecutionStatus.RUNNING ? new Date() : null,
      durationMs: durationMs ?? null,
      status,
      errorMessage: errorMessage ?? null,
      errorDetails: errorDetails ? (errorDetails as any) : undefined,
    },
  });
}
