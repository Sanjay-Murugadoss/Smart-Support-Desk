import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { Integration } from "@/types";
import { toast } from "sonner";

export function useIntegrations() {
  return useQuery<Integration[]>({
    queryKey: ["integrations"],
    queryFn: async () => {
      const { data } = await api.get("/integrations");
      return data.integrations;
    },
    enabled: !!localStorage.getItem("sd_token"),
  });
}

export function useTestIntegration() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await api.post(`/integrations/${id}/test`);
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["integrations"] });
      toast.success("Connection test completed");
    },
    onError: (err: any) => {
      toast.error(
        err.response?.data?.error?.message || "Connection test failed",
      );
    },
  });
}

export function useConfigureIntegration() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, config }: { id: string; config: Record<string, unknown> }) => {
      const { data } = await api.post(`/integrations/${id}/configure`, { config });
      return data.integration;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["integrations"] });
      toast.success("Integration configured");
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.error?.message || "Configure failed");
    },
  });
}
