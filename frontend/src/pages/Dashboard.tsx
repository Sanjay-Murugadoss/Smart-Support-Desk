"use client";

import React from "react";
import { useDashboardStats } from "@/hooks/useDashboard";
import { useTickets } from "@/hooks/useTickets";
import { useAutomationHealth } from "@/hooks/useAutomations";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Ticket,
  TicketCategory,
  DashboardStats,
} from "@/types";
import {
  ArrowUpRight,
  ArrowDownRight,
  Clock,
  BarChart3,
  PieChart,
  Activity,
  List,
  Zap,
  Ticket as TicketIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

const CATEGORY_LABELS: Record<TicketCategory, string> = {
  billing: "Billing",
  technical: "Technical",
  account: "Account",
  general: "General",
};

const CATEGORY_COLORS: Record<TicketCategory, string> = {
  billing: "#3b82f6",
  technical: "#0ea5e9",
  account: "#a855f7",
  general: "#64748b",
};

function StatCard({
  title,
  value,
  delta,
  deltaPositive,
  icon,
  description,
}: {
  title: string;
  value: React.ReactNode;
  delta?: string;
  deltaPositive?: boolean;
  icon: React.ElementType;
  description?: string;
}) {
  const Icon = icon;
  return (
    <Card className="overflow-hidden">
      <CardHeader className="flex flex-row items-center justify-between p-4 pb-3 gap-4">
        <div>
          <CardTitle className="text-sm font-medium text-muted-foreground">
            {title}
          </CardTitle>
          {description && (
            <CardDescription className="text-xs text-muted-foreground mt-1">
              {description}
            </CardDescription>
          )}
        </div>
        <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center text-muted-foreground">
          <Icon className="w-4 h-4" />
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex items-baseline gap-2">
          <span className="text-2xl font-bold">{value}</span>
          {delta && (
            <span className={cn("text-xs font-medium", deltaPositive ? "text-green-600" : "text-red-600")}>
              {deltaPositive ? "↑ " : "↓ "}{delta}
            </span>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function formatNumber(n: number) {
  return n.toLocaleString();
}

function categoryStats(tickets: Ticket[]) {
  const counts: Record<TicketCategory, number> = {
    billing: 0,
    technical: 0,
    account: 0,
    general: 0,
  };
  for (const t of tickets) counts[t.category]++;
  return counts;
}

export function DashboardPage() {
  const { data: stats, isLoading: statsLoading, error: statsError } =
    useDashboardStats();
  const {
    data: ticketsData,
    isLoading: ticketsLoading,
  } = useTickets({ limit: 50 });
  const { data: health, isLoading: healthLoading } = useAutomationHealth();

  if (statsLoading || ticketsLoading || healthLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[...Array(8)].map((_, i) => (
            <Skeleton key={i} className="h-32 w-full" />
          ))}
        </div>
      </div>
    );
  }

  if (statsError || !stats || !ticketsData) {
    return (
      <ErrorState
        title="Unable to load dashboard"
        description="Could not fetch dashboard statistics from the backend."
        onRetry={() => window.location.reload()}
      />
    );
  }

  const tickets = ticketsData.data;
  const cats = categoryStats(tickets);
  const total = tickets.length || 1;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground">
            Overview of support tickets and automation performance
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-2 rounded-md border px-3 py-2 text-sm font-medium transition-colors hover:bg-accent">
            <ArrowUpRight className="w-3 h-3 mr-1" />
            Export
          </button>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total tickets"
          value={formatNumber(stats.totalTickets)}
          delta={formatNumber(stats.ticketsToday) + " today"}
          deltaPositive
          icon={TicketIcon}
          description="All tickets in the system"
        />
        <StatCard
          title="Open"
          value={formatNumber(stats.openTickets)}
          icon={List}
          description="Tickets awaiting first response"
        />
        <StatCard
          title="Pending"
          value={formatNumber(stats.pendingTickets)}
          delta="Awaiting action"
          deltaPositive={false}
          icon={Clock}
          description="Tickets waiting on customer or agent"
        />
        <StatCard
          title="Resolved"
          value={formatNumber(stats.resolvedTickets)}
          deltaPositive
          icon={Zap}
          description="Successfully resolved tickets"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* High priority + resolution + automation */}
        <Card className="lg:col-span-2">
          <CardHeader className="p-4">
            <CardTitle className="font-semibold">Ticket Activity</CardTitle>
            <CardDescription>
              Ticket volume trend over time
            </CardDescription>
          </CardHeader>
          <CardContent className="p-4">
            <div className="h-48 w-full flex items-end gap-2">
              {[...Array(7)].map((_, i) => (
                <div
                  key={i}
                  className={cn(
                    "flex-1 bg-brand-600/60 rounded-t-sm transition-all duration-300 hover:bg-brand-600",
                    i % 2 === 0 ? "h-[40%]" : i % 3 === 0 ? "h-[70%]" : "h-[55%]",
                  )}
                />
              ))}
            </div>
            <div className="mt-4 flex justify-between text-xs text-muted-foreground">
              {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
                <div key={d} className="text-center w-full">{d}</div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="p-4">
            <CardTitle className="font-semibold">Priority Distribution</CardTitle>
            <CardDescription>Tickets by priority level</CardDescription>
          </CardHeader>
          <CardContent className="p-4">
            <div className="space-y-4">
              {[["high", stats.highPriorityTickets], ["medium", stats.openTickets], ["low", stats.pendingTickets]].map(
                ([label, value]) => (
                  <div key={String(label)} className="flex items-center gap-3">
                    <Badge variant={label === "high" ? "destructive" : "default"}>
                      {String(label).charAt(0).toUpperCase() + String(label).slice(1)}
                    </Badge>
                    <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full bg-brand-600"
                        style={{ width: `${Math.min(100, (Number(value) / total) * 100)}%` }}
                      />
                    </div>
                    <span className="text-sm font-medium w-8 text-right">{value}</span>
                  </div>
                ),
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Category chart */}
        <Card className="lg:col-span-2">
          <CardHeader className="p-4">
            <CardTitle className="font-semibold">Ticket Category</CardTitle>
            <CardDescription>Breakdown by category</CardDescription>
          </CardHeader>
          <CardContent className="p-4">
            <div className="grid grid-cols-4 gap-4">
              {Object.entries(cats).map(([cat, count]) => {
                const color = CATEGORY_COLORS[cat as TicketCategory];
                return (
                  <div
                    key={cat}
                    className="flex flex-col items-center gap-2"
                  >
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-semibold shadow-sm`} style={{ backgroundColor: color }}>
                      {cat.charAt(0).toUpperCase()}
                    </div>
                    <div className="text-xs font-medium">{CATEGORY_LABELS[cat as TicketCategory]}</div>
                    <div className="text-lg font-bold">{count}</div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Automation health */}
        <Card>
          <CardHeader className="p-4">
            <CardTitle className="font-semibold">Automation Center</CardTitle>
            <CardDescription>n8n workflow orchestration status</CardDescription>
          </CardHeader>
          <CardContent className="p-4 space-y-4">
            <div className="flex items-center gap-3">
              <div className={cn("w-2 h-2 rounded-full", health?.n8n?.connected ? "bg-green-500" : "bg-red-500")} />
              <span className="text-sm font-medium">
                {health?.n8n?.connected ? "n8n connected" : "n8n disconnected"}
              </span>
              {health?.n8n?.error && (
                <span className="text-xs text-muted-foreground ml-auto">{health.n8n.error}</span>
              )}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-3 rounded-lg border border-input">
                <div className="text-xs text-muted-foreground">Success rate</div>
                <div className="text-lg font-bold">
                  {stats.automationSuccessRate}%
                </div>
              </div>
              <div className="p-3 rounded-lg border border-input">
                <div className="text-xs text-muted-foreground">Avg resolution</div>
                <div className="text-lg font-bold">
                  {Math.round(stats.averageResolutionTimeMinutes)} min
                </div>
              </div>
            </div>
          </CardContent>
          <CardFooter className="p-4">
            <button className="w-full flex items-center justify-center gap-2 text-sm font-medium text-brand-600 hover:text-brand-500">
              <Zap className="w-3 h-3" />
              Open Automation Center
            </button>
          </CardFooter>
        </Card>
      </div>

      {/* Recent tickets */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between p-4">
          <CardTitle className="font-semibold">Recent Tickets</CardTitle>
          <CardFooter className="ml-auto">
            <button className="text-sm text-brand-600 hover:underline font-medium">
              View all tickets
            </button>
          </CardFooter>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto border-b border-input">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-muted-foreground">
                  <th className="p-4 font-medium">Ticket #</th>
                  <th className="p-4 font-medium">Customer</th>
                  <th className="p-4 font-medium">Subject</th>
                  <th className="p-4 font-medium">Category</th>
                  <th className="p-4 font-medium">Priority</th>
                  <th className="p-4 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {tickets.slice(0, 8).map((t) => (
                  <tr key={t.id} className="border-b border-input hover:bg-accent transition-colors">
                    <td className="p-4 font-medium">{t.ticketNumber}</td>
                    <td className="p-4">{t.customerName}</td>
                    <td className="p-4">{t.subject}</td>
                    <td className="p-4">
                      <Badge variant="outline">{CATEGORY_LABELS[t.category]}</Badge>
                    </td>
                    <td className="p-4">
                      <Badge variant={t.priority === "high" || t.priority === "urgent" ? "destructive" : "default"}>
                        {t.priority}
                      </Badge>
                    </td>
                    <td className="p-4">
                      <Badge variant="default">{t.status}</Badge>
                    </td>
                  </tr>
                ))}
                {tickets.length === 0 && (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-muted-foreground">
                      <EmptyState title="No tickets yet" description="Submit your first support ticket." />
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
