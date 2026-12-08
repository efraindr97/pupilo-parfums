import * as React from "react";
import { ChevronDown, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

const baseFieldClasses = [
  "w-full rounded-[var(--radius-md)] border border-border-strong bg-surface",
  "px-4 py-2.5 text-sm sm:text-base text-ink-primary placeholder:text-ink-muted",
  "shadow-[var(--shadow-sm)]",
  "transition-[border-color,background-color,box-shadow] duration-[var(--duration-fast)] ease-[var(--ease-luxury)]",
  "hover:border-gold-border",
  "focus-visible:border-gold",
  "disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-muted",
].join(" ");

export type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

export const Input = React.forwardRef<HTMLInputElement, InputProps>(function Input(
  { className, type = "text", ...props },
  ref,
) {
  return (
    <input
      ref={ref}
      type={type}
      className={cn(baseFieldClasses, "min-h-11", className)}
      {...props}
    />
  );
});

export type TextareaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement>;

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  function Textarea({ className, rows = 4, ...props }, ref) {
    return (
      <textarea
        ref={ref}
        rows={rows}
        className={cn(baseFieldClasses, "min-h-28 resize-y leading-relaxed", className)}
        {...props}
      />
    );
  },
);

export type SelectProps = React.SelectHTMLAttributes<HTMLSelectElement>;

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  function Select({ className, children, ...props }, ref) {
    return (
      <div className="relative w-full">
        <select
          ref={ref}
          className={cn(
            baseFieldClasses,
            "min-h-11 appearance-none pr-10 cursor-pointer",
            className,
          )}
          {...props}
        >
          {children}
        </select>
        <ChevronDown
          aria-hidden="true"
          className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-muted"
        />
      </div>
    );
  },
);

export interface FieldErrorProps extends React.HTMLAttributes<HTMLParagraphElement> {
  id: string;
}

/**
 * Companion error message paired with a control's `data-error={id}` attribute.
 * Revealed automatically after interaction via CSS `:user-invalid` / `.user-invalid-fallback`.
 */
export function FieldError({ id, className, children, ...props }: FieldErrorProps) {
  return (
    <p id={id} className={cn("field-error-msg", className)} {...props}>
      <span role="img" aria-label="Error" className="mt-0.5 inline-flex shrink-0">
        <AlertCircle aria-hidden="true" className="size-3.5" />
      </span>
      <span>{children}</span>
    </p>
  );
}
