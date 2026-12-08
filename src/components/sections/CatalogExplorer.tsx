import * as React from "react";
import {
  ArrowRight,
  Clock,
  Droplets,
  Eye,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Wind,
  X,
} from "lucide-react";
import {
  PERFUMES,
  VIBE_FILTERS,
  type GenderCategory,
  type Perfume,
  type VibeId,
} from "@/data/perfumes";
import { OLFACTORY_FAMILIES, type OlfactoryFamily } from "@/data/families";
import { SITE_CONFIG } from "@/data/site";
import { Button } from "@/components/ui/button";
import { NativeDialog } from "@/components/ui/dialog";
import { GoldFoilIcon, WhatsAppIcon } from "@/components/ui/icons";
import { Input } from "@/components/ui/input";
import { PerfumeCardSkeleton, Skeleton } from "@/components/ui/skeleton";
import { Tilt3D } from "@/components/ui/tilt-3d";
import { InView } from "@/components/motion-primitives/in-view";
import { buildWhatsAppUrl, cn } from "@/lib/utils";

export interface CatalogExplorerProps {
  featuredOnly?: boolean;
  className?: string;
}

type VibeFilterValue = VibeId | "todos";
type GenderFilterValue = "Todos" | GenderCategory;
type FamilyFilterValue = OlfactoryFamily["id"] | null;

const GENDER_OPTIONS: GenderFilterValue[] = [
  "Todos",
  "Unisex",
  "Masculino",
  "Femenino",
];

const VALID_VIBES: ReadonlySet<VibeId> = new Set([
  "dulce",
  "fresco",
  "amaderado",
  "oriental",
]);

const VALID_FAMILIES: ReadonlySet<OlfactoryFamily["id"]> = new Set(
  OLFACTORY_FAMILIES.map((family) => family.id),
);

function buildPerfumeWhatsAppMessage(perfume: Perfume): string {
  return `Hola Pupilo Parfums, me interesa ${perfume.name} (${perfume.concentration} ${perfume.volumeMl} ml). ¿Tienen disponibilidad y precio?`;
}

function normalizeText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

interface PerfumeImageProps {
  src: string;
  alt: string;
  className?: string;
  imageClassName?: string;
  fetchPriority?: "high" | "low";
  lazy?: boolean;
}

function PerfumeImage({
  src,
  alt,
  className,
  imageClassName,
  fetchPriority,
  lazy = true,
}: PerfumeImageProps) {
  const imgRef = React.useRef<HTMLImageElement>(null);
  const [loaded, setLoaded] = React.useState(false);
  const [hasError, setHasError] = React.useState(false);

  React.useEffect(() => {
    setHasError(false);
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth > 0) {
      setLoaded(true);
    } else {
      setLoaded(false);
    }
  }, [src]);

  return (
    <div
      className={cn(
        "relative aspect-square w-full overflow-hidden bg-elevated",
        className,
      )}
    >
      {!loaded && !hasError ? (
        <Skeleton className="absolute inset-0 h-full w-full rounded-none" />
      ) : null}

      {hasError ? (
        <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-elevated px-4 text-center text-ink-muted">
          <Droplets aria-hidden="true" className="size-7 text-gold/70" />
          <span className="text-xs tracking-[0.08em] uppercase">
            Imagen no disponible
          </span>
        </div>
      ) : (
        <img
          ref={imgRef}
          src={src}
          alt={alt}
          width={800}
          height={800}
          loading={lazy ? "lazy" : undefined}
          decoding="async"
          fetchPriority={fetchPriority}
          onLoad={() => setLoaded(true)}
          onError={() => {
            setHasError(true);
            setLoaded(true);
          }}
          className={cn(
            "h-full w-full object-cover transition-[opacity,transform] duration-[var(--duration-base)] ease-[var(--ease-luxury)]",
            loaded ? "opacity-100" : "opacity-0",
            imageClassName,
          )}
        />
      )}
    </div>
  );
}

interface ScoreMeterProps {
  label: string;
  score: 1 | 2 | 3 | 4 | 5;
  detail: string;
  icon: React.ReactNode;
}

