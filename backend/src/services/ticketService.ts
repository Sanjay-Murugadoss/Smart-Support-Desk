import { Prisma } from "@prisma/client";
import { prisma } from "../config/prisma.js";
import { logger } from "../config/logger.js";
import { n8nService, N8nTicketPayload } from "./n8nService.js";
import {
  Ticket,
  TicketCategory,
  TicketPriority,
  TicketStatus,
} from "@prisma/client";

export interface CreateTicketInput {
  customerName: string;
  email: string;
  subject: string;
  message: string;
  category: TicketCategory;
}

export interface CreatedTicket {
  id: string;
  ticketNumber: string;
  requestId: string;
  customerName: string;
  email: string;
  subject: string;
  category: TicketCategory;
  priority: TicketPriority;
  status: TicketStatus;
  assignedTeam: string | null;
  createdAt: Date;
}

export async function createTicket(
  input: CreateTicketInput,
): Promise<CreatedTicket> {
  const requestId = `req_${crypto.randomUUID()}`;
  const ticketNumber = `TK-${Date.now().toString(36).toUpperCase()}-${crypto.randomUUID().slice(0, 6).toUpperCase()}`;

  return prisma.$transaction(async (tx) => {
    // Idempotency: if a ticket with this requestId already exists, return it.
    const existing = await tx.ticket.findUnique({
      where: { requestId },
    });
    if (existing) {
      logger.info({ requestId }, "Duplicate requestId detected; returning existing ticket");
      return mapTicket(existing);
    }

    const ticket = await tx.ticket.create({
      data: {
        ticketNumber,
        requestId,
        customerName: input.customerName,
        email: input.email,
        subject: input.subject,
        message: input.message,
        category: input.category,
        priority: TicketPriority.MEDIUM,
        status: TicketStatus.PENDING,
        assignedTeam: null,
      },
    });

    await tx.auditLog.create({
      data: {
        action: "TICKET_CREATED",
        entityType: "Ticket",
        entityId: ticket.id,
        metadata: {
          ticketNumber: ticket.ticketNumber,
          requestId,
          category: input.category,
        },
      },
    });

    // Forward to n8n for classification & processing.
    let n8nResult: any = null;
    try {
      const payload: N8nTicketPayload = {
        requestId,
        customerName: input.customerName,
        email: input.email,
        subject: input.subject,
        message: input.message,
        category: input.category,
      };
      n8nResult = await n8nService.submitTicket(payload);
    } catch (err) {
      logger.error(err, "n8n ticket submission failed; marking ticket as error");
      await tx.ticket.update({
        where: { id: ticket.id },
        data: { status: TicketStatus.PENDING },
      });
      await tx.auditLog.create({
        data: {
          action: "TICKET_N8N_FAILED",
          entityType: "Ticket",
          entityId: ticket.id,
          metadata: { error: String(err) },
        },
      });
      // Still return the ticket; frontend can poll / retry.
      return mapTicket(ticket);
    }

    const updated = await tx.ticket.update({
      where: { id: ticket.id },
      data: {
        status: n8nResult.status || TicketStatus.OPEN,
        priority: (n8nResult.priority as TicketPriority) || TicketPriority.MEDIUM,
        assignedTeam: n8nResult.assignedTeam ?? null,
        n8nExecutionId: n8nResult.ticketNumber || undefined,
      },
    });

    await tx.auditLog.create({
      data: {
        action: "TICKET_CLASSIFIED",
        entityType: "Ticket",
        entityId: ticket.id,
        metadata: {
          ticketNumber: updated.ticketNumber,
          classification: n8nResult,
        },
      },
    });

    return mapTicket(updated);
  });
}

