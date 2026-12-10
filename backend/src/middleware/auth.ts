import { Request, Response, NextFunction } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";
import { config } from "../config/index.js";
import { logger } from "../config/logger.js";
import { prisma } from "../config/prisma.js";
import { AuthUser, UserRole } from "../types/index.js";
import { Prisma } from "@prisma/client";

export interface AuthenticatedRequest extends Request {
  user?: AuthUser;
}

const ACCESS_TOKEN_SECRET = config.auth.jwtSecret;
const ACCESS_TOKEN_EXPIRES_IN = `${config.auth.accessTokenExpireMinutes}m`;

export function generateAccessToken(user: {
  id: string;
  email: string;
  role: string;
}): string {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    ACCESS_TOKEN_SECRET,
    { expiresIn: ACCESS_TOKEN_EXPIRES_IN as jwt.SignOptions["expiresIn"], subject: user.id },
  );
}

export function verifyAccessToken(token: string): AuthUser | null {
  try {
    const decoded = jwt.verify(token, ACCESS_TOKEN_SECRET) as
      | JwtPayload
      | string;
    if (typeof decoded === "string") return null;
    return {
      id: decoded.id as string,
      email: decoded.email as string,
      name: (decoded as unknown as { name?: string }).name,
      role: (decoded.role as UserRole) || "AGENT",
    };
  } catch {
    return null;
  }
}

export function authenticate(
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction,
): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    req.user = undefined;
    next();
    return;
  }

  const token = authHeader.slice(7).trim();
  const user = verifyAccessToken(token);
  if (!user) {
    req.user = undefined;
    next();
    return;
  }

  req.user = user;
  next();
}

export function requireAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): void {
  if (!req.user) {
    res.status(401).json({
      error: {
        code: "UNAUTHENTICATED",
        message: "Authentication required",
      },
    });
    return;
  }
  next();
}

export function requireRole(...allowedRoles: UserRole[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        error: { code: "UNAUTHENTICATED", message: "Authentication required" },
      });
      return;
    }
    if (!allowedRoles.includes(req.user.role)) {
      res.status(403).json({
        error: {
          code: "FORBIDDEN",
          message: "Insufficient permissions",
        },
      });
      return;
    }
    next();
  };
}

export async function logAuthAudit({
  userId,
  action,
  req,
  metadata,
}: {
  userId?: string;
  action: string;
  req: Request;
  metadata?: Record<string, unknown>;
}): Promise<void> {
  try {
    await prisma.auditLog.create({
      data: {
        userId,
        action,
        entityType: "auth",
        metadata: metadata ? (metadata as Prisma.InputJsonValue) : undefined,
        ipAddress: req.ip ?? req.headers["x-forwarded-for"] as string | undefined,
      },
    });
  } catch (err) {
    logger.error(err, "Failed to write auth audit log");
  }
}
