import * as React from "react";
import { ArrowRight, Clock } from "lucide-react";
import {
  CONCENTRATION_GUIDE,
  OLFACTORY_FAMILIES,
  PYRAMID_STAGES,
  type OlfactoryFamily,
} from "@/data/families";
import { SITE_CONFIG } from "@/data/site";
import { Button } from "@/components/ui/button";
import { GoldFoilIcon, WhatsAppIcon } from "@/components/ui/icons";
import { InView } from "@/components/motion-primitives/in-view";
import { buildWhatsAppUrl, cn } from "@/lib/utils";

export interface FamilyGuideProps {
  className?: string;
}

const CONCENTRATION_FILL: Record<string, number> = {
  "Extrait de Parfum": 96,
  "Eau de Parfum (EDP)": 72,
  "Attar / Aceite Perfumado": 88,
};

/**
 * Renders lightweight inline italic markers (`*texto*`) as semantic `<em>` elements
 * without raw HTML injection.
 */
function renderEditorialText(text: string): React.ReactNode {
  const segments = text.split(/(\*[^*]+\*)/g);
  return segments.map((segment, index) => {
    if (segment.startsWith("*") && segment.endsWith("*") && segment.length > 2) {
      return (
        <em key={index} className="italic text-ink-primary">
          {segment.slice(1, -1)}
        </em>
      );
    }
    return <React.Fragment key={index}>{segment}</React.Fragment>;
  });
}

function buildFamilyWhatsAppUrl(family: OlfactoryFamily): string {
  return buildWhatsAppUrl(
    SITE_CONFIG.whatsappPhone,
    `Hola Pupilo Parfums, me interesa explorar fragancias de la familia olfativa "${family.name}". ¿Qué perfumes me recomiendan según mi estilo?`,
  );
}

interface FamilyTabPanelProps {
  family: OlfactoryFamily;
  tabId: string;
  isSelected: boolean;
  onBeforeMatch: () => void;
}

/**
 * Tabpanel following modern-web-guidance:
 * - Zero padding/border/background directly on the `[role="tabpanel"]` element so
 *   `hidden="until-found"` never paints empty strips.
 * - Syncs tab selection automatically on `beforematch` when discovered via browser Find-in-Page.
 */
