import * as React from "react";
import { cn } from "@/lib/utils";

export type SkeletonProps = React.HTMLAttributes<HTMLDivElement>;

/**
 * Accessible decorative loading placeholder.
 * Uses CSS shimmer respecting `prefers-reduced-motion: reduce`.
 */
export function Skeleton({ className, ...props }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={cn("skeleton-shimmer rounded-[var(--radius-sm)]", className)}
      {...props}
    />
  );
}

/**
 * Loading skeleton matching the editorial perfume catalog card geometry
 * to prevent Cumulative Layout Shift (CLS).
 */
export function PerfumeCardSkeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "flex flex-col overflow-hidden border-t border-border-subtle pt-5",
        className,
      )}
    >
      <Skeleton className="aspect-square w-full" />
      <div className="mt-5 flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <Skeleton className="h-3.5 w-24" />
          <Skeleton className="h-3.5 w-14" />
        </div>
        <Skeleton className="h-6 w-3/4" />
        <div className="flex flex-col gap-1.5">
          <Skeleton className="h-3.5 w-full" />
          <Skeleton className="h-3.5 w-5/6" />
        </div>
        <div className="mt-2 flex items-center justify-between gap-3 border-t border-border-subtle pt-4">
          <Skeleton className="h-5 w-16" />
          <Skeleton className="h-10 w-36" />
        </div>
      </div>
    </div>
  );
}
