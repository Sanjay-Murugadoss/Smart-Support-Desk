import { Router } from "express";
import { z } from "zod";
import { authenticate, requireRole } from "../middleware/auth.js";
import { validate } from "../middleware/validation.js";
import { generateAccessToken } from "../middleware/auth.js";
import { UserRole } from "../types/index.js";
import { logger } from "../config/logger.js";
import { prisma } from "../config/prisma.js";
import { compare, hash } from "bcryptjs";

const router = Router();

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  name: z.string().optional(),
  role: z.enum([UserRole.ADMIN, UserRole.AGENT, UserRole.VIEWER]).optional(),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

router.post("/register", validate(registerSchema), async (req, res) => {
  const { email, password, name, role } = req.body;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    res.status(409).json({
      error: { code: "EMAIL_EXISTS", message: "Email already registered" },
    });
    return;
  }

  const passwordHash = await hash(password, Number(process.env.BCRYPT_SALT_ROUNDS) || 10);

  const user = await prisma.user.create({
    data: { email, name, passwordHash, role: role || UserRole.AGENT },
  });

  const token = generateAccessToken({
    id: user.id,
    email: user.email,
    role: user.role,
  });

  logger.info({ userId: user.id }, "User registered");
  res.status(201).json({
    token,
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    },
  });
});

router.post("/login", validate(loginSchema), async (req, res) => {
  const { email, password } = req.body;

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !user.isActive) {
    res.status(401).json({
      error: { code: "INVALID_CREDENTIALS", message: "Invalid credentials" },
    });
    return;
  }

  const valid = await compare(password, user.passwordHash);
  if (!valid) {
    res.status(401).json({
      error: { code: "INVALID_CREDENTIALS", message: "Invalid credentials" },
    });
    return;
  }

  const token = generateAccessToken({
    id: user.id,
    email: user.email,
    role: user.role,
  });

  res.json({
    token,
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    },
  });
});

router.get("/me", authenticate, async (req, res) => {
  const user = (req as any).user;
  if (!user) {
    res.status(401).json({
      error: { code: "UNAUTHENTICATED", message: "Authentication required" },
    });
    return;
  }
  res.json({ user });
});

router.get(
  "/users",
  authenticate,
  requireRole(UserRole.ADMIN),
  async (_req, res) => {
    const users = await prisma.user.findMany({
      select: { id: true, email: true, name: true, role: true, isActive: true, createdAt: true },
      orderBy: { createdAt: "desc" },
    });
    res.json({ users });
  },
);

export default router;
