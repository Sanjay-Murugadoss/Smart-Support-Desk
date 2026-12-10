"use client";

import React from "react";
import {
  useAutomationHealth,
  useTestN8nConnection,
  useTriggerTestWorkflow,
} from "@/hooks/useAutomations";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AutomationHealth } from "@/types";
import { PlugZap, Activity, Database, BarChart3, RefreshCw, Zap } from "lucide-react";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

export function AutomationCenterPage() {
  const { data: health, isLoading, refetch } = useAutomationHealth();
  const testConnection = useTestN8nConnection();
  const triggerTest = useTriggerTestWorkflow();

  if (isLoading && !health) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-20 w-full" />
          ))}
        </div>
      </div>
    );
  }

  if (!health) {
    return (
      <ErrorState
        title="Unable to load automation health"
        description="Could not reach the backend."
        onRetry={() => window.location.reload()}
      />
    );
  }

  const connected = health.n8n.connected;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Automation Center</h1>
          <p className="text-muted-foreground">
            n8n workflow orchestration status and controls
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            onClick={() => testConnection.mutate()}
            disabled={testConnection.isPending}
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            {testConnection.isPending ? "Testing..." : "Test connection"}
          </Button>
          <Button
            onClick={() => triggerTest.mutate()}
            disabled={triggerTest.isPending}
            variant="outline"
          >
            <Zap className="w-4 h-4 mr-2" />
            Trigger test
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">n8n status</p>
                <p className="text-lg font-bold">
                  {connected ? "Connected" : "Disconnected"}
                </p>
              </div>
              <div className={cn("w-8 h-8 rounded-full flex items-center justify-center", connected ? "bg-green-100 text-green-600" : "bg-red-100 text-red-600")}>
                {connected ? <PlugZap className="w-4 h-4" /> : <Database className="w-4 h-4" />}
              </div>
            </div>
            {!connected && health.n8n.error && (
              <p className="mt-2 text-xs text-muted-foreground">{health.n8n.error}</p>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Webhook</p>
                <p className="text-lg font-bold">
                  {health.webhook.configured ? "Configured" : "Not configured"}
                </p>
              </div>
              <Badge variant={health.webhook.configured ? "default" : "secondary"}>
                {health.webhook.configured ? "OK" : "Pending"}
              </Badge>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Last tested</p>
                <p className="text-lg font-bold">
                  {health.n8n.connected ? "Just now" : "Never"}
                </p>
              </div>
              <Badge variant={connected ? "secondary" : "destructive"}>
                {connected ? "Healthy" : "Unhealthy"}
              </Badge>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Workflow</p>
                <p className="text-lg font-bold">Ticket Classification</p>
              </div>
              <Badge variant="outline">n8n</Badge>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="font-semibold">Test n8n connection</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Verifies that the backend can reach the n8n instance using the
              configured webhook URL and secret.
            </p>
            <Button
              onClick={() => testConnection.mutate()}
              disabled={testConnection.isPending}
              className="w-full"
            >
              {testConnection.isPending ? "Testing..." : "Run connection test"}
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-semibold">Trigger test workflow</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Sends a test execution through n8n and records the result in the
              automation execution table.
            </p>
            <Button
              onClick={() => triggerTest.mutate()}
              disabled={triggerTest.isPending}
              className="w-full"
            >
              {triggerTest.isPending ? "Triggering..." : "Trigger test workflow"}
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
