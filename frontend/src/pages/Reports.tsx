"use client";

import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart3, Activity, Clock, Ticket as TicketIcon, Zap } from "lucide-react";
import { EmptyState } from "@/components/common/EmptyState";

export function ReportsPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Reports</h1>
          <p className="text-muted-foreground">
            Support operations analytics and exportable reports
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="p-4">
            <CardTitle className="font-semibold">Ticket volume</CardTitle>
          </CardHeader>
          <CardContent className="p-4">
            <div className="h-48 w-full flex items-end gap-2">
              {[...Array(12)].map((_, i) => (
                <div
                  key={i}
                  className={cn(
                    "flex-1 bg-brand-600/60 rounded-t-sm transition-all duration-300 hover:bg-brand-600",
                    i % 3 === 0 ? "h-[40%]" : i % 4 === 0 ? "h-[75%]" : "h-[55%]",
                  )}
                />
              ))}
            </div>
            <div className="mt-4 flex justify-between text-xs text-muted-foreground">
              {["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"].map((m) => (
                <div key={m} className="text-center w-full">{m}</div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="p-4">
            <CardTitle className="font-semibold">Resolution time</CardTitle>
          </CardHeader>
          <CardContent className="p-4">
            <div className="text-center py-10">
              <Clock className="w-12 h-12 text-muted-foreground mx-auto mb-2" />
              <div className="text-3xl font-bold">24 min</div>
              <p className="text-sm text-muted-foreground">Average resolution time</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="p-4">
            <CardTitle className="font-semibold">Automation rate</CardTitle>
          </CardHeader>
          <CardContent className="p-4">
            <div className="text-center py-10">
              <Zap className="w-12 h-12 text-brand-600 mx-auto mb-2" />
              <div className="text-3xl font-bold">94%</div>
              <p className="text-sm text-muted-foreground">Tickets handled by automation</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="p-4">
          <CardTitle className="font-semibold">Recent activity</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-input text-left text-muted-foreground">
                  <th className="p-4 font-medium">Time</th>
                  <th className="p-4 font-medium">Event</th>
                  <th className="p-4 font-medium">Ticket</th>
                  <th className="p-4 font-medium">Actor</th>
                </tr>
              </thead>
              <tbody>
                {[...Array(5)].map((_, i) => (
                  <tr key={i} className="border-b border-input">
                    <td className="p-4 text-sm text-muted-foreground">Just now</td>
                    <td className="p-4">Ticket created</td>
                    <td className="p-4 font-mono text-xs">TK-...</td>
                    <td className="p-4">Customer</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

import { cn } from "@/lib/utils";
