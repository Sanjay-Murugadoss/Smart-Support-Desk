import { Router } from "express";
import { prisma } from "../config/prisma.js";
import { logger } from "../config/logger.js";

const router = Router();

router.get("/", async (_req, res) => {
  const timestamp = new Date().toISOString();
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.status(200).json({
      status: "ok",
      database: "connected",
      timestamp,
    });
  } catch (err) {
    logger.error(err, "Health check: database query failed");
    res.status(503).json({
      status: "error",
      database: "disconnected",
      timestamp,
    });
  }
});

export default router;
