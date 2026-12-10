import dotenv from "dotenv";

dotenv.config();

const getRequired = (key: string): string => {
  const value = process.env[key];
  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
};

const normalizeUrl = (raw: string): string => {
  const trimmed = raw.trim().replace(/\/+$/, "");
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
};

const normalizeCallbackUrl = (raw?: string): string => {
  if (!raw || !raw.trim()) {
    return "http://localhost:4000/api/webhooks/n8n/callback";
  }
  const base = normalizeUrl(raw);
  if (base.endsWith("/api/webhooks/n8n/callback")) {
    return base;
  }
  return `${base}/api/webhooks/n8n/callback`;
};

const buildCorsOrigins = (): string[] => {
  const envOrigins = (process.env.FRONTEND_URL || process.env.CORS_ORIGINS || "")
    .split(",")
    .map(normalizeUrl)
    .filter(Boolean);

  if (process.env.NODE_ENV !== "production") {
    envOrigins.push("http://localhost:5173");
  }

  return Array.from(new Set(envOrigins));
};

export const config = {
  app: {
    name: process.env.APP_NAME || "Smart Support Desk",
    env: process.env.NODE_ENV || process.env.ENVIRONMENT || "development",
    port: parseInt(process.env.PORT || "4000", 10),
    apiPrefix: process.env.API_PREFIX || "/api",
    uploadDir: process.env.UPLOAD_DIR || "/tmp/smart-support-uploads",
    corsOrigins: buildCorsOrigins(),
  },
  auth: {
    jwtSecret: getRequired("JWT_SECRET"),
    accessTokenExpireMinutes: parseInt(
      process.env.JWT_ACCESS_TOKEN_EXPIRE_MINUTES || "480",
      10,
    ),
    refreshTokenExpireDays: parseInt(
      process.env.JWT_REFRESH_TOKEN_EXPIRE_DAYS || "7",
      10,
    ),
    bcryptSaltRounds: parseInt(process.env.BCRYPT_SALT_ROUNDS || "12", 10),
  },
  database: {
    url: getRequired("DATABASE_URL"),
  },
  n8n: {
    baseUrl: process.env.N8N_BASE_URL || "http://localhost:5678",
    ticketWebhookUrl:
      process.env.N8N_TICKET_WEBHOOK_URL ||
      "http://localhost:5678/webhook/ticket",
    webhookSecret: process.env.N8N_WEBHOOK_SECRET || "",
    webhookHeaderName:
      process.env.N8N_WEBHOOK_HEADER_NAME || "X-Webhook-Secret",
    callbackUrl: normalizeCallbackUrl(process.env.BACKEND_CALLBACK_URL),
    callbackTimeoutMs: parseInt(
      process.env.N8N_CALLBACK_TIMEOUT_MS || "30000",
      10,
    ),
  },
  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || "900000", 10),
    maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || "100", 10),
    ticketSubmitMax: parseInt(
      process.env.TICKET_SUBMIT_RATE_LIMIT_MAX || "10",
      10,
    ),
  },
  audit: {
    enabled: process.env.AUDIT_LOG_ENABLED !== "false",
  },
} as const;

export type Config = typeof config;
