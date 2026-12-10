"use client";

import React from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { loginSchema, LoginInput } from "@/zod/schemas";
import api from "@/lib/api";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import { Mail, Lock, AlertCircle } from "lucide-react";

export function LoginPage() {
  const navigate = useNavigate();
  const { setSession, isAuthenticated } = useAuth();

  if (isAuthenticated()) return <Navigate to="/dashboard" replace />;

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({ resolver: zodResolver(loginSchema) });

  const onSubmit = async (data: LoginInput) => {
    try {
      const res = await api.post("/auth/login", data);
      setSession(res.data.token, res.data.user);
      navigate("/", { replace: true });
    } catch (err: any) {
      const status = err.response?.status;
      const backendMsg = err.response?.data?.error?.message || err.response?.data?.message;
      const diagnostic = backendMsg
        ? `${status ? `[${status}] ` : ""}${backendMsg}`
        : `${status ? `[${status}] ` : ""}${err.message || "Login failed"}`;
      toast.error(diagnostic);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <Card className="w-full max-w-md shadow-premium">
        <CardHeader className="text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-xl bg-brand-600 flex items-center justify-center text-white font-bold">
              SD
            </div>
            <CardTitle className="text-2xl">Smart Support Desk</CardTitle>
          </div>
          <CardDescription>Sign in to your support account</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2 pl-3">
                <Mail className="w-4 h-4 text-muted-foreground" />
                <input
                  {...register("email")}
                  type="email"
                  placeholder="Email address"
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                />
              </div>
              {errors.email && (
                <p className="text-xs text-destructive pl-4">{errors.email.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-2 pl-3">
                <Lock className="w-4 h-4 text-muted-foreground" />
                <input
                  {...register("password")}
                  type="password"
                  placeholder="Password"
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                />
              </div>
              {errors.password && (
                <p className="text-xs text-destructive pl-4">{errors.password.message}</p>
              )}
            </div>
            <Button type="submit" className="w-full">
              Sign in
            </Button>
          </form>
        </CardContent>
        <CardFooter className="flex flex-col gap-2 text-center">
          <p className="text-xs text-muted-foreground">
            Demo credentials: agent@example.com / password123
          </p>
        </CardFooter>
      </Card>
      <div className="fixed bottom-4 left-4 text-xs text-muted-foreground">
        <AlertCircle size={14} className="mr-1" /> Demo credentials: agent@example.com / password123
      </div>
    </div>
  );
}
