"use client";

import * as React from "react";

export interface ThemeProviderProps {
  children: React.ReactNode;
}

const THEME_KEY = "sd_theme";

export function ThemeProvider({ children }: ThemeProviderProps) {
  const [theme, setTheme] = React.useState<"light" | "dark">("light");
  const mounted = React.useRef(false);

  React.useEffect(() => {
    mounted.current = true;
    const stored = localStorage.getItem(THEME_KEY) as "light" | "dark" | null;
    const prefersDark = window.matchMedia(
      "(prefers-color-scheme: dark)",
    ).matches;
    const initial = stored || (prefersDark ? "dark" : "light");
    setTheme(initial);
    document.documentElement.classList.toggle("dark", initial === "dark");
  }, []);

  const toggleTheme = () => {
    const next = theme === "light" ? "dark" : "light";
    setTheme(next);
    localStorage.setItem(THEME_KEY, next);
    document.documentElement.classList.toggle("dark", next === "dark");
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {mounted.current ? children : null}
    </ThemeContext.Provider>
  );
}

const ThemeContext = React.createContext<{
  theme: "light" | "dark";
  toggleTheme: () => void;
}>({ theme: "light", toggleTheme: () => {} });

export function useTheme() {
  const ctx = React.useContext(ThemeContext);
  return ctx;
}
