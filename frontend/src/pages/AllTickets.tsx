"use client";

import React from "react";
import { useState } from "react";
import {
  useTickets,
  useUpdateTicket,
} from "@/hooks/useTickets";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { Pagination } from "@/components/common/Pagination";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Ticket,
  TicketCategory,
  TicketStatus,
} from "@/types";
import { Search, ArrowUpDown, Plus } from "lucide-react";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const CATEGORY_LABELS: Record<TicketCategory, string> = {
  billing: "Billing",
  technical: "Technical",
  account: "Account",
  general: "General",
};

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

function StatusBadge({ status }: { status: TicketStatus }) {
  return (
    <Badge variant={STATUS_VARIANTS[status]}>
      {STATUS_LABELS[status]}
    </Badge>
  );
}

export function AllTicketsPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [priority, setPriority] = useState("");
  const [status, setStatus] = useState("");
  const [sort, setSort] = useState("createdAt");
  const [order, setOrder] = useState("desc");

  const {
    data,
    isLoading,
    error,
  } = useTickets({ page, limit: 10, search, category, priority, status, sort, order });
  const updateTicket = useUpdateTicket();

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
        title="Unable to load tickets"
        description="Could not fetch tickets from the backend."
        onRetry={() => window.location.reload()}
      />
    );
  }

  const handleStatusChange = (id: string, newStatus: TicketStatus) => {
    updateTicket.mutate({ id, data: { status: newStatus } });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">All Tickets</h1>
          <p className="text-muted-foreground">
            Manage and track all support tickets
          </p>
        </div>
        <Button>
          <Plus className="w-4 h-4 mr-2" /> New Ticket
        </Button>
      </div>

      {/* Filters */}
      <Card className="shadow-sm">
        <CardContent className="p-5">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search customer, ticket #, or subject"
                className="flex h-10 w-full rounded-md border border-input bg-background pl-9 pr-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              />
            </div>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <option value="">All categories</option>
              {Object.entries(CATEGORY_LABELS).map(([v, l]) => (
                <option key={v} value={v}>{l}</option>
              ))}
            </select>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <option value="">All priorities</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </select>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <option value="">All statuses</option>
              {Object.entries(STATUS_LABELS).map(([v, l]) => (
                <option key={v} value={v}>{l}</option>
              ))}
            </select>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <option value="createdAt">Newest first</option>
              <option value="updatedAt">Last updated</option>
            </select>
            <Button onClick={() => setOrder(order === "asc" ? "desc" : "asc")} className="w-full">
              {order === "asc" ? <ArrowUpDown className="w-4 h-4 mr-1" /> : <ArrowUpDown className="w-4 h-4 mr-1 rotate-180" />}
              Sort
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Tickets table */}
      <Card>
        <CardContent className="p-0">
          {data.data.length === 0 ? (
            <div className="p-12 text-center">
              <EmptyState
                title="No tickets found"
                description="Try adjusting your search or filters."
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
                    <th className="p-4 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {data.data.map((t) => (
                    <tr
                      key={t.id}
                      className="border-b border-input hover:bg-accent transition-colors group"
                    >
                      <td className="p-4 font-medium">{t.ticketNumber}</td>
                      <td className="p-4">{t.customerName}</td>
                      <td className="p-4">{t.subject}</td>
                      <td className="p-4">
                        <Badge variant="outline">{CATEGORY_LABELS[t.category]}</Badge>
                      </td>
                      <td className="p-4">
                        <Badge variant={t.priority === "high" || t.priority === "urgent" ? "destructive" : "default"}>
                          {t.priority.charAt(0).toUpperCase() + t.priority.slice(1)}
                        </Badge>
                      </td>
                      <td className="p-4">
                        <select
                          value={t.status}
                          onChange={(e) => handleStatusChange(t.id, e.target.value as TicketStatus)}
                          className="text-sm rounded-md border border-input px-2 py-1 bg-background focus:outline-none focus:ring-1 focus:ring-brand-600"
                        >
                          {Object.entries(STATUS_LABELS).map(([v, l]) => (
                            <option key={v} value={v}>{l}</option>
                          ))}
                        </select>
                      </td>
                      <td className="p-4 text-right">
                        <button
                          className="text-brand-600 hover:text-brand-500 hover:underline text-sm font-medium"
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
        <CardFooter className="border-t border-input bg-muted/30 p-3">
          <Pagination page={page} totalPages={data.meta.totalPages} onChange={setPage} />
        </CardFooter>
      </Card>
    </div>
  );
}
