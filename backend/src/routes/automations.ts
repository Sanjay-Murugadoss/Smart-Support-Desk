import { Router } from "express";
import { authenticate, requireRole } from "../middleware/auth.js";
import { UserRole } from "../types/index.js";
import {
  getAutomationHealth,
  testN8nConnection,
  triggerTestWorkflow,
  getExecutions,
  getExecutionById,
} from "../services/automationService.js";

const router = Router();

router.get(
  "/health",
  authenticate,
  requireRole(UserRole.ADMIN, UserRole.AGENT, UserRole.VIEWER),
  async (_req, res) => {
    const health = await getAutomationHealth();
    res.json({ success: true, ...health });
  },
);

router.post(
  "/test",
  authenticate,
  requireRole(UserRole.ADMIN, UserRole.AGENT),
  async (_req, res) => {
    const health = await testN8nConnection();
    res.json({ success: true, ...health });
  },
);

router.post(
  "/test-workflow",
  authenticate,
  requireRole(UserRole.ADMIN, UserRole.AGENT),
  async (_req, res) => {
    const result = await triggerTestWorkflow();
    res.json({ success: true, ...result });
  },
);

router.get(
  "/executions",
  authenticate,
  requireRole(UserRole.ADMIN, UserRole.AGENT, UserRole.VIEWER),
  async (req, res) => {
    const result = await getExecutions({
      page: Number(req.query.page) || 1,
      limit: Number(req.query.limit) || 20,
      status: req.query.status as any,
    });
    res.json({ success: true, ...result });
  },
);

router.get(
  "/executions/:id",
  authenticate,
  requireRole(UserRole.ADMIN, UserRole.AGENT, UserRole.VIEWER),
  async (req, res) => {
    const execution = await getExecutionById(req.params.id);
    if (!execution) {
      res.status(404).json({
        error: { code: "NOT_FOUND", message: "Execution not found" },
      });
      return;
    }
    res.json({ success: true, execution });
  },
);

export default router;
