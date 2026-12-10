import { useCallback } from "react";

export function useAuth() {
  const getToken = useCallback(() => localStorage.getItem("sd_token"), []);
  const getUser = useCallback(() => {
    const raw = localStorage.getItem("sd_user");
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }, []);
  const setSession = useCallback((token: string, user: any) => {
    localStorage.setItem("sd_token", token);
    localStorage.setItem("sd_user", JSON.stringify(user));
  }, []);
  const clearSession = useCallback(() => {
    localStorage.removeItem("sd_token");
    localStorage.removeItem("sd_user");
  }, []);
  const isAuthenticated = useCallback(() => !!getToken(), [getToken]);

  return {
    token: getToken(),
    user: getUser(),
    setSession,
    clearSession,
    isAuthenticated,
  };
}
