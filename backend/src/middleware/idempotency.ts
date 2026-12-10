import { Request, Response, NextFunction } from "express";
import { prisma } from "../config/prisma.js";
import { logger } from "../config/logger.js";

// In-memory idempotency store keyed by idempotency key.
// In production, back this with Redis for multi-instance deployments.
const idempotencyStore = new Map<
  string,
  { status: number; body: unknown; createdAt: number }
>();

const IDEMPOTENCY_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

export function idempotencyMiddleware(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const key = req.headers["idempotency-key"] as string | undefined;

  // Only enforce idempotency on mutating methods when a key is provided.
  if (!key || !["POST", "PUT", "PATCH", "DELETE"].includes(req.method)) {
    next();
    return;
  }

  const existing = idempotencyStore.get(key);
  if (existing) {
    // Return cached response for repeat request.
    res.status(existing.status).json(existing.body);
    return;
  }

  // Intercept the response to cache it.
  const originalSend = res.send.bind(res);
  res.send = (body: unknown) => {
    try {
      idempotencyStore.set(key, {
        status: res.statusCode,
        body,
        createdAt: Date.now(),
      });
      // TTL cleanup
      setTimeout(() => idempotencyStore.delete(key), IDEMPOTENCY_TTL_MS);
    } catch {
      // ignore cache errors
    }
    return originalSend(body);
  };

  next();
}

export function cleanupIdempotencyStore(): void {
  const now = Date.now();
  for (const [key, value] of idempotencyStore.entries()) {
    if (now - value.createdAt > IDEMPOTENCY_TTL_MS) {
      idempotencyStore.delete(key);
    }
  }
}

// Periodic cleanup
setInterval(cleanupIdempotencyStore, 60 * 60 * 1000);
