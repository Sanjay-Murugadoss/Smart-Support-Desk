"use client";

import React from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useTicket, useUpdateTicket } from "@/hooks/useTickets";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Ticket, TicketStatus } from "@/types";
import { Ticket as TicketIcon, Activity, ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";

const STATUS_LABELS: Record<TicketStatus, string> = {
  open: "Open",
  pending: "Pending",
  in_progress: "In Progress",
  resolved: "Resolved",
  closed: "Closed",
};

const STATUS_VARIANTS: Record<TicketStatus, "default" | "secondary" | "destructive"> = {
  open: "default",
  pending: "secondary",
  in_progress: "default",
  resolved: "secondary",
  closed: "destructive",
};

export function TicketDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: ticket, isLoading, error } = useTicket(id || "");
  const updateTicket = useUpdateTicket();

  if (isLoading && !ticket) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-32 w-full" />
          ))}
        </div>
      </div>
    );
  }

  if (error || !ticket) {
    return (
      <ErrorState
        title="Ticket not found"
        description="The requested ticket does not exist."
        onRetry={() => navigate("/tickets")}
      />
    );
  }

  const handleStatusChange = (newStatus: TicketStatus) => {
    updateTicket.mutate({ id: ticket.id, data: { status: newStatus } });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Ticket {ticket.ticketNumber}</h1>
          <p className="text-muted-foreground">
            Request ID: {ticket.requestId}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => navigate("/tickets")}
            className="flex items-center gap-2 rounded-md border px-3 py-2 text-sm font-medium transition-colors hover:bg-accent"
          >
            <ArrowLeft className="w-4 h-4" /> Back to tickets
          </button>
          <Button className="ml-2">
            <TicketIcon className="w-4 h-4 mr-2" />
            View details
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle className="font-semibold">Ticket information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Customer</p>
                <p className="font-medium">{ticket.customerName}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Email</p>
                <p className="font-medium">{ticket.email}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Category</p>
                <Badge variant="outline">{ticket.category}</Badge>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Priority</p>
                <Badge variant={ticket.priority === "high" || ticket.priority === "urgent" ? "destructive" : "default"}>
                  {ticket.priority}
                </Badge>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Status</p>
                <select
                  value={ticket.status}
                  onChange={(e) => handleStatusChange(e.target.value as TicketStatus)}
                  className="text-sm rounded-md border border-input px-2 py-1 bg-background focus:outline-none focus:ring-1 focus:ring-brand-600"
                >
                  {Object.entries(STATUS_LABELS).map(([v, l]) => (
                    <option key={v} value={v}>{l}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Assigned team</p>
                <p className="font-medium">{ticket.assignedTeam || "Unassigned"}</p>
              </div>
            </div>
            <div className="space-y-2">
              <p className="text-xs text-muted-foreground">Subject</p>
              <p className="font-medium">{ticket.subject}</p>
            </div>
            <div className="space-y-2">
              <p className="text-xs text-muted-foreground">Message</p>
              <p className="text-muted-foreground whitespace-pre-wrap">{ticket.message}</p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Created</p>
                <p className="text-sm font-medium">{new Date(ticket.createdAt).toLocaleString()}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Updated</p>
                <p className="text-sm font-medium">{new Date(ticket.updatedAt).toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-semibold">Quick actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {(Object.keys(STATUS_LABELS) as TicketStatus[]).map((s) => (
              <button
                key={s}
                onClick={() => handleStatusChange(s)}
                className={cn(
                  "w-full flex items-center justify-between px-3 py-2 rounded-lg border text-sm transition-colors",
                  ticket.status === s
                    ? "bg-brand-50 text-brand-600 border-brand-600 dark:bg-brand-600/10 dark:text-brand-400"
                    : "bg-background text-foreground hover:bg-accent",
                )}
              >
                <span>{STATUS_LABELS[s]}</span>
                {ticket.status === s && <Activity className="w-3 h-3 fill-current" />}
              </button>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

