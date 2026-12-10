import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { Ticket, PaginatedResponse, CreateTicketInput } from "@/types";
import { toast } from "sonner";

export function useTickets(params: {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  priority?: string;
  status?: string;
  sort?: string;
  order?: string;
}) {
  return useQuery<PaginatedResponse<Ticket>>({
    queryKey: ["tickets", params],
    queryFn: async () => {
      const { data } = await api.get("/tickets", { params });
      return data;
    },
    enabled: !!localStorage.getItem("sd_token"),
  });
}

export function useTicket(id: string) {
  return useQuery<Ticket>({
    queryKey: ["ticket", id],
    queryFn: async () => {
      const { data } = await api.get(`/tickets/${id}`);
      return data.ticket;
    },
    enabled: !!id && !!localStorage.getItem("sd_token"),
  });
}

export function useCreateTicket() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: CreateTicketInput) => {
      const { data } = await api.post("/tickets", input);
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["tickets"] });
      qc.invalidateQueries({ queryKey: ["dashboard"] });
      toast.success("Ticket submitted successfully");
    },
    onError: (err: any) => {
      toast.error(
        err.response?.data?.error?.message || "Failed to submit ticket",
      );
    },
  });
}

export function useUpdateTicket() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: string;
      data: Partial<Ticket>;
    }) => {
      const { data: res } = await api.patch(`/tickets/${id}`, data);
      return res.ticket;
    },
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: ["tickets"] });
      qc.invalidateQueries({ queryKey: ["ticket", id] });
      qc.invalidateQueries({ queryKey: ["dashboard"] });
      toast.success("Ticket updated");
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.error?.message || "Update failed");
    },
  });
}
