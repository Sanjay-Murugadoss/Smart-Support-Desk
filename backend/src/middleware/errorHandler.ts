import { Request, Response, NextFunction } from "express";
import { logger } from "../config/logger.js";

export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: string;
  public readonly details?: unknown;

  constructor(message: string, statusCode = 500, code = "INTERNAL_ERROR", details?: unknown) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    Error.captureStackTrace(this, this.constructor);
  }
}

export function errorHandler(
  err: Error | AppError,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  const statusCode = err instanceof AppError ? err.statusCode : 500;
  const code = err instanceof AppError ? err.code : "INTERNAL_ERROR";
  const details = err instanceof AppError ? err.details : undefined;

  logger.error(
    { err, stack: err.stack, statusCode, code },
    `Error handled: ${err.message}`,
  );

  if (res.headersSent) {
    return;
  }

  const isProduction = process.env.NODE_ENV === "production" || process.env.ENVIRONMENT === "production";

  res.status(statusCode).json({
    error: {
      code,
      message: isProduction && statusCode === 500 ? "Internal server error" : err.message,
      ...(details ? { details } : {}),
    },
  });
}

export function notFoundHandler(_req: Request, res: Response): void {
  res.status(404).json({
    error: {
      code: "NOT_FOUND",
      message: "Route not found",
    },
  });
}
