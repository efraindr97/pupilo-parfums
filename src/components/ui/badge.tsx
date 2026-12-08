import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

export const badgeVariants = cva(
  [
    "inline-flex items-center gap-1.5 rounded-[var(--radius-pill)] border px-3 py-1",
    "font-sans text-[0.7rem] sm:text-xs font-medium uppercase tracking-[0.12em] leading-none",
    "transition-colors duration-[var(--duration-fast)] ease-[var(--ease-luxury)]",
  ].join(" "),
  {
    variants: {
      variant: {
        gold: "border-gold-border bg-gold-soft text-gold",
        subtle: "border-border-subtle bg-elevated text-ink-secondary",
        outline: "border-border-strong bg-transparent text-ink-primary",
        vibe: "border-gold-border/60 bg-surface text-ink-primary shadow-[var(--shadow-sm)]",
        success: "border-success/50 bg-success-bg text-success",
      },
    },
    defaultVariants: {
      variant: "gold",
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}
