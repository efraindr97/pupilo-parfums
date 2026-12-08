import * as React from "react";
import { Tilt3D } from "@/components/ui/tilt-3d";
import { Skeleton } from "@/components/ui/skeleton";

/**
 * Escenario 3D multicapa para el frasco protagonista del Hero.
 * Incluye capas reales de humo aromático en profundidad Z (`translateZ(22px)` y `translateZ(42px)`),
 * levitación 3D en reposo, esquinas doradas flotantes y reflejo especular GPU.
 */
export function HeroFlacon3D() {
  const [loaded, setLoaded] = React.useState(false);
  const imgRef = React.useRef<HTMLImageElement>(null);

  React.useEffect(() => {
    if (imgRef.current?.complete && imgRef.current.naturalWidth > 0) {
      setLoaded(true);
    }
  }, []);

  return (
    <Tilt3D maxTilt={13} glare idleFloat className="w-full py-2">
      <div className="relative border border-gold-border/65 bg-[#0a0a0c] shadow-[var(--shadow-card)] [transform-style:preserve-3d]">
        {/* Halo dorado trasero en profundidad negativa */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-4 -z-10 opacity-35 blur-2xl"
          style={{
            transform: "translateZ(-30px)",
            background:
              "radial-gradient(circle at 50% 45%, #F0C900 0%, rgba(224,176,0,0.22) 45%, transparent 72%)",
          }}
        />

        {/* Plano base: fotografía de estudio del frasco + humo ambiental interno */}
        <div className="relative overflow-hidden">
          {!loaded ? (
            <Skeleton className="aspect-[4/3] w-full rounded-none" />
          ) : null}

          <img
            ref={imgRef}
            src="/images/hero-flacon.webp"
            alt="Frasco escultórico de alta perfumería de Pupilo Parfums con tapón dorado sobre piedra oscura"
            width={1200}
            height={896}
            loading="eager"
            decoding="async"
            fetchPriority="high"
            onLoad={() => setLoaded(true)}
            onError={() => setLoaded(true)}
            className={`aspect-[4/3] w-full object-cover transition-opacity duration-500 ${
              loaded ? "opacity-100" : "absolute inset-0 opacity-0"
            }`}
          />

          {/* Humo aromático suave 100% GPU (transform + opacity) elevándose alrededor del frasco */}
          <div
            aria-hidden="true"
            className="hero-smoke-layer hero-smoke-layer--a pointer-events-none absolute -inset-x-10 -bottom-10 top-4 z-10"
          />
          <div
            aria-hidden="true"
            className="hero-smoke-layer hero-smoke-layer--b pointer-events-none absolute -inset-x-10 -bottom-6 top-0 z-10"
          />
        </div>

        {/* Plano intermedio 3D (+36px): Marco flotante y esquinas metálicas doradas */}
        <div
          aria-hidden="true"
          className="tilt-3d-depth-md pointer-events-none absolute inset-3 z-20 border border-[#F0C900]/35"
        >
          <span className="absolute -top-px -left-px h-5 w-5 border-t-2 border-l-2 border-[#FDF781]" />
          <span className="absolute -top-px -right-px h-5 w-5 border-t-2 border-r-2 border-[#FDF781]" />
          <span className="absolute -bottom-px -left-px h-5 w-5 border-b-2 border-l-2 border-[#FDF781]" />
          <span className="absolute -bottom-px -right-px h-5 w-5 border-b-2 border-r-2 border-[#FDF781]" />
        </div>

        {/* Plano frontal 3D (+56px): Etiqueta superior flotante */}
        <div
          aria-hidden="true"
          className="tilt-3d-depth-lg pointer-events-none absolute top-6 right-6 z-30 border border-[#F0C900]/55 bg-black/72 px-3 py-1.5 shadow-[0_12px_24px_rgba(0,0,0,0.6)] backdrop-blur-md"
        >
          <span className="font-display text-[0.62rem] font-semibold tracking-[0.28em] uppercase text-[#FDF781]">
            Atelier 3D · 100 ml
          </span>
        </div>

        {/* Plano frontal 3D (+56px): Placa editorial flotante con sombra proyectada */}
        <div className="tilt-3d-depth-lg pointer-events-none absolute right-5 bottom-5 left-5 z-30 flex items-end justify-between border border-[#F0C900]/35 bg-black/74 px-4 py-3.5 shadow-[0_18px_36px_rgba(0,0,0,0.72)] backdrop-blur-md">
          <div>
            <p className="text-[0.65rem] font-semibold tracking-[0.26em] uppercase text-[#FDF781]">
              Curaduría Dubái & Nicho
            </p>
            <p className="mt-0.5 font-display text-sm tracking-[0.06em] text-[#F6F3EC]">
              Extrait & Eau de Parfum · 100 ml
            </p>
          </div>
          <span
            aria-hidden="true"
            className="hidden h-[2px] w-14 bg-gold-foil sm:block"
          />
        </div>
      </div>
    </Tilt3D>
  );
}
