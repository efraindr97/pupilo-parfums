import * as React from "react";
import { cn } from "@/lib/utils";

export interface Tilt3DProps {
  children: React.ReactNode;
  className?: string;
  /** Máximo ángulo de inclinación 3D en grados */
  maxTilt?: number;
  /** Muestra un reflejo especular dorado metálico que sigue el puntero */
  glare?: boolean;
  /** Levitación 3D sutil en reposo antes de interactuar */
  idleFloat?: boolean;
}

/**
 * Escenario 3D editorial fluido (60fps GPU).
 * - Inclinación real `rotateX`/`rotateY` + elevación `scale3d` + sombra dinámica.
 * - Brillo especular oro metálico reactivo al puntero.
 * - Levitación 3D opcional en reposo (`idleFloat`) que se desactiva suavemente al mover el cursor.
 */
export function Tilt3D({
  children,
  className,
  maxTilt = 12,
  glare = true,
  idleFloat = false,
}: Tilt3DProps) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const surfaceRef = React.useRef<HTMLDivElement>(null);
  const glareRef = React.useRef<HTMLDivElement>(null);
  const frameRef = React.useRef<number | null>(null);
  const [isInteracting, setIsInteracting] = React.useState(false);

  const canTilt = React.useCallback(() => {
    if (typeof window === "undefined") return false;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
    if (window.matchMedia("(pointer: coarse)").matches) return false;
    return true;
  }, []);

  const handlePointerMove = React.useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      if (!canTilt()) return;
      const el = containerRef.current;
      const surface = surfaceRef.current;
      if (!el || !surface) return;

      if (!isInteracting) setIsInteracting(true);

      const rect = el.getBoundingClientRect();
      const px = (event.clientX - rect.left) / rect.width;
      const py = (event.clientY - rect.top) / rect.height;

      const rotateY = (px - 0.5) * (maxTilt * 2);
      const rotateX = (0.5 - py) * (maxTilt * 2);
      const shadowX = ((0.5 - px) * 28).toFixed(1);
      const shadowY = ((0.5 - py) * 24 + 22).toFixed(1);

      if (frameRef.current) cancelAnimationFrame(frameRef.current);
      frameRef.current = requestAnimationFrame(() => {
        surface.style.transition = "transform 110ms cubic-bezier(0.2, 0.8, 0.2, 1), box-shadow 140ms ease-out";
        surface.style.transform = `rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale3d(1.03, 1.03, 1.03)`;
        surface.style.boxShadow = `${shadowX}px ${shadowY}px 48px -12px rgba(0, 0, 0, 0.62), 0 0 32px -12px rgba(240, 201, 0, 0.34)`;

        if (glare && glareRef.current) {
          glareRef.current.style.opacity = "1";
          glareRef.current.style.background = `radial-gradient(circle 320px at ${(px * 100).toFixed(1)}% ${(py * 100).toFixed(1)}%, rgb(253 247 129 / 0.36), rgb(240 201 0 / 0.14) 40%, transparent 72%)`;
        }
      });
    },
    [canTilt, glare, isInteracting, maxTilt],
  );

  const handlePointerLeave = React.useCallback(() => {
    setIsInteracting(false);
    const surface = surfaceRef.current;
    if (frameRef.current) cancelAnimationFrame(frameRef.current);
    if (surface) {
      surface.style.transition = "transform 560ms cubic-bezier(0.16, 1, 0.3, 1), box-shadow 560ms ease-out";
      surface.style.transform = "rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)";
      surface.style.boxShadow = "";
    }
    if (glareRef.current) {
      glareRef.current.style.opacity = "0";
    }
  }, []);

  React.useEffect(() => {
    return () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={cn("tilt-3d-perspective", className)}
    >
      <div
        ref={surfaceRef}
        className={cn(
          "tilt-3d-surface relative h-full w-full",
          idleFloat && !isInteracting && "tilt-3d-idle-float",
        )}
      >
        {children}
        {glare ? (
          <div
            ref={glareRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-30 rounded-[inherit] opacity-0 transition-opacity duration-300"
          />
        ) : null}
      </div>
    </div>
  );
}
