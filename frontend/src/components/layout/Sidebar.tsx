"use client";

import * as React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  FileText,
  List,
  UserRoundCog,
  Settings,
  BarChart3,
  Bot,
  Activity,
  PlugZap,
  ShieldAlert,
  Mail,
  LogOut,
  ChevronLeft,
  Menu,
  Layout,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface NavItem {
  href: string;
  label: string;
  icon: React.ElementType;
  roles?: string[];
}

const NAV_ITEMS: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/submit-ticket", label: "Submit Ticket", icon: FileText },
  { href: "/tickets", label: "All Tickets", icon: List },
  { href: "/tickets/assigned", label: "My Assigned Tickets", icon: UserRoundCog },
  { href: "/ai-classification", label: "AI Classification", icon: Bot },
  { href: "/automation-center", label: "Automation Center", icon: PlugZap },
  { href: "/workflow-executions", label: "Workflow Executions", icon: Activity },
  { href: "/integrations", label: "Integrations", icon: ShieldAlert },
  { href: "/reports", label: "Reports", icon: BarChart3 },
  { href: "/settings", label: "Settings", icon: Settings },
];

export interface SidebarProps {
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
}

export function Sidebar({ collapsed, setCollapsed }: SidebarProps) {
  const navigate = useNavigate();
  const location = useLocation();

  const isActive = (href: string) =>
    location.pathname === href ||
    (href !== "/" && location.pathname.startsWith(`${href}/`));

  return (
    <aside
      className={cn(
        "fixed inset-y-0 left-0 z-50 flex flex-col border-r border-input transition-all duration-300 ease-in-out bg-background",
        collapsed ? "w-16" : "w-64",
      )}
    >
      <div className="flex items-center justify-between h-12 px-4 shrink-0 border-b border-input">
        {collapsed ? (
          <Button variant="ghost" size="sm" onClick={() => setCollapsed(false)}>
            <ChevronLeft className="w-4 h-4" />
          </Button>
        ) : (
          <>
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-xl bg-brand-600 flex items-center justify-center text-xs font-bold text-white">
                SD
              </div>
              <span className="font-semibold tracking-tight">Smart Support</span>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setCollapsed(true)}
              className="ml-auto"
              aria-label="Collapse sidebar"
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
          </>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto px-2 py-4 space-y-1">
        {NAV_ITEMS.map((item) => {
          const active = isActive(item.href);
          const Icon = item.icon;
          return (
            <button
              key={item.href}
              onClick={() => navigate(item.href)}
              className={cn(
                "flex flex-col items-center justify-center w-full gap-1.5 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200",
                active
                  ? "bg-brand-50 text-brand-600 dark:bg-brand-600/10 dark:text-brand-400"
                  : "text-foreground hover:bg-accent hover:text-accent-foreground",
                collapsed ? "justify-center" : "justify-start gap-3",
              )}
              aria-pressed={active}
              title={collapsed ? item.label : undefined}
            >
              <Icon className={cn("w-5 h-5", collapsed ? "mx-auto" : "")} />
              {!collapsed && <span>{item.label}</span>}
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-input shrink-0">
        <button
          onClick={() => navigate("/login")}
          className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-sm text-muted-foreground hover:bg-accent transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign out</span>
        </button>
      </div>
    </aside>
  );
}

export interface TopBarProps {
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
  theme: "light" | "dark";
  toggleTheme: () => void;
  user?: { name?: string | null; email?: string | null; role?: string };
}

export function TopBar({
  collapsed,
  setCollapsed,
  theme,
  toggleTheme,
  user,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-40 flex h-12 items-center justify-between shrink-0 border-b border-input bg-background/80 backdrop-blur-lg">
      <div className="flex items-center gap-3 px-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setCollapsed(!collapsed)}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          <Menu className="w-4 h-4" />
        </Button>
        <span className="text-sm font-semibold text-muted-foreground">
          Smart Support Desk
        </span>
      </div>

      <div className="flex items-center gap-2 px-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={toggleTheme}
          aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
        >
          {theme === "dark" ? (
            <Layout className="w-4 h-4" />
          ) : (
            <Mail className="w-4 h-4" />
          )}
        </Button>
        {user && (
          <div className="flex items-center gap-2 pl-2 border-l border-input">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-medium">{user.name || user.email}</p>
              <p className="text-xs text-muted-foreground capitalize">
                {user.role}
              </p>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
