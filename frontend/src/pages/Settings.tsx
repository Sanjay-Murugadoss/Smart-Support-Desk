"use client";

import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { User, Mail, Lock, ShieldAlert, Database, PlugZap } from "lucide-react";

export function SettingsPage() {
  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold">Settings</h1>
      <p className="text-muted-foreground">
        Manage your account and application preferences
      </p>

      <Card>
        <CardHeader>
          <CardTitle className="font-semibold">Profile</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">Full name</label>
              <Input defaultValue="Support Agent" disabled />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">Email</label>
              <Input defaultValue="agent@example.com" disabled />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">Role</label>
              <Input defaultValue="Agent" disabled />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">Theme</label>
              <select className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <option>System</option>
                <option>Light</option>
                <option>Dark</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="font-semibold">Security</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-muted-foreground">Current password</label>
            <Input type="password" placeholder="••••••••" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-muted-foreground">New password</label>
            <Input type="password" placeholder="••••••••" />
          </div>
          <Button variant="outline">Save changes</Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="font-semibold">Integration credentials (admin)</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Server-side credentials for third-party services. These are never
            exposed to the browser.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center gap-3 p-3 rounded-lg border border-input">
              <PlugZap className="w-4 h-4" />
              <div>
                <p className="text-sm font-medium">n8n webhook secret</p>
                <p className="text-xs text-muted-foreground">Server-side only</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-lg border border-input">
              <Database className="w-4 h-4" />
              <div>
                <p className="text-sm font-medium">PostgreSQL</p>
                <p className="text-xs text-muted-foreground">Server-side only</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
