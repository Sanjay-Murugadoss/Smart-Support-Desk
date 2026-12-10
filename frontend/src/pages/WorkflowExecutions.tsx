"use client";

import React from "react";
import { useExecutions } from "@/hooks/useAutomations";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Pagination } from "@/components/common/Pagination";
import { AutomationExecution } from "@/types";
import { Activity, Zap, RefreshCw, Clock, Ticket as TicketIcon } from "lucide-react";
import { cn } from "@/lib/utils";

const STATUS_VARIANTS: Record<string, "default" | "secondary" | "destructive"> = {
  running: "secondary",
  success: "default",
  failed: "destructive",
  error: "destructive",
  cancelled: "secondary",
};

export function WorkflowExecutionsPage() {
  const {
    data,
    isLoading,
    error,
  } = useExecutions({ page: 1, limit: 20 });

  if (isLoading && !data) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <ErrorState
        title="Unable to load executions"
        description="Could not fetch automation executions from the backend."
        onRetry={() => window.location.reload()}
      />
    );
  }

  const executions = data.data as AutomationExecution[];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Workflow Executions</h1>
          <p className="text-muted-foreground">
            Monitor n8n automation execution history and details
          </p>
        </div>
        <Button onClick={() => window.location.reload()}>
          <RefreshCw className="w-4 h-4 mr-2" />
          Refresh
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Total</p>
                <p className="text-2xl font-bold">{data.meta.total}</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
                <Activity className="w-5 h-5" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Successful</p>
                <p className="text-2xl font-bold text-green-600">
                  {executions.filter((e) => e.status === "SUCCESS").length}
                </p>
              </div>
              <div className="w-10 h-10 rounded-full bg-green-50 flex items-center justify-center text-green-600">
                <Zap className="w-5 h-5" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Failed</p>
                <p className="text-2xl font-bold text-red-600">
                  {executions.filter((e) => e.status === "FAILED" || e.status === "ERROR").length}
                </p>
              </div>
              <div className="w-10 h-10 rounded-full bg-red-50 flex items-center justify-center text-red-600">
                <Clock className="w-5 h-5" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Running</p>
                <p className="text-2xl font-bold">
                  {executions.filter((e) => e.status === "RUNNING").length}
                </p>
              </div>
              <div className="w-10 h-10 rounded-full bg-brand-50 flex items-center justify-center text-brand-600">
                <TicketIcon className="w-5 h-5" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="p-0">
          {executions.length === 0 ? (
            <div className="p-12 text-center">
              <EmptyState
                title="No executions yet"
                description="Trigger a test workflow to see executions here."
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-input text-left text-muted-foreground">
                    <th className="p-4 font-medium">Execution ID</th>
                    <th className="p-4 font-medium">Workflow</th>
                    <th className="p-4 font-medium">Ticket</th>
                    <th className="p-4 font-medium">Start time</th>
                    <th className="p-4 font-medium">Duration</th>
                    <th className="p-4 font-medium">Status</th>
                    <th className="p-4 font-medium text-right">Error</th>
                  </tr>
                </thead>
                <tbody>
                  {executions.map((e) => (
                    <tr
                      key={e.id}
                      className="border-b border-input hover:bg-accent transition-colors group"
                    >
                      <td className="p-4 font-mono text-xs font-medium">{e.executionId}</td>
                      <td className="p-4">{e.workflowName}</td>
                      <td className="p-4">
                        {e.ticketNumber || <span className="text-muted-foreground">—</span>}
                      </td>
                      <td className="p-4">
                        {new Date(e.startTime).toLocaleString()}
                      </td>
                      <td className="p-4">
                        {e.durationMs !== null ? `${e.durationMs} ms` : <span className="text-muted-foreground">—</span>}
                      </td>
                      <td className="p-4">
                        <Badge variant={STATUS_VARIANTS[e.status] || "default"}>
                          {e.status}
                        </Badge>
                      </td>
                      <td className="p-4 text-right">
                        {e.errorMessage && (
                          <span className="text-xs text-destructive" title={e.errorMessage}>
                            Error
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
        <CardFooter className="border-t border-input bg-muted/30 p-3">
          <Pagination page={data.meta.page} totalPages={data.meta.totalPages} onChange={() => {}} />
        </CardFooter>
      </Card>
    </div>
  );
}