function ScoreMeter({ label, score, detail, icon }: ScoreMeterProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between gap-2 text-[0.72rem]">
        <span className="inline-flex items-center gap-1.5 font-medium tracking-[0.04em] text-ink-secondary">
          {icon}
          <span>{label}</span>
        </span>
        <span className="font-semibold tabular-nums text-ink-primary">
          {score}/5
        </span>
      </div>
      <div
        role="img"
        aria-label={`${label}: ${score} de 5 — ${detail}`}
        className="grid grid-cols-5 gap-1"
      >
        {[1, 2, 3, 4, 5].map((segment) => (
          <span
            key={segment}
            aria-hidden="true"
            className={cn(
              "h-1 rounded-[1px] transition-colors",
              segment <= score ? "bg-gold-foil" : "bg-border-subtle",
            )}
          />
        ))}
      </div>
    </div>
  );
}

interface PerfumeCardProps {
  perfume: Perfume;
  onInspect: (perfume: Perfume) => void;
}

function PerfumeCard({ perfume, onInspect }: PerfumeCardProps) {
  const whatsappHref = buildWhatsAppUrl(
    SITE_CONFIG.whatsappPhone,
    buildPerfumeWhatsAppMessage(perfume),
  );
  const shortConcentration =
    perfume.concentration === "Extrait de Parfum" ? "Extrait" : "EDP";
  const editorialTag = perfume.badge ?? perfume.concentration;

  return (
    <article className="group flex h-full flex-col border-t border-border-subtle pt-5 transition-colors duration-[var(--duration-base)] ease-[var(--ease-luxury)] hover:border-gold-border">
      {/* Contenedor visual 3D multicapa con marco hairline y elevación translateZ */}
      <Tilt3D maxTilt={12} glare className="w-full">
        <div className="relative border border-border-subtle bg-elevated transition-colors duration-[var(--duration-base)] group-hover:border-gold-border/80 [transform-style:preserve-3d]">
          <div className="overflow-hidden">
            <PerfumeImage
              src={perfume.image}
              alt={perfume.imageAlt}
              imageClassName="motion-safe:group-hover:scale-[1.05]"
            />
          </div>

          {/* Esquinas doradas flotantes en plano 3D */}
          <div
            aria-hidden="true"
            className="tilt-3d-depth-sm pointer-events-none absolute inset-2.5 z-10 border border-[#F0C900]/0 transition-colors duration-300 group-hover:border-[#F0C900]/35"
          />

          {/* Única micro-etiqueta discreta flotando en plano frontal 3D (+36px) */}
          <div className="tilt-3d-depth-md pointer-events-none absolute top-3.5 left-3.5 z-20">
            <span className="inline-flex items-center border border-gold-border/70 bg-black/75 px-2.5 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-[#FDF781] shadow-[0_10px_22px_rgba(0,0,0,0.55)] backdrop-blur-md">
              {editorialTag}
            </span>
          </div>
        </div>
      </Tilt3D>

      {/* Cuerpo editorial sin cajas anidadas ni sopa de chips */}
      <div className="mt-5 flex flex-1 flex-col gap-3.5">
        <div className="flex flex-col gap-1">
          <div className="flex items-center justify-between gap-2 text-[0.7rem] uppercase tracking-[0.15em]">
            <span className="truncate font-semibold text-gold">
              {perfume.house}
            </span>
            <span className="shrink-0 text-ink-muted">
              {shortConcentration} · {perfume.volumeMl} ml · {perfume.gender}
            </span>
          </div>

          <div className="flex items-baseline justify-between gap-3">
            <h3 className="font-display text-lg font-semibold leading-snug tracking-[0.03em] text-ink-primary">
              {perfume.name}
            </h3>
            <span className="shrink-0 font-display text-base font-semibold text-gold">
              {perfume.referencePrice}
            </span>
          </div>
        </div>

        <p className="text-sm leading-relaxed text-ink-secondary">
          {perfume.scentSummary}
        </p>

        {/* Ocasiones como línea tipográfica limpia separada por puntos */}
        <p className="text-[0.72rem] font-medium tracking-[0.04em] text-ink-muted">
          <span className="visually-hidden">
            Ocasiones recomendadas para {perfume.name}:{" "}
          </span>
          {perfume.occasions.join(" · ")}
        </p>

        {/* Medidores sobrios de Duración y Estela con relleno oro metálico */}
        <div className="mt-auto grid grid-cols-2 gap-4 border-t border-border-subtle pt-3.5">
          <ScoreMeter
            label="Duración"
            score={perfume.longevityScore}
            detail={perfume.longevityLabel}
            icon={<Clock aria-hidden="true" className="size-3.5 text-gold" />}
          />
          <ScoreMeter
            label="Estela"
            score={perfume.sillageScore}
            detail={perfume.sillageLabel}
            icon={<Wind aria-hidden="true" className="size-3.5 text-gold" />}
          />
        </div>
      </div>

      {/* CTA dominante dorado de WhatsApp + acción secundaria hairline */}
      <div className="mt-5 flex flex-col gap-2.5 border-t border-border-subtle pt-4">
        <Button
          variant="whatsapp"
          size="md"
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full"
        >
          <WhatsAppIcon />
          <span>
            Pedir por WhatsApp
            <span className="visually-hidden"> — {perfume.name}</span>
          </span>
        </Button>

        <Button
          variant="outline"
          size="sm"
          onClick={() => onInspect(perfume)}
          className="w-full"
        >
          <Eye aria-hidden="true" className="size-3.5 text-gold" />
          <span>
            Ver pirámide
            <span className="visually-hidden"> y notas de {perfume.name}</span>
          </span>
        </Button>
      </div>
    </article>
  );
}

