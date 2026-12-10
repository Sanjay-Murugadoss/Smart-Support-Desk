import { Router } from "express";
import { authenticate, requireRole } from "../middleware/auth.js";
import { UserRole } from "../types/index.js";
import { getDashboardStats } from "../services/ticketService.js";

const router = Router();

router.get(
  "/stats",
  authenticate,
  requireRole(UserRole.ADMIN, UserRole.AGENT, UserRole.VIEWER),
  async (_req, res) => {
    const stats = await getDashboardStats();
    res.json({ success: true, stats });
  },
);

export default router;
