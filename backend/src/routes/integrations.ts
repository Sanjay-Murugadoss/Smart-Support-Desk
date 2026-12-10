import { Router } from "express";
import { z } from "zod";
import { authenticate, requireRole } from "../middleware/auth.js";
import { UserRole } from "../types/index.js";
import {
  getIntegrations,
  getIntegrationById,
  testConnection,
  configureIntegration,
} from "../services/integrationService.js";

const router = Router();

const configureSchema = z.object({
  config: z.record(z.any()).optional(),
});

// GET /api/integrations
router.get(
  "/",
  authenticate,
  requireRole(UserRole.ADMIN, UserRole.AGENT, UserRole.VIEWER),
  async (_req, res) => {
    const integrations = await getIntegrations();
    res.json({ success: true, integrations });
  },
);

// GET /api/integrations/:id
router.get(
  "/:id",
  authenticate,
  requireRole(UserRole.ADMIN, UserRole.AGENT, UserRole.VIEWER),
  async (req, res) => {
    const integration = await getIntegrationById(req.params.id);
    if (!integration) {
      res.status(404).json({
        error: { code: "NOT_FOUND", message: "Integration not found" },
      });
      return;
    }
    res.json({ success: true, integration });
  },
);

// POST /api/integrations/:id/test
router.post(
  "/:id/test",
  authenticate,
  requireRole(UserRole.ADMIN, UserRole.AGENT),
  async (req, res) => {
    const result = await testConnection(req.params.id);
    res.json({ ...result, success: true });
  },
);

// POST /api/integrations/:id/configure
router.post(
  "/:id/configure",
  authenticate,
  requireRole(UserRole.ADMIN),
  validate(configureSchema),
  async (req, res) => {
    const integration = await configureIntegration(
      req.params.id,
      req.body.config || {},
    );
    res.json({ success: true, integration });
  },
);

function validate(schema: any) {
  return (req: any, res: any, next: any) => {
    try {
      schema.parse(req.body);
      next();
    } catch (err: any) {
      res.status(400).json({
        error: {
          code: "VALIDATION_ERROR",
          message: err.errors?.map((e: any) => e.message).join(", ") || "Validation failed",
        },
      });
    }
  };
}

export default router;
