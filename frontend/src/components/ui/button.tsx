"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "destructive" | "outline" | "ghost" | "link";
  size?: "default" | "sm" | "lg";
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", size = "default", asChild = false, ...props }, ref) => {
    const Comp = asChild ? React.Fragment : "button";

    const variants = {
      default: "bg-brand-600 text-white hover:bg-brand-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none transition-shadow duration-200 shadow-sm",
      destructive:
        "bg-red-500 text-white hover:bg-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none",
      outline:
        "border border-input bg-background hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
      ghost:
        "hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
      link:
        "text-primary underline-offset-4 hover:underline focus-visible:outline-none",
    };

    const sizes = {
      default: "h-10 px-4 py-2 font-medium rounded-md",
      sm: "h-8 px-3 text-xs font-medium rounded-md",
      lg: "h-11 px-8 font-medium rounded-xl",
    };

    return (
      <Comp
        className={cn(
          "inline-flex items-center justify-center gap-2 whitespace-nowrap",
          variants[variant],
          sizes[size],
          className,
        )}
        ref={ref}
        {...(asChild ? {} : props)}
      >
        {asChild ? React.Children.only(props.children) : props.children}
      </Comp>
    );
  },
);
Button.displayName = "Button";

export { Button };
