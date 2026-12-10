import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import {
  AutomationHealth,
  AutomationExecution,
} from "@/types";
import { toast } from "sonner";

export function useAutomationHealth() {
  return useQuery<AutomationHealth>({
    queryKey: ["automation-health"],
    queryFn: async () => {
      const { data } = await api.get("/automations/health");
      return data;
    },
    refetchInterval: 30000,
    enabled: !!localStorage.getItem("sd_token"),
  });
}

export function useTestN8nConnection() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const { data } = await api.post("/automations/test");
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["automation-health"] });
      toast.success("n8n connection test completed");
    },
    onError: (err: any) => {
      toast.error(
        err.response?.data?.error?.message || "n8n connection test failed",
      );
    },
  });
}

export function useTriggerTestWorkflow() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const { data } = await api.post("/automations/test-workflow");
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["executions"] });
      toast.success("Test workflow triggered");
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.error?.message || "Test failed");
    },
  });
}

export function useExecutions(params: {
  page?: number;
  limit?: number;
  status?: string;
}) {
  return useQuery({
    queryKey: ["executions", params],
    queryFn: async () => {
      const { data } = await api.get("/automations/executions", { params });
      return data;
    },
    enabled: !!localStorage.getItem("sd_token"),
  });
}

export function useExecution(id: string) {
  return useQuery<AutomationExecution>({
    queryKey: ["execution", id],
    queryFn: async () => {
      const { data } = await api.get(`/automations/executions/${id}`);
      return data.execution;
    },
    enabled: !!id,
  });
}
