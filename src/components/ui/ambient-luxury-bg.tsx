import * as React from "react";
import { cn } from "@/lib/utils";

export interface AmbientLuxuryBgProps {
  /** Variación visual según el peso de la sección */
  variant?: "hero" | "header" | "closing" | "section";
  /** Imagen local .webp opcional que se mueve lentamente (Ken Burns) en el fondo */
  backdropImage?: string;
  className?: string;
}

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

interface SmokePuff3D {
  x: number;
  y: number;
  z: number;
  vy: number;
  drift: number;
  size: number;
  age: number;
  life: number;
  rotation: number;
  vRot: number;
  warm: boolean;
}

interface Mote3D {
  x: number;
  y: number;
  z: number;
  vy: number;
  phase: number;
  size: number;
}

/**
 * Geometría 3D de un frasco de alta perfumería (cuerpo facetado + cuello + tapón cuadrado).
 * Coordenadas normalizadas centradas en (0, 0, 0).
 */
const BOTTLE_BODY_VERTS: Vec3[] = [
  // Base (y = +1.15)
  { x: -0.72, y: 1.15, z: -0.42 },
  { x: 0.72, y: 1.15, z: -0.42 },
  { x: 0.72, y: 1.15, z: 0.42 },
  { x: -0.72, y: 1.15, z: 0.42 },
  // Hombros inferiores (y = -0.35)
  { x: -0.78, y: -0.35, z: -0.45 },
  { x: 0.78, y: -0.35, z: -0.45 },
  { x: 0.78, y: -0.35, z: 0.45 },
  { x: -0.78, y: -0.35, z: 0.45 },
  // Hombros superiores biselados (y = -0.62)
  { x: -0.52, y: -0.62, z: -0.3 },
  { x: 0.52, y: -0.62, z: -0.3 },
  { x: 0.52, y: -0.62, z: 0.3 },
  { x: -0.52, y: -0.62, z: 0.3 },
  // Cuello atomizador (y = -0.82)
  { x: -0.22, y: -0.82, z: -0.22 },
  { x: 0.22, y: -0.82, z: -0.22 },
  { x: 0.22, y: -0.82, z: 0.22 },
  { x: -0.22, y: -0.82, z: 0.22 },
  // Tapón cuadrado Pupilo base (y = -0.86)
  { x: -0.34, y: -0.86, z: -0.34 },
  { x: 0.34, y: -0.86, z: -0.34 },
  { x: 0.34, y: -0.86, z: 0.34 },
  { x: -0.34, y: -0.86, z: 0.34 },
  // Tapón cuadrado Pupilo cima (y = -1.36)
  { x: -0.34, y: -1.36, z: -0.34 },
  { x: 0.34, y: -1.36, z: -0.34 },
  { x: 0.34, y: -1.36, z: 0.34 },
  { x: -0.34, y: -1.36, z: 0.34 },
];

const BOTTLE_EDGES: [number, number][] = [
  // Base
  [0, 1], [1, 2], [2, 3], [3, 0],
  // Cuerpo vertical
  [0, 4], [1, 5], [2, 6], [3, 7],
  // Hombro inferior
  [4, 5], [5, 6], [6, 7], [7, 4],
  // Bisel hombro
  [4, 8], [5, 9], [6, 10], [7, 11],
  [8, 9], [9, 10], [10, 11], [11, 8],
  // Cuello
  [8, 12], [9, 13], [10, 14], [11, 15],
  [12, 13], [13, 14], [14, 15], [15, 12],
  // Tapón cuadrado
  [16, 17], [17, 18], [18, 19], [19, 16],
  [20, 21], [21, 22], [22, 23], [23, 20],
  [16, 20], [17, 21], [18, 22], [19, 23],
];

/** Caras frontales del frasco para sombreado traslúcido de cristal 3D */
const BOTTLE_GLASS_FACES: number[][] = [
  [0, 1, 5, 4],
  [1, 2, 6, 5],
  [2, 3, 7, 6],
  [3, 0, 4, 7],
  [16, 17, 21, 20],
  [17, 18, 22, 21],
  [18, 19, 23, 22],
  [19, 16, 20, 23],
];