export function CatalogExplorer({
  featuredOnly = false,
  className,
}: CatalogExplorerProps) {
  const [selectedVibe, setSelectedVibe] =
    React.useState<VibeFilterValue>("todos");
  const [selectedGender, setSelectedGender] =
    React.useState<GenderFilterValue>("Todos");
  const [selectedFamilyId, setSelectedFamilyId] =
    React.useState<FamilyFilterValue>(null);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [isFiltering, setIsFiltering] = React.useState(false);
  const [activePerfume, setActivePerfume] = React.useState<Perfume | null>(
    null,
  );

  const searchInputId = React.useId();
  const hasInteractedRef = React.useRef(false);

  // Lectura de parámetros iniciales de URL (?vibe=... o ?familia=...)
  React.useEffect(() => {
    if (featuredOnly || typeof window === "undefined") return;

    const params = new URLSearchParams(window.location.search);
    const vibeParam = params.get("vibe")?.toLowerCase() ?? "";
    const familyParam = params.get("familia")?.toLowerCase() ?? "";

    if (VALID_VIBES.has(vibeParam as VibeId)) {
      setSelectedVibe(vibeParam as VibeId);
    }

    if (VALID_FAMILIES.has(familyParam as OlfactoryFamily["id"])) {
      setSelectedFamilyId(familyParam as OlfactoryFamily["id"]);
    }
  }, [featuredOnly]);

  // Breve estado esqueleto (180ms) al cambiar filtros o búsqueda
  React.useEffect(() => {
    if (featuredOnly) return;

    if (!hasInteractedRef.current) {
      hasInteractedRef.current = true;
      return;
    }

    setIsFiltering(true);
    const timer = window.setTimeout(() => {
      setIsFiltering(false);
    }, 180);

    return () => window.clearTimeout(timer);
  }, [featuredOnly, selectedVibe, selectedGender, selectedFamilyId, searchQuery]);

  const activeFamily = React.useMemo(
    () =>
      selectedFamilyId
        ? OLFACTORY_FAMILIES.find((f) => f.id === selectedFamilyId) ?? null
        : null,
    [selectedFamilyId],
  );

  const activeVibeInfo = React.useMemo(
    () => VIBE_FILTERS.find((v) => v.id === selectedVibe) ?? VIBE_FILTERS[0],
    [selectedVibe],
  );

  const filteredPerfumes = React.useMemo(() => {
    if (featuredOnly) {
      return PERFUMES.filter((perfume) => perfume.featured).slice(0, 4);
    }

    const normalizedQuery = normalizeText(searchQuery);

    return PERFUMES.filter((perfume) => {
      if (selectedVibe !== "todos" && perfume.vibe !== selectedVibe) {
        return false;
      }

      if (selectedFamilyId && perfume.familyId !== selectedFamilyId) {
        return false;
      }

      if (selectedGender !== "Todos" && perfume.gender !== selectedGender) {
        return false;
      }

      if (normalizedQuery.length > 0) {
        const searchableCorpus = normalizeText(
          [
            perfume.name,
            perfume.house,
            perfume.tagline,
            perfume.scentSummary,
            perfume.family,
            perfume.vibeLabel,
            perfume.concentration,
            ...perfume.occasions,
            ...perfume.seasons,
            ...perfume.pyramid.top,
            ...perfume.pyramid.heart,
            ...perfume.pyramid.base,
            ...perfume.accords.map((a) => a.name),
          ].join(" "),
        );

        return searchableCorpus.includes(normalizedQuery);
      }

      return true;
    });
  }, [
    featuredOnly,
    selectedVibe,
    selectedFamilyId,
    selectedGender,
    searchQuery,
  ]);

  const hasActiveFilters =
    selectedVibe !== "todos" ||
    selectedGender !== "Todos" ||
    selectedFamilyId !== null ||
    searchQuery.trim().length > 0;

  const handleResetFilters = () => {
    setSelectedVibe("todos");
    setSelectedGender("Todos");
    setSelectedFamilyId(null);
    setSearchQuery("");
  };

  const handleSelectVibe = (vibe: VibeFilterValue) => {
    setSelectedVibe(vibe);
    if (selectedFamilyId !== null) {
      setSelectedFamilyId(null);
    }
  };

  const resultsAnnouncement = React.useMemo(() => {
    if (isFiltering) return "";
    const count = filteredPerfumes.length;
    if (count === 0) {
      return "Mostrando 0 fragancias. Puedes restablecer los filtros o consultarnos por WhatsApp.";
    }
    return count === 1
      ? "Mostrando 1 fragancia"
      : `Mostrando ${count} fragancias`;
  }, [filteredPerfumes.length, isFiltering]);

  const emptyWhatsAppHref = buildWhatsAppUrl(
    SITE_CONFIG.whatsappPhone,
    searchQuery.trim().length > 0
      ? `Hola Pupilo Parfums, estoy buscando un perfume relacionado con "${searchQuery.trim()}" y no lo encontré en el catálogo. ¿Me pueden asesorar?`
      : "Hola Pupilo Parfums, estoy buscando un perfume específico fuera de los filtros del catálogo. ¿Me pueden asesorar?",
  );

  return (
    <div className={cn("w-full", className)}>
      {!featuredOnly ? (
        <div className="mb-10 border-y border-border-subtle py-6">
          <div className="flex flex-col gap-6">
            {/* Fila 1: Selección de Sensación / Vibe */}
            <div className="flex flex-col gap-3">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-gold">
                  <SlidersHorizontal aria-hidden="true" className="size-3.5" />
                  <span>Sensación / Vibe</span>
                </span>
                <span className="text-xs text-ink-muted">
                  {activeVibeInfo.hint}
                </span>
              </div>

              <div
                role="group"
                aria-label="Filtrar por sensación olfativa"
                className="flex flex-wrap gap-2"
              >
                {VIBE_FILTERS.map((vibe) => {
                  const isActive = selectedVibe === vibe.id;
                  return (
                    <button
                      key={vibe.id}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => handleSelectVibe(vibe.id)}
                      className={cn(
                        "inline-flex min-h-10 items-center gap-2 rounded-[var(--radius-sm)] border px-4 py-2 text-xs sm:text-sm font-medium cursor-pointer",
                        "transition-[background-color,border-color,color,box-shadow] duration-[var(--duration-fast)] ease-[var(--ease-luxury)]",
                        isActive
                          ? "bg-gold-foil border-gold-border font-semibold shadow-[var(--shadow-sm)]"
                          : "border-border-subtle bg-transparent text-ink-primary hover:border-gold-border hover:bg-gold-soft hover:text-gold",
                      )}
                    >
                      <span>{vibe.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Fila 2: Buscador + Filtro de Género */}
            <div className="grid grid-cols-1 gap-4 border-t border-border-subtle pt-5 lg:grid-cols-12 lg:items-end">
              <div className="flex flex-col gap-1.5 lg:col-span-6">
                <label
                  htmlFor={searchInputId}
                  className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-secondary"
                >
                  Buscar por nombre, nota o sensación
                </label>
                <div className="relative">
                  <Search
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-muted"
                  />
                  <Input
                    id={searchInputId}
                    type="search"
                    value={searchQuery}
                    onChange={(event) => setSearchQuery(event.target.value)}
                    placeholder="Ej. vainilla, oud, fresco, citas, oficina…"
                    className="pl-10 pr-11"
                  />
                  {searchQuery.length > 0 ? (
                    <button
                      type="button"
                      onClick={() => setSearchQuery("")}
                      aria-label="Limpiar búsqueda"
                      className="absolute right-1.5 top-1/2 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-[var(--radius-sm)] text-ink-muted transition-colors hover:bg-gold-soft hover:text-gold cursor-pointer"
                    >
                      <X aria-hidden="true" className="size-4" />
                    </button>
                  ) : null}
                </div>
              </div>

              <div className="flex flex-col gap-1.5 lg:col-span-6">
                <span className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-secondary">
                  Género
                </span>
                <div
                  role="group"
                  aria-label="Filtrar por género"
                  className="grid grid-cols-2 gap-2 sm:grid-cols-4"
                >
                  {GENDER_OPTIONS.map((gender) => {
                    const isActive = selectedGender === gender;
                    return (
                      <button
                        key={gender}
                        type="button"
                        aria-pressed={isActive}
                        onClick={() => setSelectedGender(gender)}
                        className={cn(
                          "inline-flex min-h-11 items-center justify-center gap-1.5 rounded-[var(--radius-sm)] border px-3 py-2 text-xs sm:text-sm font-medium cursor-pointer",
                          "transition-[background-color,border-color,color] duration-[var(--duration-fast)] ease-[var(--ease-luxury)]",
                          isActive
                            ? "border-gold bg-gold-soft text-gold font-semibold"
                            : "border-border-subtle bg-transparent text-ink-secondary hover:border-gold-border hover:text-ink-primary",
                        )}
                      >
                        <span>{gender}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Barra de estado: conteo accesible + filtro de familia activo + reset */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle pt-4">
              <div className="flex flex-wrap items-center gap-3">
                <p className="text-sm font-medium text-ink-secondary">
                  {isFiltering ? (
                    <span aria-hidden="true">Actualizando selección…</span>
                  ) : null}
                  <span aria-live="polite" aria-atomic="true">
                    {resultsAnnouncement}
                  </span>
                </p>

                {activeFamily ? (
                  <span className="inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-gold-border bg-gold-soft px-2.5 py-1 text-xs font-medium text-gold">
                    <span>Familia: {activeFamily.name}</span>
                    <button
                      type="button"
                      onClick={() => setSelectedFamilyId(null)}
                      aria-label={`Quitar filtro de familia ${activeFamily.name}`}
                      className="inline-flex size-5 items-center justify-center rounded-[var(--radius-sm)] hover:bg-gold/20 cursor-pointer"
                    >
                      <X aria-hidden="true" className="size-3" />
                    </button>
                  </span>
                ) : null}
              </div>

              {hasActiveFilters ? (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleResetFilters}
                  className="text-gold"
                >
                  <RotateCcw aria-hidden="true" className="size-3.5" />
                  <span>Restablecer filtros</span>
                </Button>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}

      {/* Grid de resultados / Skeletons / Estado vacío */}
      {isFiltering ? (
        <div
          aria-busy="true"
          className="grid grid-cols-1 gap-x-8 gap-y-10 md:grid-cols-2 lg:grid-cols-3"
        >
          {Array.from({ length: 3 }).map((_, index) => (
            <PerfumeCardSkeleton key={index} />
          ))}
        </div>
      ) : filteredPerfumes.length === 0 ? (
        <div className="mx-auto max-w-2xl border-y border-gold-border/50 py-12 text-center">
          <div className="mx-auto inline-flex items-center justify-center">
            <GoldFoilIcon name="sparkles" className="size-8" />
          </div>
          <h3 className="mt-4 font-display text-xl sm:text-2xl font-semibold text-ink-primary">
            No encontramos coincidencias exactas
          </h3>
          <p className="mx-auto mt-2.5 max-w-md text-sm sm:text-base leading-relaxed text-ink-secondary">
            Prueba quitando algún filtro o escríbenos directamente: también
            conseguimos referencias exclusivas bajo pedido y te asesoramos sin
            compromiso.
          </p>
          <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button
              variant="outline"
              size="md"
              onClick={handleResetFilters}
              className="w-full sm:w-auto"
            >
              <RotateCcw aria-hidden="true" className="size-4" />
              <span>Restablecer filtros</span>
            </Button>
            <Button
              variant="whatsapp"
              size="md"
              href={emptyWhatsAppHref}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto"
            >
              <WhatsAppIcon />
              <span>¿Buscas un perfume específico? Consúltanos por WhatsApp</span>
            </Button>
          </div>
        </div>
      ) : (
        <ul
          role="list"
          className={cn(
            "grid grid-cols-1 gap-x-7 gap-y-10 md:grid-cols-2",
            featuredOnly ? "xl:grid-cols-4" : "lg:grid-cols-3",
          )}
        >
          {filteredPerfumes.map((perfume, index) => (
            <InView
              key={perfume.id}
              as="li"
              transition={{
                duration: 0.45,
                delay: Math.min(index * 0.06, 0.24),
                ease: [0.16, 1, 0.3, 1],
              }}
              className="h-full"
            >
              <PerfumeCard perfume={perfume} onInspect={setActivePerfume} />
            </InView>
          ))}
        </ul>
      )}

      {/* CTA al catálogo completo cuando featuredOnly=true */}
      {featuredOnly ? (
        <div className="mt-12 flex flex-col items-center justify-center gap-3 text-center">
          <Button variant="outline" size="lg" href="/catalogo">
            <span>Explorar catálogo completo</span>
            <ArrowRight aria-hidden="true" className="size-4" />
          </Button>
          <p className="text-xs text-ink-muted">
            Filtra por sensación, género o notas olfativas y consulta stock al
            instante.
          </p>
        </div>
      ) : null}

      {/* Ficha detallada en NativeDialog */}
      <NativeDialog
        open={activePerfume !== null}
        onClose={() => setActivePerfume(null)}
        title={activePerfume?.name ?? "Ficha olfativa"}
        description={
          activePerfume
            ? `${activePerfume.house} · ${activePerfume.tagline}`
            : undefined
        }
        size="xl"
        closeLabel="Cerrar ficha olfativa"
      >
        {activePerfume ? (
          <div className="flex flex-col gap-7">
            {/* Bloque superior: Imagen 3D + Resumen técnico + Guía rápida */}
            <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
              <div className="md:col-span-5">
                <Tilt3D maxTilt={11} glare idleFloat className="w-full">
                  <div className="overflow-hidden border border-gold-border/60 bg-elevated">
                    <PerfumeImage
                      src={activePerfume.image}
                      alt={activePerfume.imageAlt}
                      lazy={false}
                      fetchPriority="low"
                    />
                  </div>
                </Tilt3D>
              </div>

              <div className="flex flex-col gap-5 md:col-span-7">
                {/* Única micro-etiqueta + línea tipográfica de ficha técnica */}
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                  <span className="inline-flex items-center border border-gold-border/60 bg-gold-soft px-2.5 py-1 text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-gold">
                    {activePerfume.concentration}
                  </span>
                  <span className="text-xs font-medium tracking-[0.06em] text-ink-secondary">
                    {activePerfume.family} · {activePerfume.volumeMl} ml ·{" "}
                    {activePerfume.gender}
                  </span>
                </div>

                <div className="flex flex-wrap items-baseline justify-between gap-3 border-y border-gold-border/40 py-3.5">
                  <div>
                    <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-gold">
                      Precio orientativo
                    </p>
                    <p className="font-display text-2xl font-semibold text-ink-primary">
                      {activePerfume.referencePrice}
                    </p>
                  </div>
                  <p className="max-w-xs text-xs leading-relaxed text-ink-secondary">
                    Frasco 100% original y sellado. Confirmamos disponibilidad y
                    envío directo por WhatsApp.
                  </p>
                </div>

                {/* Guía rápida para principiantes */}
                <div className="border-l-2 border-gold pl-4">
                  <h2 className="font-display text-xs font-semibold uppercase tracking-[0.16em] text-gold">
                    Guía rápida
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-primary">
                    {activePerfume.beginnerTip}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-ink-secondary">
                    <strong className="font-semibold text-ink-primary">
                      A qué huele:
                    </strong>{" "}
                    {activePerfume.scentSummary}
                  </p>
                </div>

                {/* Duración y Estela detalladas */}
                <div className="grid grid-cols-1 gap-4 border-t border-border-subtle pt-4 sm:grid-cols-2">
                  <div>
                    <ScoreMeter
                      label="Duración"
                      score={activePerfume.longevityScore}
                      detail={activePerfume.longevityLabel}
                      icon={
                        <Clock aria-hidden="true" className="size-3.5 text-gold" />
                      }
                    />
                    <p className="mt-1.5 text-xs text-ink-muted">
                      {activePerfume.longevityLabel}
                    </p>
                  </div>

                  <div>
                    <ScoreMeter
                      label="Estela"
                      score={activePerfume.sillageScore}
                      detail={activePerfume.sillageLabel}
                      icon={
                        <Wind aria-hidden="true" className="size-3.5 text-gold" />
                      }
                    />
                    <p className="mt-1.5 text-xs text-ink-muted">
                      {activePerfume.sillageLabel}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Pirámide Olfativa con divisores hairline */}
            <section className="flex flex-col gap-4 border-t border-border-subtle pt-6">
              <div className="flex items-center gap-2">
                <GoldFoilIcon name="pyramid" className="size-4" />
                <h2 className="font-display text-base sm:text-lg font-semibold tracking-[0.04em] text-ink-primary">
                  Pirámide Olfativa
                </h2>
              </div>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
                {[
                  {
                    index: "01",
                    title: "Notas de Salida",
                    subtitle: "Primera impresión",
                    notes: activePerfume.pyramid.top,
                  },
                  {
                    index: "02",
                    title: "Notas de Corazón",
                    subtitle: "Carácter central",
                    notes: activePerfume.pyramid.heart,
                  },
                  {
                    index: "03",
                    title: "Notas de Fondo",
                    subtitle: "Estela y fijación",
                    notes: activePerfume.pyramid.base,
                  },
                ].map((tier) => (
                  <div
                    key={tier.title}
                    className="border-t border-border-subtle pt-3.5"
                  >
                    <p className="text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-gold">
                      {tier.index} · {tier.subtitle}
                    </p>
                    <h3 className="mt-1 font-display text-sm font-semibold text-ink-primary">
                      {tier.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-ink-secondary">
                      {tier.notes.join(" · ")}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* Acordes principales (barras oro metálico) + Estaciones y Ocasiones */}
            <div className="grid grid-cols-1 gap-6 border-t border-border-subtle pt-6 md:grid-cols-12">
              <section className="flex flex-col gap-3.5 md:col-span-7">
                <h2 className="font-display text-base sm:text-lg font-semibold tracking-[0.04em] text-ink-primary">
                  Acordes Principales
                </h2>
                <ul role="list" className="flex flex-col gap-3">
                  {activePerfume.accords.map((accord) => (
                    <li key={accord.name} className="flex flex-col gap-1.5">
                      <div className="flex items-center justify-between gap-2 text-xs sm:text-sm">
                        <span className="font-medium text-ink-primary">
                          {accord.name}
                        </span>
                        <span className="font-semibold tabular-nums text-gold">
                          {accord.intensity}%
                        </span>
                      </div>
                      <div
                        role="progressbar"
                        aria-label={`Intensidad de acorde ${accord.name}`}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={accord.intensity}
                        className="h-1.5 w-full overflow-hidden rounded-[1px] bg-muted"
                      >
                        <div
                          className="h-full bg-gold-foil"
                          style={{ width: `${accord.intensity}%` }}
                        />
                      </div>
                    </li>
                  ))}
                </ul>
              </section>

              <section className="flex flex-col gap-5 border-t border-border-subtle pt-4 md:col-span-5 md:border-t-0 md:border-l md:pt-0 md:pl-6">
                <div>
                  <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-gold">
                    Estaciones recomendadas
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-ink-primary">
                    {activePerfume.seasons.join(" · ")}
                  </p>
                </div>

                <div className="border-t border-border-subtle pt-4">
                  <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-secondary">
                    Ocasiones ideales
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-primary">
                    {activePerfume.occasions.join(" · ")}
                  </p>
                </div>
              </section>
            </div>

            {/* CTA contextual prominente en el footer del modal */}
            <div className="flex flex-col-reverse items-stretch justify-between gap-3 border-t border-border-subtle pt-5 sm:flex-row sm:items-center">
              <Button
                variant="outline"
                size="md"
                onClick={() => setActivePerfume(null)}
              >
                Cerrar ficha
              </Button>

              <Button
                variant="whatsapp"
                size="lg"
                href={buildWhatsAppUrl(
                  SITE_CONFIG.whatsappPhone,
                  buildPerfumeWhatsAppMessage(activePerfume),
                )}
                target="_blank"
                rel="noopener noreferrer"
              >
                <WhatsAppIcon className="size-4" />
                <span>Pedir {activePerfume.name} por WhatsApp</span>
              </Button>
            </div>
          </div>
        ) : null}
      </NativeDialog>
    </div>
  );
}
