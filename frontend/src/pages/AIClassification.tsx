"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { Bot, Zap, Ticket as TicketIcon, Mail, ShieldCheck } from "lucide-react";

export function AIClassificationPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">AI Classification</h1>
          <p className="text-muted-foreground">
            Automated ticket classification powered by n8n workflows
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 shadow-premium">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Bot className="w-5 h-5 text-brand-600" />
              <CardTitle className="font-semibold">Classification engine</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <p className="text-sm font-medium">How it works</p>
              <p className="text-sm text-muted-foreground">
                Every ticket submitted through the portal is sent to n8n, which
                classifies the category, assigns a priority, and routes it to
                the appropriate team.
              </p>
            </div>
            <div className="grid grid-cols-3 gap-4 border-t border-input pt-4">
              <div className="text-center">
                <div className="text-lg font-bold">Billing</div>
                <div className="text-xs text-muted-foreground">Payments, invoices</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-bold">Technical</div>
                <div className="text-xs text-muted-foreground">Bugs, outages</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-bold">Account</div>
                <div className="text-xs text-muted-foreground">Access, billing</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex items-center justify-between">
            <CardTitle className="font-semibold">Classification status</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-3 rounded-lg border border-input">
              <div>
                <p className="text-xs text-muted-foreground">Engine</p>
                <p className="font-medium">n8n + AI</p>
              </div>
              <Badge variant="default">Active</Badge>
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg border border-input">
              <div>
                <p className="text-xs text-muted-foreground">Categories</p>
                <p className="font-medium">4</p>
              </div>
              <Badge variant="outline">Billing, Technical, Account, General</Badge>
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg border border-input">
              <div>
                <p className="text-xs text-muted-foreground">Routing</p>
                <p className="font-medium">Automatic</p>
              </div>
              <Badge variant="secondary">Team-based</Badge>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="p-4">
            <div className="flex items-center gap-2">
              <Zap className="w-5 h-5 text-brand-600" />
              <CardTitle className="font-semibold">Automation routing</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="p-4 space-y-4">
            <p className="text-sm text-muted-foreground">
              Tickets are automatically routed based on AI classification results.
            </p>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm">Billing</span>
                <span className="text-sm font-medium">Billing Team</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Technical</span>
                <span className="text-sm font-medium">Engineering</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Account</span>
                <span className="text-sm font-medium">Account Ops</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">General</span>
                <span className="text-sm font-medium">General Support</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="p-4">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-green-600" />
              <CardTitle className="font-semibold">Safety &amp; idempotency</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="p-4 space-y-4">
            <p className="text-sm text-muted-foreground">
              Every submission uses a unique request ID and idempotency keys to
              prevent duplicate processing.
            </p>
            <div className="rounded-lg border border-input p-3">
              <p className="text-xs text-muted-foreground">
                No duplicate tickets are created for the same request.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
