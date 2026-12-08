import * as React from "react";
import { useInView } from "motion/react";
import { TextEffect } from "@/components/motion-primitives/text-effect";
import { cn } from "@/lib/utils";

export interface VaporHeadingProps {
  children?: React.ReactNode;
  text?: string;
  as?: "h1" | "h2" | "h3" | "h4" | "p" | "span";
  id?: string;
  tabIndex?: number;
  className?: string;
  delay?: number;
  immediate?: boolean;
}

/**
 * Revelado tipográfico "Vapor" (fade-in con desenfoque suave palabra por palabra)
 * construido con Motion Primitives (`TextEffect` + `useInView`).
 * Se activa al entrar en el viewport al hacer scroll (o de inmediato en el Hero).
 */
export function VaporHeading({
  children,
  text,
  as = "h2",
  id,
  tabIndex,
  className,
  delay = 0.05,
  immediate = false,
}: VaporHeadingProps) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const isInView = useInView(containerRef, { once: true, amount: 0.2 });
  const shouldTrigger = immediate || isInView;

  return (
    <div ref={containerRef} id={id} tabIndex={tabIndex} className="outline-none">
      <TextEffect
        as={as}
        per="word"
        preset="fade-in-blur"
        trigger={shouldTrigger}
        delay={delay}
        speedSegment={0.85}
        className={cn("font-display tracking-[0.03em] text-ink-primary", className)}
      >
        {text ?? children}
      </TextEffect>
    </div>
  );
}
