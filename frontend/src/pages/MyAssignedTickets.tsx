"use client";

import React from "react";
import { useTickets } from "@/hooks/useTickets";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Ticket } from "@/types";
import { User, List, Ticket as TicketIcon } from "lucide-react";
import { cn } from "@/lib/utils";

const STATUS_VARIANTS: Record<string, "default" | "secondary" | "destructive"> = {
  open: "default",
  pending: "secondary",
  in_progress: "default",
  resolved: "secondary",
  closed: "destructive",
};

export function MyAssignedTicketsPage() {
  const {
    data,
    isLoading,
    error,
  } = useTickets({ limit: 50, status: "in_progress" });

  if (isLoading && !data) {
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

  if (error || !data) {
    return (
      <ErrorState
        title="Unable to load assigned tickets"
        description="Could not fetch assigned tickets from the backend."
        onRetry={() => window.location.reload()}
      />
    );
  }

  const tickets = data.data.filter((t) => t.assignedTo || t.assignedTeam);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">My Assigned Tickets</h1>
          <p className="text-muted-foreground">
            Tickets currently assigned to you or your team
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Total assigned</p>
                <p className="text-2xl font-bold">{tickets.length}</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
                <User className="w-5 h-5" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Open</p>
                <p className="text-2xl font-bold">
                  {tickets.filter((t) => t.status === "open").length}
                </p>
              </div>
              <div className="w-10 h-10 rounded-full bg-brand-50 flex items-center justify-center text-brand-600">
                <List className="w-5 h-5" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Resolved</p>
                <p className="text-2xl font-bold">
                  {tickets.filter((t) => t.status === "resolved").length}
                </p>
              </div>
              <div className="w-10 h-10 rounded-full bg-green-50 flex items-center justify-center text-green-600">
                <TicketIcon className="w-5 h-5" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="p-0">
          {tickets.length === 0 ? (
            <div className="p-12 text-center">
              <EmptyState
                title="No assigned tickets"
                description="You don't have any tickets assigned to you right now."
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-input text-left text-muted-foreground">
                    <th className="p-4 font-medium">Ticket #</th>
                    <th className="p-4 font-medium">Customer</th>
                    <th className="p-4 font-medium">Subject</th>
                    <th className="p-4 font-medium">Category</th>
                    <th className="p-4 font-medium">Priority</th>
                    <th className="p-4 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {tickets.map((t) => (
                    <tr
                      key={t.id}
                      className="border-b border-input hover:bg-accent transition-colors"
                    >
                      <td className="p-4 font-medium">{t.ticketNumber}</td>
                      <td className="p-4">{t.customerName}</td>
                      <td className="p-4">{t.subject}</td>
                      <td className="p-4">
                        <Badge variant="outline">{t.category}</Badge>
                      </td>
                      <td className="p-4">
                        <Badge variant={t.priority === "high" || t.priority === "urgent" ? "destructive" : "default"}>
                          {t.priority}
                        </Badge>
                      </td>
                      <td className="p-4">
                        <Badge variant={STATUS_VARIANTS[t.status] || "default"}>
                          {t.status}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