function FamilyTabPanel({
  family,
  tabId,
  isSelected,
  onBeforeMatch,
}: FamilyTabPanelProps) {
  const panelRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;

    if (isSelected) {
      panel.removeAttribute("hidden");
    } else {
      // Progressive enhancement: browsers without `until-found` treat this as standard `hidden`
      panel.setAttribute("hidden", "until-found");
    }
  }, [isSelected]);

  React.useEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;

    const handleBeforeMatch = () => {
      onBeforeMatch();
    };

    panel.addEventListener("beforematch", handleBeforeMatch);
    return () => panel.removeEventListener("beforematch", handleBeforeMatch);
  }, [onBeforeMatch]);

  return (
    <div
      ref={panelRef}
      role="tabpanel"
      aria-labelledby={tabId}
      hidden={!isSelected}
      className="col-start-1 row-start-1"
    >
      <div className="border-b border-border-subtle pt-6 pb-8">
        {/* Cabecera editorial de la familia */}
        <div className="flex flex-col gap-4 border-b border-border-subtle pb-6 md:flex-row md:items-end md:justify-between">
          <div className="flex items-start gap-3.5">
            <span
              aria-hidden="true"
              className="mt-2 size-3 shrink-0 rounded-full border border-gold-border"
              style={{ backgroundColor: family.signatureColor }}
            />
            <div>
              <h3 className="font-display text-2xl sm:text-3xl font-semibold tracking-[0.03em] text-ink-primary">
                {family.name}
              </h3>
              <p className="mt-1 text-sm sm:text-base text-gold">
                {family.subtitle}
              </p>
            </div>
          </div>

          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-secondary">
            Intensidad ·{" "}
            <span className="text-gold">{family.intensityLevel}</span>
          </p>
        </div>

        {/* Doble capa editorial separada por hairline, sin cajas anidadas */}
        <div className="mt-7 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="flex flex-col gap-5 lg:col-span-7">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-gold">
                Para empezar
              </p>
              <p className="mt-2 text-sm sm:text-base leading-relaxed text-ink-primary">
                {family.beginnerDescription}
              </p>
            </div>

            <div className="border-t border-border-subtle pt-4">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-secondary">
                Ocasiones ideales
              </p>
              <p className="mt-2 text-sm font-medium leading-relaxed text-ink-primary">
                {family.bestFor.join(" · ")}
              </p>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-5 border-t border-border-subtle pt-5 lg:col-span-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-gold">
                Para conocedores · Notas clave
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
                Materias primas e ingredientes protagonistas que definen el
                carácter de esta familia olfativa:
              </p>
              <p className="mt-3 text-sm font-medium leading-relaxed text-ink-primary">
                {family.connoisseurNotes.join(" · ")}
              </p>
            </div>

            <p className="border-t border-border-subtle pt-4 text-xs leading-relaxed text-ink-secondary">
              ¿No sabes si encaja contigo? Cuéntanos qué perfumes te gustan y te
              proponemos 2–3 opciones exactas por WhatsApp.
            </p>
          </div>
        </div>

        {/* Acciones de conversión: 1 CTA dominante dorado + acción hairline */}
        <div className="mt-7 flex flex-col items-stretch justify-between gap-3 border-t border-border-subtle pt-6 sm:flex-row sm:items-center">
          <Button
            variant="outline"
            size="md"
            href={`/catalogo?vibe=${family.vibeFilter}`}
          >
            <span>Ver perfumes de esta familia</span>
            <ArrowRight aria-hidden="true" className="size-4 text-gold" />
          </Button>

          <Button
            variant="whatsapp"
            size="md"
            href={buildFamilyWhatsAppUrl(family)}
            target="_blank"
            rel="noopener noreferrer"
          >
            <WhatsAppIcon />
            <span>
              Consultar por WhatsApp
              <span className="visually-hidden"> sobre {family.name}</span>
            </span>
          </Button>
        </div>
      </div>
    </div>
  );
}

