import {
  TicketCategory,
  TicketPriority,
  TicketStatus,
  ExecutionStatus,
  UserRole,
  IntegrationType,
} from "@prisma/client";

export {
  TicketCategory,
  TicketPriority,
  TicketStatus,
  ExecutionStatus,
  UserRole,
  IntegrationType,
};

export interface AuthUser {
  id: string;
  email: string;
  name?: string | null;
  role: UserRole;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: PaginationMeta;
}

export interface ApiErrorBody {
  error: {
    code: string;
    message: string;
    details?: unknown;
    requestId?: string;
  };
}

export interface HealthResponse {
  status: string;
  service: string;
  timestamp: string;
  database: {
    connected: boolean;
  };
  n8n: {
    configured: boolean;
  };
}

export interface AutomationHealthResponse {
  n8n: {
    configured: boolean;
    baseUrl: string;
    connected: boolean;
    error?: string;
  };
  webhook: {
    configured: boolean;
    url: string;
  };
  timestamp: string;
}

export interface DashboardStats {
  totalTickets: number;
  openTickets: number;
  pendingTickets: number;
  resolvedTickets: number;
  highPriorityTickets: number;
  ticketsToday: number;
  averageResolutionTimeMinutes: number;
  automationSuccessRate: number;
}