function rotatePoint(p: Vec3, rx: number, ry: number, rz: number): Vec3 {
  const cosY = Math.cos(ry);
  const sinY = Math.sin(ry);
  const x1 = p.x * cosY - p.z * sinY;
  const z1 = p.x * sinY + p.z * cosY;

  const cosX = Math.cos(rx);
  const sinX = Math.sin(rx);
  const y2 = p.y * cosX - z1 * sinX;
  const z2 = p.y * sinX + z1 * cosX;

  const cosZ = Math.cos(rz);
  const sinZ = Math.sin(rz);
  return {
    x: x1 * cosZ - y2 * sinZ,
    y: x1 * sinZ + y2 * cosZ,
    z: z2,
  };
}

/**
 * Pre-genera sprites de humo volumétrico en canvas offscreen (se calcula UNA SOLA VEZ).
 * Evita crear gradientes por fotograma y reduce drásticamente el consumo de CPU/GC.
 */
function createSmokeSprite(
  innerColor: string,
  midColor: string,
  size = 128,
): HTMLCanvasElement {
  const off = document.createElement("canvas");
  off.width = size;
  off.height = size;
  const octx = off.getContext("2d");
  if (!octx) return off;

  const half = size * 0.5;
  // Tres lóbulos descentrados para una nube orgánica real (no círculo plano)
  const blobs = [
    { x: half, y: half, r: half * 0.92, a: 0.65 },
    { x: half * 0.78, y: half * 0.92, r: half * 0.64, a: 0.55 },
    { x: half * 1.24, y: half * 1.08, r: half * 0.58, a: 0.5 },
  ];

  for (const b of blobs) {
    const g = octx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r);
    g.addColorStop(0, innerColor);
    g.addColorStop(0.45, midColor);
    g.addColorStop(1, "rgba(0,0,0,0)");
    octx.globalAlpha = b.a;
    octx.fillStyle = g;
    octx.beginPath();
    octx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
    octx.fill();
  }
  return off;
}

function createMoteSprite(colorCore: string, colorEdge: string): HTMLCanvasElement {
  const off = document.createElement("canvas");
  off.width = 24;
  off.height = 24;
  const octx = off.getContext("2d");
  if (!octx) return off;
  const g = octx.createRadialGradient(12, 12, 0, 12, 12, 12);
  g.addColorStop(0, colorCore);
  g.addColorStop(0.45, colorEdge);
  g.addColorStop(1, "rgba(0,0,0,0)");
  octx.fillStyle = g;
  octx.fillRect(0, 0, 24, 24);
  return off;
}

/**
 * Fondo 3D de Frascos Escultóricos y Humo Aromático Volumétrico — Optimizado en Rendimiento.
 * - Frascos de perfume 3D rotatorios con cristal sombreado y aristas doradas.
 * - Humo volumétrico 3D pre-cacheados en sprites offscreen (blitting GPU veloz).
 * - Suspensión total del bucle rAF cuando la sección sale de pantalla o la pestaña está oculta.
 * - DPR limitado a 1.5x, cadencia suave (~38 fps) y reducción automática en dispositivos modestos.
 */