export function FamilyGuide({ className }: FamilyGuideProps) {
  const [selectedIndex, setSelectedIndex] = React.useState(0);
  const tabRefs = React.useRef<Array<HTMLButtonElement | null>>([]);
  const idPrefix = React.useId();

  const activateTab = React.useCallback((nextIndex: number, moveFocus: boolean) => {
    const clampedIndex =
      ((nextIndex % OLFACTORY_FAMILIES.length) + OLFACTORY_FAMILIES.length) %
      OLFACTORY_FAMILIES.length;
    setSelectedIndex(clampedIndex);

    const nextTab = tabRefs.current[clampedIndex];
    if (nextTab) {
      if (moveFocus) {
        nextTab.focus();
      }
      nextTab.scrollIntoView({
        block: "nearest",
        inline: "nearest",
      });
    }
  }, []);

  const handleTabKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    currentIndex: number,
  ) => {
    switch (event.key) {
      case "ArrowRight":
        event.preventDefault();
        activateTab(currentIndex + 1, true);
        break;
      case "ArrowLeft":
        event.preventDefault();
        activateTab(currentIndex - 1, true);
        break;
      case "Home":
        event.preventDefault();
        activateTab(0, true);
        break;
      case "End":
        event.preventDefault();
        activateTab(OLFACTORY_FAMILIES.length - 1, true);
        break;
      default:
        break;
    }
  };

  return (
    <div className={cn("flex w-full flex-col gap-20", className)}>
      {/* 1. Explorador interactivo de Familias Olfativas */}
      <section className="flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-gold">
            <GoldFoilIcon name="sparkles" className="size-4" />
            <span>Explora por carácter olfativo</span>
          </span>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-[0.03em] text-ink-primary">
            Las 5 grandes familias de Pupilo Parfums
          </h2>
          <p className="max-w-2xl text-sm sm:text-base leading-relaxed text-ink-secondary">
            Selecciona una familia para entender a qué huele en palabras
            sencillas y descubrir sus notas clave. Puedes navegar con clic,
            deslizamiento horizontal o flechas del teclado.
          </p>
        </div>

        <div className="flex flex-col">
          {/* Tablist de una sola fila con scroll horizontal y subrayado por borde (WCAG 1.4.1) */}
          <div
            role="tablist"
            aria-label="Familias olfativas"
            className="flex snap-x snap-proximity flex-nowrap gap-2 overflow-x-auto border-b border-border-subtle pb-px"
          >
            {OLFACTORY_FAMILIES.map((family, index) => {
              const isSelected = index === selectedIndex;
              const tabId = `${idPrefix}-tab-${family.id}`;

              return (
                <button
                  key={family.id}
                  ref={(el) => {
                    tabRefs.current[index] = el;
                  }}
                  id={tabId}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  tabIndex={isSelected ? 0 : -1}
                  onClick={() => activateTab(index, false)}
                  onKeyDown={(event) => handleTabKeyDown(event, index)}
                  className={cn(
                    "relative flex-none snap-start inline-flex min-h-12 items-center gap-2.5 px-4 py-3 text-sm font-medium whitespace-nowrap cursor-pointer",
                    "transition-colors duration-[var(--duration-fast)] ease-[var(--ease-luxury)]",
                    "text-ink-secondary hover:text-ink-primary",
                    "aria-selected:text-gold",
                    "after:pointer-events-none after:absolute after:inset-x-0 after:bottom-0 after:content-['']",
                    "aria-selected:after:border-b-[2px] aria-selected:after:border-gold",
                  )}
                >
                  <span
                    aria-hidden="true"
                    className="size-2 shrink-0 rounded-full border border-gold-border/70"
                    style={{ backgroundColor: family.signatureColor }}
                  />
                  <span>{family.name}</span>
                </button>
              );
            })}
          </div>

          {/* Todos los tabpanels en una misma celda de grid sin gap */}
          <div className="grid grid-cols-1">
            {OLFACTORY_FAMILIES.map((family, index) => (
              <FamilyTabPanel
                key={family.id}
                family={family}
                tabId={`${idPrefix}-tab-${family.id}`}
                isSelected={index === selectedIndex}
                onBeforeMatch={() => setSelectedIndex(index)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 2. Cómo evoluciona un perfume (Pirámide Olfativa) */}
      <section className="flex flex-col gap-8 border-t border-border-subtle pt-12">
        <div className="flex flex-col gap-2">
          <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-gold">
            <GoldFoilIcon name="pyramid" className="size-4" />
            <span>Pirámide Olfativa</span>
          </span>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-[0.03em] text-ink-primary">
            Cómo evoluciona un perfume en tu piel
          </h2>
          <p className="max-w-2xl text-sm sm:text-base leading-relaxed text-ink-secondary">
            Una buena fragancia cambia con el paso de las horas. Por eso siempre
            recomendamos esperar al menos 20 minutos para descubrir su verdadero
            corazón.
          </p>
        </div>

        <ol
          role="list"
          className="grid grid-cols-1 gap-8 lg:grid-cols-3"
        >
          {PYRAMID_STAGES.map((stage, index) => (
            <InView
              key={stage.stage}
              as="li"
              transition={{
                duration: 0.45,
                delay: index * 0.08,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="flex h-full flex-col gap-5 border-t border-border-subtle pt-5"
            >
              <div className="flex items-baseline justify-between gap-3">
                <div className="flex items-baseline gap-2.5">
                  <span className="text-xs font-semibold tracking-[0.2em] text-gold">
                    0{index + 1}
                  </span>
                  <h3 className="font-display text-lg font-semibold text-ink-primary">
                    {stage.stage}
                  </h3>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1.5 text-xs font-medium text-ink-muted">
                  <Clock aria-hidden="true" className="size-3 text-gold" />
                  <span>{stage.timing}</span>
                </span>
              </div>

              <div>
                <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-gold">
                  Para empezar
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-primary">
                  {stage.beginner}
                </p>
              </div>

              <div className="mt-auto border-t border-border-subtle pt-4">
                <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-ink-muted">
                  Para conocedores
                </p>
                <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-ink-secondary">
                  {stage.connoisseur}
                </p>
              </div>
            </InView>
          ))}
        </ol>
      </section>

      {/* 3. Guía de concentraciones */}
      <section className="flex flex-col gap-8 border-t border-border-subtle pt-12">
        <div className="flex flex-col gap-2">
          <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-gold">
            <GoldFoilIcon name="droplet" className="size-4" />
            <span>Intensidad y duración</span>
          </span>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-[0.03em] text-ink-primary">
            Guía de concentraciones
          </h2>
          <p className="max-w-2xl text-sm sm:text-base leading-relaxed text-ink-secondary">
            En la alta perfumería árabe y nicho la concentración de aceites
            aromáticos marca la diferencia en proyección y horas de fijación.
          </p>
        </div>

        <ul
          role="list"
          className="grid grid-cols-1 gap-8 md:grid-cols-3"
        >
          {CONCENTRATION_GUIDE.map((item, index) => {
            const fillWidth = CONCENTRATION_FILL[item.name] ?? 80;
            return (
              <InView
                key={item.name}
                as="li"
                transition={{
                  duration: 0.45,
                  delay: index * 0.08,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="flex h-full flex-col gap-4 border-t border-border-subtle pt-5"
              >
                <div className="flex flex-col gap-1.5">
                  <span className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-gold">
                    {item.percentage}
                  </span>
                  <h3 className="font-display text-xl font-semibold text-ink-primary">
                    {item.name}
                  </h3>
                </div>

                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between text-xs text-ink-secondary">
                    <span className="inline-flex items-center gap-1.5 font-medium">
                      <Clock
                        aria-hidden="true"
                        className="size-3.5 text-gold"
                      />
                      <span>Duración estimada</span>
                    </span>
                    <span className="font-semibold text-ink-primary">
                      {item.duration}
                    </span>
                  </div>
                  <div
                    aria-hidden="true"
                    className="h-1.5 w-full overflow-hidden rounded-[1px] bg-muted"
                  >
                    <div
                      className="h-full bg-gold-foil"
                      style={{ width: `${fillWidth}%` }}
                    />
                  </div>
                </div>

                <p className="mt-auto text-sm leading-relaxed text-ink-secondary">
                  {renderEditorialText(item.summary)}
                </p>
              </InView>
            );
          })}
        </ul>

        {/* Cierre editorial hacia asesoría directa */}
        <div className="border-y border-gold-border/50 py-8">
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div className="max-w-xl">
              <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-gold">
                <GoldFoilIcon name="sparkles" className="size-4" />
                <span>Concierge Olfativo VIP</span>
              </p>
              <h3 className="mt-2 font-display text-xl sm:text-2xl font-semibold text-ink-primary">
                ¿Dudas entre un Extrait, un EDP o un Attar?
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">
                Dinos el clima de tu ciudad y cuándo piensas usarlo; te
                guiamos en 2 minutos por WhatsApp.
              </p>
            </div>

            <Button
              variant="whatsapp"
              size="lg"
              href={buildWhatsAppUrl(
                SITE_CONFIG.whatsappPhone,
                "Hola Pupilo Parfums, acabo de leer su guía de familias olfativas y concentraciones. ¿Me ayudan a elegir la mejor opción para mí?",
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full shrink-0 md:w-auto"
            >
              <WhatsAppIcon />
              <span>Pedir recomendación por WhatsApp</span>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
