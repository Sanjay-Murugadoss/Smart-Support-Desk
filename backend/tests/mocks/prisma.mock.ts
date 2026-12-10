import { PrismaClient } from "@prisma/client";

import { vi } from "vitest";

export const prisma = {
  $queryRaw: vi.fn(),
  $transaction: vi.fn((cb: any) => cb(prisma)),
  user: {
    findUnique: vi.fn(),
    create: vi.fn(),
    findMany: vi.fn(),
  },
  ticket: {
    findUnique: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    findMany: vi.fn(),
    count: vi.fn(),
  },
  automationExecution: {
    create: vi.fn(),
    count: vi.fn(),
    findMany: vi.fn(),
  },
  integration: {
    findMany: vi.fn(),
    createManyAndReturn: vi.fn(),
    update: vi.fn(),
    findUnique: vi.fn(),
  },
  auditLog: {
    create: vi.fn(),
  },
} as unknown as PrismaClient;
