import "express-async-errors";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import { config } from "./config/index.js";
import { requestIdMiddleware, globalRateLimiter } from "./middleware/rateLimit.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";
import { idempotencyMiddleware } from "./middleware/idempotency.js";
import healthRoutes from "./routes/health.js";
import authRoutes from "./routes/auth.js";
import ticketRoutes from "./routes/tickets.js";
import dashboardRoutes from "./routes/dashboard.js";
import automationRoutes from "./routes/automations.js";
import webhookRoutes from "./routes/webhooks.js";
import integrationRoutes from "./routes/integrations.js";

export function createApp() {
  const app = express();

  app.set("trust proxy", 1);

  const corsOptions: cors.CorsOptions = {
    origin: config.app.corsOrigins,
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: [
      "Authorization",
      "Content-Type",
      "Idempotency-Key",
      "X-Webhook-Secret",
    ],
  };

  app.use(helmet());
  app.use(cors(corsOptions));
  app.options("*", cors(corsOptions));
  app.use(express.json({ limit: "2mb" }));
  app.use(express.urlencoded({ extended: true }));

  app.use(requestIdMiddleware);
  app.use(globalRateLimiter);
  app.use(idempotencyMiddleware);

  app.get("/", (_req, res) => {
    res.json({
      service: config.app.name,
      status: "ok",
      timestamp: new Date().toISOString(),
      docs: `${config.app.apiPrefix}/docs`,
    });
  });

  app.use(`${config.app.apiPrefix}/health`, healthRoutes);
  app.use(`${config.app.apiPrefix}/auth`, authRoutes);
  app.use(`${config.app.apiPrefix}/tickets`, ticketRoutes);
  app.use(`${config.app.apiPrefix}/dashboard`, dashboardRoutes);
  app.use(`${config.app.apiPrefix}/automations`, automationRoutes);
  app.use(`${config.app.apiPrefix}/webhooks/n8n`, webhookRoutes);
  app.use(`${config.app.apiPrefix}/integrations`, integrationRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
