import { Router } from "express";
import { z } from "zod";
import {
  authenticate,
  requireRole,
  AuthenticatedRequest,
} from "../middleware/auth.js";
import { validate } from "../middleware/validation.js";
import { ticketSubmitRateLimiter } from "../middleware/rateLimit.js";
import {
  createTicket,
  getTickets,
  getTicketById,
  getTicketByNumber,
  updateTicket,
} from "../services/ticketService.js";
import { UserRole, TicketStatus, TicketPriority, TicketCategory } from "../types/index.js";
import { logger } from "../config/logger.js";

const router = Router();

const ticketCategorySchema = z.enum([
  TicketCategory.BILLING,
  TicketCategory.TECHNICAL,
  TicketCategory.ACCOUNT,
  TicketCategory.GENERAL,
]);

const createTicketSchema = z.object({
  customerName: z.string().min(1, "Customer name is required"),
  email: z.string().email("Valid email is required"),
  subject: z.string().min(1, "Subject is required").max(200),
  message: z.string().min(1, "Message is required").max(10000),
  category: ticketCategorySchema,
});

const ticketQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().optional(),
  category: ticketCategorySchema.optional(),
  priority: z.enum([
    TicketPriority.LOW,
    TicketPriority.MEDIUM,
    TicketPriority.HIGH,
    TicketPriority.URGENT,
  ]).optional(),
  status: z.enum([
    TicketStatus.OPEN,
    TicketStatus.PENDING,
    TicketStatus.IN_PROGRESS,
    TicketStatus.RESOLVED,
    TicketStatus.CLOSED,
  ]).optional(),
  sort: z.string().default("createdAt"),
  order: z.enum(["asc", "desc"]).default("desc"),
});

const updateTicketSchema = z.object({
  status: z.enum([
    TicketStatus.OPEN,
    TicketStatus.PENDING,
    TicketStatus.IN_PROGRESS,
    TicketStatus.RESOLVED,
    TicketStatus.CLOSED,
  ]).optional(),
  priority: z.enum([
    TicketPriority.LOW,
    TicketPriority.MEDIUM,
    TicketPriority.HIGH,
    TicketPriority.URGENT,
  ]).optional(),
  assignedTeam: z.string().optional().nullable(),
  assignedToId: z.string().uuid().optional().nullable(),
  subject: z.string().min(1).max(200).optional(),
  message: z.string().min(1).max(10000).optional(),
  category: ticketCategorySchema.optional(),
});

// POST /api/tickets — customer-facing submission (open, rate-limited, idempotent)
router.post(
  "/",
  ticketSubmitRateLimiter,
  validate(createTicketSchema),
  async (req, res) => {
    try {
      const result = await createTicket(req.body as any);
      res.status(201).json({
        success: true,
        ticket: result,
        message: "Ticket submitted successfully",
      });
    } catch (err: any) {
      logger.error(err, "Ticket creation failed");
      res.status(500).json({
        error: {
          code: "TICKET_CREATION_FAILED",
          message: err.message || "Failed to create ticket",
        },
      });
    }
  },
);

// GET /api/tickets — list with search, filter, sort, pagination (agent+)
router.get(
  "/",
  authenticate,
  requireRole(UserRole.ADMIN, UserRole.AGENT, UserRole.VIEWER),
  validate(ticketQuerySchema, "query"),
  async (req, res) => {
    const result = await getTickets(req.query as any);
    res.json({ success: true, ...result });
  },
);

// GET /api/tickets/:id — detail
router.get(
  "/:id",
  authenticate,
  requireRole(UserRole.ADMIN, UserRole.AGENT, UserRole.VIEWER),
  async (req, res) => {
    const ticket = await getTicketById(req.params.id);
    if (!ticket) {
      res.status(404).json({
        error: { code: "NOT_FOUND", message: "Ticket not found" },
      });
      return;
    }
    res.json({ success: true, ticket });
  },
);

// PATCH /api/tickets/:id — update (agent/admin)
router.patch(
  "/:id",
  authenticate,
  requireRole(UserRole.ADMIN, UserRole.AGENT),
  validate(updateTicketSchema),
  async (req, res) => {
    const existing = await getTicketById(req.params.id);
    if (!existing) {
      res.status(404).json({
        error: { code: "NOT_FOUND", message: "Ticket not found" },
      });
      return;
    }

    const updated = await updateTicket(
      req.params.id,
      req.body as any,
      (req as AuthenticatedRequest).user?.id,
    );
    res.json({ success: true, ticket: updated });
  },
);

// GET /api/tickets/number/:ticketNumber — lookup by ticket number
router.get(
  "/number/:ticketNumber",
  authenticate,
  requireRole(UserRole.ADMIN, UserRole.AGENT, UserRole.VIEWER),
  async (req, res) => {
    const ticket = await getTicketByNumber(req.params.ticketNumber);
    if (!ticket) {
      res.status(404).json({
        error: { code: "NOT_FOUND", message: "Ticket not found" },
      });
      return;
    }
    res.json({ success: true, ticket });
  },
);

export default router;
