"use client";

import React, { useState } from "react";
import { useIntegrations, useTestIntegration, useConfigureIntegration } from "@/hooks/useIntegrations";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Integration } from "@/types";
import { PlugZap, Database, Bot, Mail, ShieldAlert, RefreshCw, Slack, Mail as Gmail } from "lucide-react";
import { cn } from "@/lib/utils";

const ICONS: Record<string, React.ElementType> = {
  n8n: PlugZap,
  postgresql: Database,
  openai: Bot,
  anthropic: Bot,
  gemini: Bot,
  slack: Slack,
  gmail: Mail,
  custom_rest: ShieldAlert,
};

const TYPE_LABELS: Record<string, string> = {
  n8n: "n8n",
  postgresql: "PostgreSQL",
  openai: "OpenAI",
  anthropic: "Anthropic",
  gemini: "Google Gemini",
  slack: "Slack",
  gmail: "Gmail",
  custom_rest: "Custom REST API",
};

export function IntegrationsPage() {
  const [configOpen, setConfigOpen] = useState<string | null>(null);
  const [configValue, setConfigValue] = useState("");

  const {
    data: integrations,
    isLoading,
    error,
  } = useIntegrations();
  const testIntegration = useTestIntegration();
  const configureIntegration = useConfigureIntegration();

  if (isLoading && !integrations) {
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

  if (error || !integrations) {
    return (
      <ErrorState
        title="Unable to load integrations"
        description="Could not fetch integrations from the backend."
        onRetry={() => window.location.reload()}
      />
    );
  }

  const handleTest = (id: string) => {
    testIntegration.mutate(id);
  };

  const handleConfigure = (id: string) => {
    setConfigOpen(id);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Integrations</h1>
          <p className="text-muted-foreground">
            Manage third-party service connections and configuration
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {integrations.map((integration) => {
          const Icon = ICONS[integration.type] || ShieldAlert;
          const testing = testIntegration.isPending && testIntegration.variables === integration.id;
          const configuring = configureIntegration.isPending;
          return (
            <Card key={integration.id} className="overflow-hidden">
              <CardHeader className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <CardTitle className="font-semibold">{TYPE_LABELS[integration.type]}</CardTitle>
                      <p className="text-xs text-muted-foreground">{integration.type}</p>
                    </div>
                  </div>
                  <Badge variant={integration.connected ? "default" : "secondary"}>
                    {integration.connected ? "Connected" : "Disconnected"}
                  </Badge>
                </div>
                {integration.configured ? (
                  <div className="mt-2 flex items-center gap-1">
                    <span className="text-xs text-green-600">✓ Configured</span>
                  </div>
                ) : (
                  <div className="mt-2 flex items-center gap-1">
                    <span className="text-xs text-muted-foreground">Not configured</span>
                  </div>
                )}
              </CardHeader>
              <CardContent className="p-4 space-y-3">
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Last tested</p>
                  <p className="text-sm">
                    {integration.lastTestedAt ? new Date(integration.lastTestedAt).toLocaleString() : "Never"}
                  </p>
                </div>
                {integration.lastTestResult && (
                  <div className={cn("p-2 rounded-md text-xs", integration.lastTestResult === "success" ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700")}>
                    {integration.lastTestResult === "success" ? "Connection test passed" : "Connection test failed"}
                    {integration.lastTestError && ` — ${integration.lastTestError}`}
                  </div>
                )}
              </CardContent>
              <CardFooter className="p-3 border-t border-input">
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleTest(integration.id)}
                    disabled={testing}
                    className="flex-1"
                  >
                    {testing ? <RefreshCw className="w-3 h-3 mr-1" /> : <RefreshCw className="w-3 h-3 mr-1" />} Test
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleConfigure(integration.id)}
                    className="flex-1"
                  >
                    Configure
                  </Button>
                </div>
              </CardFooter>
            </Card>
          );
        })}
      </div>

      {configOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <Card className="w-full max-w-md p-6">
            <CardHeader>
              <CardTitle className="font-semibold">Configure {TYPE_LABELS[configOpen]}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Enter configuration values. Credentials are stored server-side
                and never exposed to the browser.
              </p>
              <div className="space-y-2">
                <label className="text-sm font-medium">Configuration (JSON)</label>
                <textarea
                  value={configValue}
                  onChange={(e) => setConfigValue(e.target.value)}
                  rows={4}
                  placeholder='{"apiKey": "..."}'
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm font-mono focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>
            </CardContent>
            <CardFooter className="flex gap-2">
              <Button variant="outline" onClick={() => setConfigOpen(null)}>Cancel</Button>
              <Button onClick={() => {
                try {
                  JSON.parse(configValue || "{}");
                  configureIntegration.mutate({ id: configOpen, config: JSON.parse(configValue) });
                  setConfigOpen(null);
                } catch {
                  // invalid json
                }
              }}>
                Save
              </Button>
            </CardFooter>
          </Card>
        </div>
      )}
    </div>
  );
}
