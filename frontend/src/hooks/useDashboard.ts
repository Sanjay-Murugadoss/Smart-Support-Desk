import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";
import { DashboardStats } from "@/types";

export function useDashboardStats() {
  return useQuery<DashboardStats>({
    queryKey: ["dashboard"],
    queryFn: async () => {
      const { data } = await api.get("/dashboard/stats");
      return data.stats;
    },
    enabled: !!localStorage.getItem("sd_token"),
    refetchInterval: 60000,
  });
}
