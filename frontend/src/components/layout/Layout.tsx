"use client";

import React from "react";
import { Outlet } from "react-router-dom";
import { Sidebar, TopBar } from "./Sidebar";
import { useTheme } from "./ThemeProvider";

export function Layout() {
  const [collapsed, setCollapsed] = React.useState(false);
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="flex h-screen bg-background">
      <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />
      <div className="flex flex-col flex-1">
        <TopBar
          collapsed={collapsed}
          setCollapsed={setCollapsed}
          theme={theme}
          toggleTheme={toggleTheme}
        />
        <main className="flex-1 overflow-y-auto bg-background p-4 lg:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