export async function getTickets({
  page = 1,
  limit = 20,
  search,
  category,
  priority,
  status,
  sort = "createdAt",
  order = "desc",
}: {
  page?: number;
  limit?: number;
  search?: string;
  category?: TicketCategory;
  priority?: TicketPriority;
  status?: TicketStatus;
  sort?: string;
  order?: string;
}) {
  const skip = (page - 1) * limit;
  const take = limit;

  const where: any = {};

  if (search) {
    where.OR = [
      { customerName: { contains: search, mode: "insensitive" } },
      { email: { contains: search, mode: "insensitive" } },
      { ticketNumber: { contains: search, mode: "insensitive" } },
      { subject: { contains: search, mode: "insensitive" } },
    ];
  }
  if (category) where.category = category;
  if (priority) where.priority = priority;
  if (status) where.status = status;

  const [data, total] = await Promise.all([
    prisma.ticket.findMany({
      where,
      skip,
      take,
      orderBy: { [sort]: order },
      include: { assignedTo: { select: { id: true, name: true, email: true } } },
    }),
    prisma.ticket.count({ where }),
  ]);

  const totalPages = Math.ceil(total / limit);

  return {
    data: data.map(mapTicketWithAssignee),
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

export async function getTicketById(id: string) {
  const ticket = await prisma.ticket.findUnique({
    where: { id },
    include: { assignedTo: { select: { id: true, name: true, email: true } } },
  });
  if (!ticket) return null;
  return mapTicketWithAssignee(ticket);
}

export async function getTicketByNumber(ticketNumber: string) {
  const ticket = await prisma.ticket.findUnique({
    where: { ticketNumber },
    include: { assignedTo: { select: { id: true, name: true, email: true } } },
  });
  if (!ticket) return null;
  return mapTicketWithAssignee(ticket);
}

export async function updateTicket(
  id: string,
  data: {
    status?: TicketStatus;
    priority?: TicketPriority;
    assignedTeam?: string | null;
    assignedToId?: string | null;
    subject?: string;
    message?: string;
    category?: TicketCategory;
  },
  userId?: string,
) {
  const ticket = await prisma.ticket.update({
    where: { id },
    data,
    include: { assignedTo: { select: { id: true, name: true, email: true } } },
  });

  await prisma.auditLog.create({
    data: {
      userId,
      action: "TICKET_UPDATED",
      entityType: "Ticket",
      entityId: id,
      metadata: data,
    },
  });

  return mapTicketWithAssignee(ticket);
}

export async function getDashboardStats() {
  const [
    totalTickets,
    openTickets,
    pendingTickets,
    resolvedTickets,
    highPriorityTickets,
    ticketsToday,
    totalExecutions,
    successfulExecutions,
  ] = await Promise.all([
    prisma.ticket.count(),
    prisma.ticket.count({ where: { status: TicketStatus.OPEN } }),
    prisma.ticket.count({ where: { status: TicketStatus.PENDING } }),
    prisma.ticket.count({ where: { status: TicketStatus.RESOLVED } }),
    prisma.ticket.count({
      where: { priority: { in: [TicketPriority.HIGH, TicketPriority.URGENT] } },
    }),
    prisma.ticket.count({
      where: {
        createdAt: {
          gte: new Date(new Date().setHours(0, 0, 0, 0)),
        },
      },
    }),
    prisma.automationExecution.count(),
    prisma.automationExecution.count({
      where: { status: "SUCCESS" },
    }),
  ]);

  const [
    resolvedList,
    categoryGroups,
    priorityGroups,
    recentTickets,
    recentExecutions,
  ] = await Promise.all([
    prisma.ticket.findMany({
      where: { status: TicketStatus.RESOLVED },
      select: { createdAt: true, updatedAt: true },
    }),
    prisma.ticket.groupBy({
      by: ["category"],
      _count: { _all: true },
    }),
    prisma.ticket.groupBy({
      by: ["priority"],
      _count: { _all: true },
    }),
    prisma.ticket.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
    prisma.automationExecution.findMany({
      orderBy: { startTime: "desc" },
      take: 5,
    }),
  ]);

  const averageResolutionTimeMinutes =
    resolvedList.length > 0
      ? Math.round(
          (resolvedList.reduce(
            (sum, t) => sum + (t.updatedAt.getTime() - t.createdAt.getTime()) / 60000,
            0,
          ) /
            resolvedList.length) *
            100,
        ) / 100
      : 0;

  const avgResolutionTimeHours =
    Math.round((averageResolutionTimeMinutes / 60) * 100) / 100;

  const automationSuccessRate =
    totalExecutions > 0
      ? Math.round((successfulExecutions / totalExecutions) * 100 * 100) / 100
      : 0;

  // Build last 7 days activity filled with 0s
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
  sevenDaysAgo.setHours(0, 0, 0, 0);

  const recentWeekTickets = await prisma.ticket.findMany({
    where: { createdAt: { gte: sevenDaysAgo } },
    select: { createdAt: true },
  });

  const activityMap = new Map<string, number>();
  for (let i = 0; i < 7; i++) {
    const d = new Date(sevenDaysAgo);
    d.setDate(d.getDate() + i);
    activityMap.set(d.toISOString().slice(0, 10), 0);
  }
  for (const t of recentWeekTickets) {
    const key = t.createdAt.toISOString().slice(0, 10);
    if (activityMap.has(key)) {
      activityMap.set(key, (activityMap.get(key) || 0) + 1);
    }
  }

  return {
    totalTickets,
    openTickets,
    pendingTickets,
    resolvedTickets,
    highPriorityTickets,
    ticketsToday,
    ticketsCreatedToday: ticketsToday,
    averageResolutionTimeMinutes,
    avgResolutionTimeHours,
    automationSuccessRate,
    ticketActivity: Array.from(activityMap.entries()).map(([date, count]) => ({
      date,
      count,
    })),
    ticketsByCategory: categoryGroups.map((g) => ({
      category: g.category,
      count: g._count._all,
    })),
    ticketsByPriority: priorityGroups.map((g) => ({
      priority: g.priority,
      count: g._count._all,
    })),
    recentTickets: recentTickets.map(mapTicket),
    recentExecutions,
  };
}

function mapTicket(t: Ticket): CreatedTicket {
  return {
    id: t.id,
    ticketNumber: t.ticketNumber,
    requestId: t.requestId,
    customerName: t.customerName,
    email: t.email,
    subject: t.subject,
    category: t.category,
    priority: t.priority,
    status: t.status,
    assignedTeam: t.assignedTeam,
    createdAt: t.createdAt,
  };
}

function mapTicketWithAssignee(t: Ticket & {
  assignedTo: { id: string; name: string | null; email: string } | null;
}) {
  return {
    id: t.id,
    ticketNumber: t.ticketNumber,
    requestId: t.requestId,
    customerName: t.customerName,
    email: t.email,
    subject: t.subject,
    message: t.message,
    category: t.category,
    priority: t.priority,
    status: t.status,
    assignedTeam: t.assignedTeam,
    assignedTo: t.assignedTo,
    n8nExecutionId: t.n8nExecutionId,
    createdAt: t.createdAt,
    updatedAt: t.updatedAt,
  };
}
