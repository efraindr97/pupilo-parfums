import * as React from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface NativeDialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
  closeLabel?: string;
  size?: "sm" | "md" | "lg" | "xl";
  closedBy?: "any" | "closerequest" | "none";
}

const sizeClasses: Record<NonNullable<NativeDialogProps["size"]>, string> = {
  sm: "max-w-md",
  md: "max-w-lg",
  lg: "max-w-2xl",
  xl: "max-w-4xl",
};

function isPointerOutsideDialog(event: PointerEvent, dialog: HTMLDialogElement): boolean {
  const rect = dialog.getBoundingClientRect();
  return (
    event.clientX < rect.left ||
    event.clientX > rect.right ||
    event.clientY < rect.top ||
    event.clientY > rect.bottom
  );
}

/**
 * Accessible native modal `<dialog>` using `showModal()`, declarative `closedby="any"`,
 * and a bounding-box pointerdown/pointerup fallback for browsers without `closedby` (Safari).
 *
 * Intentionally omits redundant `role="dialog"` and `aria-modal` attributes, and leaves
 * focus trapping, `Esc` handling, and focus restoration to the browser's native modal layer.
 */
export function NativeDialog({
  open,
  onClose,
  title,
  description,
  children,
  className,
  closeLabel = "Cerrar ventana",
  size = "lg",
  closedBy = "any",
}: NativeDialogProps) {
  const dialogRef = React.useRef<HTMLDialogElement>(null);
  const titleId = React.useId();
  const descriptionId = React.useId();
  const onCloseRef = React.useRef(onClose);

  React.useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  // Synchronize React `open` state with native top-layer modal state
  React.useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  // Native close event + Safari fallback for `closedby="any"` light-dismiss
  React.useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      // Reset returnValue so stale values never leak on subsequent Esc dismissals
      dialog.returnValue = "";
      onCloseRef.current();
    };

    dialog.addEventListener("close", handleClose);

    const needsLightDismissFallback =
      closedBy === "any" &&
      typeof HTMLDialogElement !== "undefined" &&
      !("closedBy" in HTMLDialogElement.prototype);

    let pressedOutside = false;

    const handlePointerDown = (event: PointerEvent) => {
      pressedOutside = isPointerOutsideDialog(event, dialog);
    };

    const handlePointerUp = (event: PointerEvent) => {
      if (pressedOutside && isPointerOutsideDialog(event, dialog)) {
        dialog.close();
      }
      pressedOutside = false;
    };

    if (needsLightDismissFallback) {
      dialog.addEventListener("pointerdown", handlePointerDown);
      dialog.addEventListener("pointerup", handlePointerUp);
    }

    return () => {
      dialog.removeEventListener("close", handleClose);
      if (needsLightDismissFallback) {
        dialog.removeEventListener("pointerdown", handlePointerDown);
        dialog.removeEventListener("pointerup", handlePointerUp);
      }
    };
  }, [closedBy]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      {...({ closedby: closedBy } as Record<string, string>)}
      className={cn(
        "editorial-dialog m-auto w-[min(calc(100vw-2rem),100%)] max-h-[min(88dvh,54rem)]",
        "overflow-hidden rounded-[var(--radius-xl)] border border-gold-border/70",
        "bg-surface p-0 text-ink-primary shadow-[var(--shadow-modal)]",
        sizeClasses[size],
        className,
      )}
    >
      <div className="flex items-start justify-between gap-4 border-b border-border-subtle px-6 py-5">
        <div className="min-w-0">
          <h1
            id={titleId}
            className="font-display text-xl sm:text-2xl font-semibold tracking-[0.04em] text-ink-primary"
          >
            {title}
          </h1>
          {description ? (
            <p
              id={descriptionId}
              className="mt-1 text-sm leading-relaxed text-ink-secondary"
            >
              {description}
            </p>
          ) : null}
        </div>

        <button
          type="button"
          onClick={() => dialogRef.current?.close()}
          aria-label={closeLabel}
          className={cn(
            "inline-flex size-10 shrink-0 items-center justify-center rounded-[var(--radius-md)]",
            "border border-border-subtle bg-elevated text-ink-primary cursor-pointer",
            "transition-[background-color,border-color,color,transform] duration-[var(--duration-fast)] ease-[var(--ease-luxury)]",
            "hover:border-gold-border hover:bg-gold-soft hover:text-gold active:scale-95",
          )}
        >
          <X aria-hidden="true" className="size-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
    </dialog>
  );
}
