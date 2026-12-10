import axios, { AxiosInstance } from "axios";
import { config } from "../config/index.js";
import { logger } from "../config/logger.js";

export interface N8nTicketPayload {
  requestId: string;
  customerName: string;
  email: string;
  subject: string;
  message: string;
  category: string;
  callbackUrl?: string;
  callbackSecret?: string;
}

export interface N8nTicketResult {
  ticketNumber: string;
  category: string;
  priority: string;
  assignedTeam: string;
  status: string;
  classification?: unknown;
}

export interface N8nHealth {
  connected: boolean;
  configured: boolean;
  statusCode?: number;
  error?: string;
}

export class N8nService {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: config.n8n.baseUrl,
      timeout: config.n8n.callbackTimeoutMs,
      headers: {
        "Content-Type": "application/json",
        [config.n8n.webhookHeaderName]: config.n8n.webhookSecret,
      },
    });

    this.client.interceptors.request.use((req) => {
      logger.debug({ url: req.url, method: req.method }, "N8n request");
      return req;
    });

    this.client.interceptors.response.use(
      (res) => res,
      (err) => {
        logger.error(
          { url: err.config?.url, message: err.message, code: err.code },
          "N8n request failed",
        );
        return Promise.reject(err);
      },
    );
  }

  async health(): Promise<N8nHealth> {
    const configured = Boolean(
      config.n8n.baseUrl &&
        config.n8n.ticketWebhookUrl &&
        config.n8n.webhookSecret,
    );

    if (!configured) {
      return {
        connected: false,
        configured: false,
        error: "N8N_BASE_URL, N8N_TICKET_WEBHOOK_URL, or N8N_WEBHOOK_SECRET is not configured",
      };
    }

    try {
      const response = await this.client.get("/", {
        timeout: 5000,
        validateStatus: (status) => status < 500,
      });
      const reachable =
        (response.status >= 200 && response.status < 400) ||
        response.status === 401 ||
        response.status === 403;

      return {
        connected: reachable,
        configured: true,
        statusCode: response.status,
        ...(reachable ? {} : { error: `Unexpected status ${response.status}` }),
      };
    } catch (err: any) {
      return {
        connected: false,
        configured: true,
        error: err.message || "n8n unreachable",
      };
    }
  }

  async submitTicket(payload: N8nTicketPayload): Promise<N8nTicketResult> {
    const response = await this.client.post<N8nTicketResult>(
      config.n8n.ticketWebhookUrl,
      {
        ...payload,
        callbackUrl: payload.callbackUrl || config.n8n.callbackUrl,
        callbackSecret: payload.callbackSecret || config.n8n.webhookSecret,
      },
      {
        timeout: 30000,
        headers: {
          "Content-Type": "application/json",
          "X-Webhook-Secret": config.n8n.webhookSecret,
        },
      },
    );
    return response.data;
  }

  async testWebhook(requestId: string): Promise<unknown> {
    const response = await this.client.post(
      config.n8n.ticketWebhookUrl,
      {
        test: true,
        requestId,
      },
      {
        timeout: 30000,
        headers: {
          "Content-Type": "application/json",
          "X-Webhook-Secret": config.n8n.webhookSecret,
        },
      },
    );
    return response.data;
  }
}

export const n8nService = new N8nService();
