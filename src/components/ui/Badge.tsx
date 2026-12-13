import type { HTMLAttributes, ReactNode } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva("inline-flex items-center gap-1.5 rounded-md border font-medium whitespace-nowrap transition-colors", {
  variants: {
    variant: {
      default: "border-transparent bg-accent-dim text-accent-soft",
      accent: "border-border-accent bg-accent-ghost text-accent-soft",
      secondary: "border-border bg-surface-elevated text-muted",
      outline: "border-border-strong bg-transparent text-foreground-soft",
      muted: "border-border bg-transparent text-muted",
      success: "border-success/30 bg-success/10 text-success",
      warning: "border-warning/20 bg-warning/10 text-warning",
      destructive: "border-error/20 bg-error/10 text-error",
    },
    size: {
      xs: "px-2 py-0.5 text-[10px]",
      sm: "px-2.5 py-1 text-xs",
      md: "px-3 py-1.5 text-sm",
    },
  },
  defaultVariants: { variant: "default", size: "sm" },
});

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> { children: ReactNode }

export function Badge({ children, className, variant, size, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant, size }), className)} {...props}>{children}</span>;
}

export { badgeVariants };
