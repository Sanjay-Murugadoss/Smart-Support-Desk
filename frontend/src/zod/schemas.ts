import { z } from "zod";

export const ticketCategorySchema = z.enum([
  "billing",
  "technical",
  "account",
  "general",
]);

export const ticketPrioritySchema = z.enum([
  "low",
  "medium",
  "high",
  "urgent",
]);

export const ticketStatusSchema = z.enum([
  "open",
  "pending",
  "in_progress",
  "resolved",
  "closed",
]);

export const createTicketSchema = z.object({
  customerName: z.string().min(1, "Customer name is required"),
  email: z.string().email("Enter a valid email address"),
  subject: z.string().min(1, "Subject is required").max(200),
  message: z.string().min(1, "Message is required").max(10000),
  category: ticketCategorySchema,
});

export const loginSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export const registerSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  name: z.string().optional(),
});

export type CreateTicketInput = z.infer<typeof createTicketSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