export function AmbientLuxuryBg({
  variant = "hero",
  backdropImage,
  className,
}: AmbientLuxuryBgProps) {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const containerRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isNarrow = window.innerWidth < 768;
    const lowPower = (navigator.hardwareConcurrency || 8) <= 4;
    const isHero = variant === "hero";

    const puffCount = isNarrow || lowPower
      ? isHero ? 11 : 7
      : isHero ? 20 : variant === "closing" ? 14 : 11;

    const moteCount = isNarrow || lowPower ? 14 : isHero ? 28 : 16;

    // Sprites offscreen cacheados para dark y light mode (0 allocations en el loop)
    const darkGoldSmoke = createSmokeSprite("rgba(253, 247, 129, 0.24)", "rgba(240, 201, 0, 0.08)");
    const darkMistSmoke = createSmokeSprite("rgba(242, 236, 222, 0.16)", "rgba(212, 185, 118, 0.05)");
    const lightGoldSmoke = createSmokeSprite("rgba(224, 176, 0, 0.20)", "rgba(133, 94, 0, 0.06)");
    const lightMistSmoke = createSmokeSprite("rgba(165, 130, 52, 0.15)", "rgba(133, 94, 0, 0.04)");
    const darkMote = createMoteSprite("rgba(253, 247, 129, 0.92)", "rgba(240, 201, 0, 0.42)");
    const lightMote = createMoteSprite("rgba(204, 152, 0, 0.85)", "rgba(133, 94, 0, 0.34)");

    let width = 0;
    let height = 0;
    // Limitar DPR a 1.5x reduce el fill-rate hasta un 45% en pantallas 4K/Retina sin pérdida visual en humo
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const resize = () => {
      const rect = container.getBoundingClientRect();
      width = Math.max(rect.width, 320);
      height = Math.max(rect.height, 240);
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);

    const spawnPuff = (index: number, initial: boolean): SmokePuff3D => {
      const lane = index % 3;
      const baseX =
        lane === 0
          ? 0.15 + (index % 5) * 0.05
          : lane === 1
            ? 0.48 + (index % 4) * 0.06
            : 0.72 + (index % 4) * 0.05;
      const life = 7 + (index % 5) * 1.8;
      return {
        x: baseX,
        y: initial ? 0.15 + (index / puffCount) * 0.95 : 1.08 + (index % 3) * 0.08,
        z: 0.35 + ((index * 0.37) % 1.4),
        vy: -(0.045 + (index % 4) * 0.014),
        drift: (index % 2 === 0 ? 1 : -1) * (0.012 + (index % 3) * 0.007),
        size: (isHero ? 150 : 120) + (index % 4) * 42,
        age: initial ? (index / puffCount) * life : 0,
        life,
        rotation: (index * 1.1) % (Math.PI * 2),
        vRot: (index % 2 === 0 ? 1 : -1) * 0.12,
        warm: index % 2 === 0,
      };
    };

    const puffs: SmokePuff3D[] = Array.from({ length: puffCount }, (_, i) => spawnPuff(i, true));

    const motes: Mote3D[] = Array.from({ length: moteCount }, (_, i) => {
      const seed = (i + 1) * 1.6180339;
      return {
        x: ((Math.sin(seed * 12.9898) * 43758.5453) % 1 + 1) % 1,
        y: ((Math.sin(seed * 78.233) * 43758.5453) % 1 + 1) % 1,
        z: 0.3 + (i / moteCount) * 1.6,
        vy: -(0.025 + (i % 4) * 0.01),
        phase: i * 0.85,
        size: 5 + (i % 4) * 2.8,
      };
    });

    let targetCamX = 0;
    let targetCamY = 0;
    let camX = 0;
    let camY = 0;
    let scrollFactor = 0;

    const handlePointerMove = (event: PointerEvent) => {
      targetCamX = (event.clientX / window.innerWidth - 0.5) * 0.5;
      targetCamY = (event.clientY / window.innerHeight - 0.5) * 0.36;
    };

    const handleScroll = () => {
      scrollFactor = Math.min(window.scrollY / 900, 1.4);
    };

    if (!reducedMotion && !isNarrow) {
      window.addEventListener("pointermove", handlePointerMove, { passive: true });
      window.addEventListener("scroll", handleScroll, { passive: true });
    }

    const isDarkMode = () => {
      const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
      if (meta?.content === "light") return false;
      if (meta?.content === "dark") return true;
      return window.matchMedia("(prefers-color-scheme: dark)").matches;
    };

    /** Renderiza un frasco de perfume 3D escultórico con caras traslúcidas y aristas oro */
    const draw3DPerfumeFlacon = (
      cx: number,
      cy: number,
      scale: number,
      rx: number,
      ry: number,
      rz: number,
      fov: number,
      alpha: number,
      dark: boolean,
    ) => {
      const projected = BOTTLE_BODY_VERTS.map((v) => {
        const r = rotatePoint(
          { x: v.x * scale, y: v.y * scale, z: v.z * scale },
          rx,
          ry,
          rz,
        );
        const persp = fov / (fov + r.z + 360);
        return {
          x: cx + r.x * persp,
          y: cy + r.y * persp,
          z: r.z,
        };
      });

      // Caras de cristal oscuras/doradas ordenadas por profundidad (painter's algo)
      const sortedFaces = BOTTLE_GLASS_FACES.map((face) => {
        const avgZ = face.reduce((sum, idx) => sum + projected[idx].z, 0) / face.length;
        return { face, avgZ };
      }).sort((a, b) => b.avgZ - a.avgZ);

      for (const { face, avgZ } of sortedFaces) {
        const frontness = Math.max(0.15, Math.min(1, 0.72 - avgZ / (scale * 2.4)));
        ctx.beginPath();
        face.forEach((idx, i) => {
          const p = projected[idx];
          if (i === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        });
        ctx.closePath();
        ctx.fillStyle = dark
          ? `rgba(240, 201, 0, ${(alpha * 0.11 * frontness).toFixed(3)})`
          : `rgba(180, 130, 0, ${(alpha * 0.1 * frontness).toFixed(3)})`;
        ctx.fill();
      }

      // Aristas del frasco 3D con brillo metálico según profundidad Z
      for (const [aIdx, bIdx] of BOTTLE_EDGES) {
        const a = projected[aIdx];
        const b = projected[bIdx];
        const avgZ = (a.z + b.z) * 0.5;
        const depthFactor = Math.max(0.24, Math.min(1, 0.78 - avgZ / (scale * 2.2)));
        const isCapEdge = aIdx >= 16 && bIdx >= 16;

        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.strokeStyle = dark
          ? isCapEdge
            ? `rgba(253, 247, 129, ${(alpha * depthFactor * 1.15).toFixed(3)})`
            : `rgba(240, 201, 0, ${(alpha * depthFactor * 0.92).toFixed(3)})`
          : `rgba(133, 94, 0, ${(alpha * depthFactor * 0.85).toFixed(3)})`;
        ctx.lineWidth = isCapEdge ? 1.55 : depthFactor > 0.62 ? 1.3 : 0.8;
        ctx.stroke();
      }
    };

    let rafId = 0;
    let isRunning = false;
    let isInViewport = true;
    let isTabVisible = !document.hidden;
    let lastFrameTime = performance.now();
    const startTime = lastFrameTime;
    // Cadencia óptima (~38fps) para humo ambiental: visualmente sedoso y mínimo uso de CPU
    const MIN_FRAME_MS = 26;

    const renderFrame = (now: number) => {
      if (!isRunning) return;

      const deltaMs = now - lastFrameTime;
      if (!reducedMotion && deltaMs < MIN_FRAME_MS) {
        rafId = requestAnimationFrame(renderFrame);
        return;
      }

      const dt = Math.min(deltaMs / 1000, 0.06);
      lastFrameTime = now;

      const t = reducedMotion ? 2.4 : (now - startTime) * 0.001;
      camX += (targetCamX - camX) * 0.08;
      camY += (targetCamY - camY) * 0.08;

      ctx.clearRect(0, 0, width, height);
      const dark = isDarkMode();
      const fov = 560;

      // 1. Capa de Humo Volumétrico 3D (trasera + frontal con profundidad Z)
      const spriteWarm = dark ? darkGoldSmoke : lightGoldSmoke;
      const spriteMist = dark ? darkMistSmoke : lightMistSmoke;

      for (let i = 0; i < puffs.length; i++) {
        const p = puffs[i];
        if (!reducedMotion) {
          p.age += dt;
          p.y += p.vy * dt;
          p.x += (p.drift + Math.sin(t * 0.65 + i) * 0.012) * dt;
          p.rotation += p.vRot * dt;
          if (p.age >= p.life || p.y < -0.25) {
            puffs[i] = spawnPuff(i, false);
            continue;
          }
        }

        const progress = p.age / p.life;
        // Entrada y salida suave del humo (fade in 22% -> fade out 78%)
        const envelope =
          progress < 0.22
            ? progress / 0.22
            : Math.max(0, 1 - (progress - 0.22) / 0.78);

        const depthScale = 1.05 / (p.z + 0.35);
        const drawSize = p.size * (0.72 + progress * 0.85) * depthScale;
        const sx = p.x * width - camX * 140 * depthScale;
        const sy = p.y * height - camY * 100 * depthScale;

        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(p.rotation);
        ctx.globalAlpha = Math.min(0.88, envelope * (dark ? 0.78 : 0.62));
        ctx.drawImage(
          p.warm ? spriteWarm : spriteMist,
          -drawSize * 0.5,
          -drawSize * 0.5,
          drawSize,
          drawSize,
        );
        ctx.restore();
      }

      // 2. Frascos de Perfume 3D Escultóricos rotando lentamente en espacios limpios (sin tapar titulares)
      draw3DPerfumeFlacon(
        width * (isHero ? 0.46 : 0.88) - camX * 95,
        height * (isHero ? 0.22 : 0.5) + Math.sin(t * 0.8) * 12 - camY * 65,
        isHero ? 60 : 50,
        0.22 + Math.sin(t * 0.45) * 0.12 + camY * 0.55 + scrollFactor * 0.15,
        t * 0.42 + camX * 0.85,
        -0.08 + Math.sin(t * 0.3) * 0.06,
        fov,
        dark ? 0.72 : 0.56,
        dark,
      );

      if (isHero || variant === "closing" || variant === "section") {
        draw3DPerfumeFlacon(
          width * (isHero ? 0.48 : 0.1) + camX * 70,
          height * (isHero ? 0.78 : 0.56) + Math.cos(t * 0.7) * 10 + camY * 45,
          isHero ? 46 : 40,
          -0.18 + Math.cos(t * 0.4) * 0.1,
          -t * 0.36 + 1.1 + camX * 0.6,
          0.1,
          fov,
          dark ? 0.58 : 0.44,
          dark,
        );
      }

      // 3. Partículas doradas ascendentes dentro del humo (sprite pre-cacheado)
      const moteImg = dark ? darkMote : lightMote;
      for (const m of motes) {
        if (!reducedMotion) {
          m.y += m.vy * dt;
          if (m.y < -0.05) {
            m.y = 1.05;
          }
        }
        const scale = 1.0 / (m.z + 0.35);
        const sx = m.x * width - camX * 150 * scale + Math.sin(t * 0.9 + m.phase) * 10;
        const sy = m.y * height - camY * 110 * scale;
        const drawR = m.size * scale;
        const twinkle = 0.45 + 0.55 * Math.sin(t * 2 + m.phase);
        ctx.globalAlpha = Math.min(0.9, twinkle * 0.8);
        ctx.drawImage(moteImg, sx - drawR, sy - drawR, drawR * 2, drawR * 2);
      }
      ctx.globalAlpha = 1;

      if (!reducedMotion && isRunning) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    const syncLoop = () => {
      const shouldRun = isInViewport && isTabVisible;
      if (reducedMotion) {
        isRunning = true;
        renderFrame(performance.now());
        isRunning = false;
        return;
      }
      if (shouldRun && !isRunning) {
        isRunning = true;
        lastFrameTime = performance.now();
        rafId = requestAnimationFrame(renderFrame);
      } else if (!shouldRun && isRunning) {
        isRunning = false;
        cancelAnimationFrame(rafId);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        isInViewport = entries[0]?.isIntersecting ?? true;
        syncLoop();
      },
      { threshold: 0.01 },
    );
    observer.observe(container);

    const handleVisibility = () => {
      isTabVisible = !document.hidden;
      syncLoop();
    };
    document.addEventListener("visibilitychange", handleVisibility);

    syncLoop();

    return () => {
      isRunning = false;
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      observer.disconnect();
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("scroll", handleScroll);
    };
  }, [variant]);

  const isHero = variant === "hero";
  const isClosing = variant === "closing";

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 overflow-hidden select-none",
        className,
      )}
    >
      {/* Capa 1: Imagen .webp en movimiento lento (Ken Burns) */}
      {backdropImage ? (
        <div className="absolute inset-0 overflow-hidden">
          <img
            src={backdropImage}
            alt=""
            loading={isHero ? "eager" : "lazy"}
            decoding="async"
            className={cn(
              "ambient-ken-burns h-full w-full object-cover",
              isHero
                ? "opacity-[0.17] dark:opacity-[0.25]"
                : isClosing
                  ? "opacity-[0.15] dark:opacity-[0.22]"
                  : "opacity-[0.12] dark:opacity-[0.18]",
            )}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse 85% 75% at 68% 45%, transparent 0%, var(--bg-canvas) 82%)",
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, var(--bg-canvas) 0%, transparent 18%, transparent 78%, var(--bg-canvas) 100%)",
            }}
          />
        </div>
      ) : null}

      {/* Capa 2: Escena Canvas 3D optimizada (Frascos 3D rotatorios + Humo Volumétrico 3D) */}
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
