"use client";

import React from "react";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  createTicketSchema,
  CreateTicketInput,
} from "@/zod/schemas";
import { useCreateTicket } from "@/hooks/useTickets";
import { Mail, User, Ticket as TicketIcon, AlertCircle, CheckCircle2 } from "lucide-react";

const CATEGORIES: { value: "billing" | "technical" | "account" | "general"; label: string }[] = [
  { value: "billing", label: "Billing" },
  { value: "technical", label: "Technical" },
  { value: "account", label: "Account" },
  { value: "general", label: "General" },
];

export function SubmitTicketPage() {
  const navigate = useNavigate();
  const createTicket = useCreateTicket();

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<CreateTicketInput>({
    resolver: zodResolver(createTicketSchema),
    defaultValues: {
      customerName: "",
      email: "",
      subject: "",
      message: "",
      category: "general",
    },
  });

  const category = watch("category");

  const onSubmit = async (data: CreateTicketInput) => {
    const result = await createTicket.mutateAsync(data);
    // result.ticket contains confirmation fields
    const ticket = result.ticket;
    navigate(`/tickets/${ticket.id}`, { state: { confirmation: ticket } });
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold">Submit Ticket</h1>
          <p className="text-muted-foreground">
            Create a new support request. Our automation system will classify
            and route it to the right team.
          </p>
        </div>
      </div>

      <Card className="shadow-premium">
        <CardHeader>
          <CardTitle>Ticket details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">
                  Customer name
                </label>
                <div className="flex items-center gap-2 pl-3">
                  <User className="w-4 h-4 text-muted-foreground" />
                  <input
                    {...register("customerName")}
                    placeholder="John Doe"
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  />
                </div>
                {errors.customerName && (
                  <p className="text-xs text-destructive">{errors.customerName.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">
                  Email address
                </label>
                <div className="flex items-center gap-2 pl-3">
                  <Mail className="w-4 h-4 text-muted-foreground" />
                  <input
                    {...register("email")}
                    type="email"
                    placeholder="john@example.com"
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  />
                </div>
                {errors.email && (
                  <p className="text-xs text-destructive">{errors.email.message}</p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">
                Subject
              </label>
              <input
                {...register("subject")}
                placeholder="Payment failed twice"
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              />
              {errors.subject && (
                <p className="text-xs text-destructive">{errors.subject.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">
                Detailed message
              </label>
              <textarea
                {...register("message")}
                rows={5}
                placeholder="Describe your issue in detail..."
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              />
              {errors.message && (
                <p className="text-xs text-destructive">{errors.message.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">
                Category
              </label>
              <div className="grid grid-cols-2 gap-3">
                {CATEGORIES.map((c) => (
                  <button
                    key={c.value}
                    type="button"
                    onClick={() => setValue("category", c.value)}
                    className={cn(
                      "flex flex-col items-center gap-2 rounded-xl border px-3 py-3 text-sm font-medium transition-all duration-200",
                      category === c.value
                        ? "bg-brand-50 border-brand-600 text-brand-600 dark:bg-brand-600/10 dark:text-brand-400 dark:border-brand-400"
                        : "border-input bg-background text-foreground hover:bg-accent",
                    )}
                  >
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: category === c.value ? "#0ea5e9" : "transparent" }}>
                      <span className="text-[10px] font-bold">{c.label.charAt(0)}</span>
                    </div>
                    <span>{c.label}</span>
                  </button>
                ))}
              </div>
              <input
                {...register("category")}
                type="hidden"
              />
              {errors.category && (
                <p className="text-xs text-destructive">{errors.category.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">
                Attachment (optional)
              </label>
              <input
                type="file"
                className="block w-full text-sm text-muted-foreground file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-brand-50 file:text-brand-600 hover:file:bg-brand-100"
              />
            </div>

            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? "Submitting..." : "Submit Ticket"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
