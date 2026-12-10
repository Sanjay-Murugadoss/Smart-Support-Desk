import { Request, Response, NextFunction } from "express";
import rateLimit from "express-rate-limit";

export const globalRateLimiter = rateLimit({
  windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS) || 900000,
  max: Number(process.env.RATE_LIMIT_MAX_REQUESTS) || 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: {
      code: "RATE_LIMITED",
      message: "Too many requests, please try again later",
    },
  },
});

export const ticketSubmitRateLimiter = rateLimit({
  windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS) || 900000,
  max: Number(process.env.TICKET_SUBMIT_RATE_LIMIT_MAX) || 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: {
      code: "RATE_LIMITED",
      message: "Too many ticket submissions, please try again later",
    },
  },
});

export function requestIdMiddleware(
  req: Request,
  _res: Response,
  next: NextFunction,
): void {
  const existing =
    req.headers["x-request-id"] ||
    req.headers["x-idempotency-key"];
  if (!existing) {
    req.headers["x-request-id"] = `req_${crypto.randomUUID()}`;
  }
  next();
}
