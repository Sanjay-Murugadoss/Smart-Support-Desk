export type TicketCategory = "billing" | "technical" | "account" | "general";

export type TicketPriority = "low" | "medium" | "high" | "urgent";

export type TicketStatus =
  | "open"
  | "pending"
  | "in_progress"
  | "resolved"
  | "closed";

export type UserRole = "ADMIN" | "AGENT" | "VIEWER";

export interface Ticket {
  id: string;
  ticketNumber: string;
  requestId: string;
  customerName: string;
  email: string;
  subject: string;
  message: string;
  category: TicketCategory;
  priority: TicketPriority;
  status: TicketStatus;
  assignedTeam: string | null;
  assignedTo: {
    id: string;
    name: string | null;
    email: string;
  } | null;
  n8nExecutionId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTicketInput {
  customerName: string;
  email: string;
  subject: string;
  message: string;
  category: TicketCategory;
}

export interface TicketConfirmation {
  ticketNumber: string;
  category: TicketCategory;
  priority: TicketPriority;
  assignedTeam: string;
  status: TicketStatus;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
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

export interface AutomationExecution {
  id: string;
  executionId: string;
  workflowName: string;
  ticketNumber: string | null;
  startTime: string;
  endTime: string | null;
  durationMs: number | null;
  status: string;
  errorMessage: string | null;
  errorDetails: unknown | null;
}

export interface AutomationHealth {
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

export interface Integration {
  id: string;
  name: string;
  displayName: string;
  type: string;
  connected: boolean;
  configured: boolean;
  lastTestedAt: string | null;
  lastTestResult: string | null;
  lastTestError: string | null;
}

export interface AuthUser {
  id: string;
  email: string;
  name: string | null;
  role: UserRole;
}

export interface AuthResponse {
  token: string;
  user: AuthUser;
}
