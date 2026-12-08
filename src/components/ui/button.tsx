import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

export const buttonVariants = cva(
  [
    "inline-flex items-center justify-center gap-2 whitespace-nowrap font-sans font-semibold",
    "tracking-[0.06em] uppercase transition-[background-color,border-color,color,box-shadow,transform]",
    "duration-[var(--duration-fast)] ease-[var(--ease-luxury)]",
    "select-none cursor-pointer",
    "active:scale-[0.985]",
    "disabled:opacity-50 disabled:pointer-events-none",
    "aria-disabled:opacity-50 aria-disabled:pointer-events-none",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0",
  ].join(" "),
  {
    variants: {
      variant: {
        primary: "btn-gold-foil",
        whatsapp: "btn-gold-foil btn-gold-shimmer",
        secondary: [
          "bg-surface text-ink-primary border border-border-strong",
          "hover:border-gold-border hover:bg-elevated hover:text-gold",
        ].join(" "),
        outline: [
          "bg-transparent text-ink-primary border border-border-strong",
          "hover:border-gold-border hover:bg-gold-soft hover:text-gold",
        ].join(" "),
        ghost: [
          "bg-transparent text-ink-secondary border border-transparent",
          "hover:text-gold",
        ].join(" "),
      },
      size: {
        sm: "min-h-10 px-4 py-2 text-[0.72rem] rounded-[var(--radius-sm)]",
        md: "min-h-11 px-5 py-2.5 text-xs rounded-[var(--radius-sm)]",
        lg: "min-h-12 px-7 py-3.5 text-xs sm:text-[0.8125rem] rounded-[var(--radius-sm)]",
        icon: "size-11 p-0 rounded-[var(--radius-sm)]",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  },
);

type ButtonBaseProps = VariantProps<typeof buttonVariants> & {
  asChild?: boolean;
  shimmer?: boolean;
  className?: string;
};

export type ButtonAsButtonProps = ButtonBaseProps &
  Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "href"> & {
    href?: undefined;
  };

export type ButtonAsAnchorProps = ButtonBaseProps &
  React.AnchorHTMLAttributes<HTMLAnchorElement> & {
    href: string;
    disabled?: boolean;
  };

export type ButtonProps = ButtonAsButtonProps | ButtonAsAnchorProps;

export const Button = React.forwardRef<HTMLButtonElement | HTMLAnchorElement, ButtonProps>(
  function Button(props, ref) {
    const {
      className,
      variant,
      size,
      shimmer = false,
      asChild = false,
      children,
      ...rest
    } = props;
    const classes = cn(
      buttonVariants({ variant, size }),
      shimmer && "btn-gold-shimmer",
      className,
    );

    if (asChild && React.isValidElement<Record<string, unknown>>(children)) {
      const childClassName =
        typeof children.props.className === "string" ? children.props.className : undefined;
      return React.cloneElement(children, {
        ...rest,
        className: cn(classes, childClassName),
      });
    }

    if ("href" in props && typeof props.href === "string") {
      const { href, disabled, ...anchorRest } = rest as Omit<
        ButtonAsAnchorProps,
        "className" | "variant" | "size" | "shimmer" | "asChild" | "children"
      >;
      return (
        <a
          ref={ref as React.Ref<HTMLAnchorElement>}
          href={disabled ? undefined : href}
          aria-disabled={disabled || undefined}
          className={classes}
          {...anchorRest}
        >
          {children}
        </a>
      );
    }

    const { type = "button", ...buttonRest } = rest as Omit<
      ButtonAsButtonProps,
      "className" | "variant" | "size" | "shimmer" | "asChild" | "children"
    >;

    return (
      <button
        ref={ref as React.Ref<HTMLButtonElement>}
        type={type}
        className={classes}
        {...buttonRest}
      >
        {children}
      </button>
    );
  },
);
