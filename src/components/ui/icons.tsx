import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * Ícono oficial de WhatsApp (silueta geométrica oficial).
 * Soporta `variant="ink"` (negro obsidiana / currentColor sobre botones dorados)
 * o `variant="gold-foil"` (degradado metálico dorado exacto del cliente).
 */
export function WhatsAppIcon({
  className,
  variant = "ink",
}: {
  className?: string;
  variant?: "ink" | "gold-foil";
}) {
  const gradId = React.useId();

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("size-4 shrink-0", className)}
    >
      {variant === "gold-foil" ? (
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F0C900" />
            <stop offset="28%" stopColor="#E0B000" />
            <stop offset="46%" stopColor="#E9C62F" />
            <stop offset="68%" stopColor="#FDF781" />
            <stop offset="82%" stopColor="#FCEC6C" />
            <stop offset="100%" stopColor="#FBD936" />
          </linearGradient>
        </defs>
      ) : null}
      <path
        fill={variant === "gold-foil" ? `url(#${gradId})` : "currentColor"}
        fillRule="evenodd"
        clipRule="evenodd"
        d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.49 0 .14 5.34.14 11.92c0 2.1.55 4.15 1.59 5.96L0 24l6.29-1.65a11.9 11.9 0 0 0 5.77 1.47h.01c6.57 0 11.92-5.34 11.92-11.92 0-3.18-1.24-6.18-3.47-8.42ZM12.06 21.8h-.01a9.88 9.88 0 0 1-5.04-1.38l-.36-.21-3.73.98 1-3.64-.24-.37a9.87 9.87 0 0 1-1.52-5.26c0-5.46 4.44-9.9 9.91-9.9 2.65 0 5.13 1.03 7 2.9a9.84 9.84 0 0 1 2.9 7.01c0 5.46-4.44 9.9-9.91 9.9Zm5.43-7.42c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.08-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.22 3.08.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35Z"
      />
    </svg>
  );
}

/**
 * Ícono editorial reutilizable con trazo en degradado metálico dorado
 * usando los hexadecimales exactos de la referencia del cliente.
 */
export function GoldFoilIcon({
  name,
  className,
}: {
  name: "shield" | "sparkles" | "package" | "pyramid" | "droplet";
  className?: string;
}) {
  const gradId = React.useId();

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("size-5 shrink-0", className)}
    >
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F0C900" />
          <stop offset="30%" stopColor="#E0B000" />
          <stop offset="50%" stopColor="#E9C62F" />
          <stop offset="68%" stopColor="#FDF781" />
          <stop offset="85%" stopColor="#FCEC6C" />
          <stop offset="100%" stopColor="#FBD936" />
        </linearGradient>
      </defs>
      {name === "shield" && (
        <path
          d="M12 2.5L4.5 5.6V11.4C4.5 16.4 7.7 20.6 12 22C16.3 20.6 19.5 16.4 19.5 11.4V5.6L12 2.5ZM9.5 12.2L11.2 13.9L14.8 10.1"
          stroke={`url(#${gradId})`}
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      {name === "sparkles" && (
        <path
          d="M12 3L13.9 8.6L19.5 10.5L13.9 12.4L12 18L10.1 12.4L4.5 10.5L10.1 8.6L12 3ZM18.5 15.5L19.3 17.7L21.5 18.5L19.3 19.3L18.5 21.5L17.7 19.3L15.5 18.5L17.7 17.7L18.5 15.5Z"
          stroke={`url(#${gradId})`}
          strokeWidth="1.65"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      {name === "package" && (
        <path
          d="M12 2.5L20 7V17L12 21.5L4 17V7L12 2.5ZM4 7L12 11.5M12 11.5L20 7M12 11.5V21.5"
          stroke={`url(#${gradId})`}
          strokeWidth="1.65"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      {name === "pyramid" && (
        <path
          d="M12 3L21 20H3L12 3ZM8.6 9.5H15.4M5.8 14.8H18.2"
          stroke={`url(#${gradId})`}
          strokeWidth="1.65"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      {name === "droplet" && (
        <path
          d="M12 2.8C12 2.8 5.5 10 5.5 14.5C5.5 18.1 8.4 21 12 21C15.6 21 18.5 18.1 18.5 14.5C18.5 10 12 2.8 12 2.8Z"
          stroke={`url(#${gradId})`}
          strokeWidth="1.65"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
}
