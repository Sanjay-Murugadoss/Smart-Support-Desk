import crypto from "node:crypto";
import { Router } from "express";
import { z } from "zod";
import { config } from "../config/index.js";
import { logger } from "../config/logger.js";
import { prisma } from "../config/prisma.js";

const router = Router();

// Callback payload from n8n after processing a ticket.
const n8nCallbackSchema = z.object({
  requestId: z.string(),
  ticketNumber: z.string().optional(),
  category: z.string().optional(),
  priority: z.string().optional(),
  assignedTeam: z.string().optional(),
  status: z.string().optional(),
  classification: z.any().optional(),
  executionId: z.string().optional(),
});

function verifyWebhookSecret(providedHeader: string | undefined): boolean {
  const expected = config.n8n.webhookSecret;
  if (!expected || !providedHeader) return false;
  const a = Buffer.from(providedHeader, "utf8");
  const b = Buffer.from(expected, "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

// POST /api/webhooks/n8n/callback
router.post(
  "/callback",
  validate(n8nCallbackSchema),
  async (req, res) => {
    const providedSecret = req.header("X-Webhook-Secret");
    if (!verifyWebhookSecret(providedSecret)) {
      res.status(401).json({
        error: { code: "UNAUTHORIZED", message: "Invalid webhook secret" },
      });
      return;
    }

    const { requestId, ticketNumber, category, priority, assignedTeam, status, classification, executionId } = req.body;

    try {
      const updated = await prisma.$transaction(async (tx) => {
        const ticket = await tx.ticket.findUnique({
          where: { requestId },
        });

        if (!ticket) {
          return null;
        }

        const updateData: any = {};
        if (ticketNumber) updateData.ticketNumber = ticketNumber;
        if (category) updateData.category = category;
        if (priority) updateData.priority = priority;
        if (assignedTeam !== undefined) updateData.assignedTeam = assignedTeam;
        if (status) updateData.status = status;
        if (executionId) updateData.n8nExecutionId = executionId;

        const updatedTicket = await tx.ticket.update({
          where: { id: ticket.id },
          data: updateData,
        });

        await tx.auditLog.create({
          data: {
            action: "TICKET_N8N_CALLBACK",
            entityType: "Ticket",
            entityId: ticket.id,
            metadata: { requestId, updateData, classification },
          },
        });

        if (executionId) {
          await tx.automationExecution.upsert({
            where: { executionId },
            update: {
              ticketNumber: updatedTicket.ticketNumber,
              status: "SUCCESS",
            },
            create: {
              executionId,
              workflowName: "Ticket Classification",
              ticketNumber: updatedTicket.ticketNumber,
              status: "SUCCESS",
              startTime: new Date(),
              endTime: new Date(),
              durationMs: 0,
            },
          });
        }

        return updatedTicket;
      });

      if (!updated) {
        res.status(404).json({
          error: { code: "NOT_FOUND", message: "Ticket not found for requestId" },
        });
        return;
      }

      res.json({
        success: true,
        ticket: {
          id: updated.id,
          ticketNumber: updated.ticketNumber,
          status: updated.status,
          category: updated.category,
          priority: updated.priority,
          assignedTeam: updated.assignedTeam,
        },
      });
    } catch (err: any) {
      logger.error(err, "n8n callback processing failed");
      res.status(500).json({
        error: { code: "CALLBACK_FAILED", message: err.message },
      });
    }
  },
);

// Inline zod validation helper to keep this route file self-contained.
function validate(schema: z.ZodSchema<any>) {
  return (req: any, res: any, next: any) => {
    try {
      schema.parse(req.body);
      next();
    } catch (err: any) {
      res.status(400).json({
        error: {
          code: "VALIDATION_ERROR",
          message: err.errors?.map((e: any) => e.message).join(", ") || "Validation failed",
        },
      });
    }
  };
}

export default router;
