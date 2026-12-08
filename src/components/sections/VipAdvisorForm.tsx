import * as React from "react";
import {
  Sparkles,
  RotateCcw,
  Check,
  AlertCircle,
  Clock,
  Wind,
  ArrowRight,
} from "lucide-react";
import { PERFUMES, type Perfume, type VibeId } from "@/data/perfumes";
import { SITE_CONFIG } from "@/data/site";
import { attachUserInvalidAriaSync, buildWhatsAppUrl, cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { GoldFoilIcon, WhatsAppIcon } from "@/components/ui/icons";
import { Input, Textarea, FieldError } from "@/components/ui/input";
import { PerfumeCardSkeleton } from "@/components/ui/skeleton";
import { Tilt3D } from "@/components/ui/tilt-3d";

type OccasionOption =
  | "Uso Diario / Oficina"
  | "Noche / Fiesta"
  | "Citas"
  | "Eventos / Regalo";

type SensationOption =
  | "Dulce & Seductor"
  | "Fresco & Limpio"
  | "Elegante Amaderado"
  | "Intenso Oriental / Oud";

type IntensityOption =
  | "Sutil y pulcro"
  | "Equilibrado"
  | "Protagonista / Alta estela";

interface AdvisorChoice<T extends string> {
  value: T;
  label: string;
  detail: string;
}

const OCCASION_OPTIONS: AdvisorChoice<OccasionOption>[] = [
  {
    value: "Uso Diario / Oficina",
    label: "Uso Diario / Oficina",
    detail: "Versátil, pulcro y agradable para toda la jornada",
  },
  {
    value: "Noche / Fiesta",
    label: "Noche / Fiesta",
    detail: "Presencia nocturna con excelente fijación",
  },
  {
    value: "Citas",
    label: "Citas",
    detail: "Envolvente, cercano e imán de cumplidos",
  },
  {
    value: "Eventos / Regalo",
    label: "Eventos / Regalo",
    detail: "Sofisticado y memorable para ocasiones especiales",
  },
];

const SENSATION_OPTIONS: (AdvisorChoice<SensationOption> & { vibe: VibeId })[] = [
  {
    value: "Dulce & Seductor",
    label: "Dulce & Seductor",
    detail: "Vainilla cremosa, praliné y especias cálidas",
    vibe: "dulce",
  },
  {
    value: "Fresco & Limpio",
    label: "Fresco & Limpio",
    detail: "Cítricos luminosos, té blanco y almizcle suave",
    vibe: "fresco",
  },
  {
    value: "Elegante Amaderado",
    label: "Elegante Amaderado",
    detail: "Cedro noble, lavanda pulcra y sándalo moderno",
    vibe: "amaderado",
  },
  {
    value: "Intenso Oriental / Oud",
    label: "Intenso Oriental / Oud",
    detail: "Ámbar dorado, azafrán y carácter árabe de lujo",
    vibe: "oriental",
  },
];

const INTENSITY_OPTIONS: AdvisorChoice<IntensityOption>[] = [
  {
    value: "Sutil y pulcro",
    label: "Sutil y pulcro",
    detail: "Estela cercana, limpia y refinada",
  },
  {
    value: "Equilibrado",
    label: "Equilibrado",
    detail: "Se percibe con elegancia sin resultar invasivo",
  },
  {
    value: "Protagonista / Alta estela",
    label: "Protagonista / Alta estela",
    detail: "Máxima duración y rastro inolvidable al pasar",
  },
];

interface AdvisorProfile {
  occasion: OccasionOption;
  sensation: SensationOption;
  intensity: IntensityOption;
  name: string;
  contact: string;
  notes: string;
}

interface RecommendationItem {
  perfume: Perfume;
  reason: string;
}

const SENSATION_TO_VIBE: Record<SensationOption, VibeId> = {
  "Dulce & Seductor": "dulce",
  "Fresco & Limpio": "fresco",
  "Elegante Amaderado": "amaderado",
  "Intenso Oriental / Oud": "oriental",
};

function matchesOccasion(perfume: Perfume, occasion: OccasionOption): boolean {
  const joined = perfume.occasions.join(" ").toLowerCase();
  switch (occasion) {
    case "Uso Diario / Oficina":
      return joined.includes("diario") || joined.includes("oficina");
    case "Noche / Fiesta":
      return joined.includes("noche");
    case "Citas":
      return joined.includes("citas");
    case "Eventos / Regalo":
      return joined.includes("eventos");
  }
}

function buildRecommendationReason(perfume: Perfume, profile: AdvisorProfile): string {
  const topAccords = perfume.accords
    .slice(0, 2)
    .map((a) => a.name.toLowerCase())
    .join(" y ");

  const intensityPhrase =
    profile.intensity === "Protagonista / Alta estela"
      ? `su estela ${perfume.sillageLabel.toLowerCase()} y duración ${perfume.longevityLabel.toLowerCase()}`
      : profile.intensity === "Sutil y pulcro"
        ? `su proyección controlada (${perfume.sillageLabel.toLowerCase()}) con fijación limpia`
        : `su balance entre elegancia y duración ${perfume.longevityLabel.toLowerCase()}`;

  return `Encaja con tu perfil "${profile.sensation}" para ${profile.occasion.toLowerCase()} gracias a sus acordes de ${topAccords} y ${intensityPhrase}.`;
}

function recommendPerfumes(profile: AdvisorProfile): RecommendationItem[] {
  const targetVibe = SENSATION_TO_VIBE[profile.sensation];
  const notesLower = profile.notes.trim().toLowerCase();

  const scored = PERFUMES.map((perfume) => {
    let score = 0;

    if (perfume.vibe === targetVibe) {
      score += 45;
    } else if (
      (targetVibe === "dulce" && perfume.vibe === "oriental") ||
      (targetVibe === "oriental" && perfume.vibe === "dulce") ||
      (targetVibe === "fresco" && perfume.vibe === "amaderado") ||
      (targetVibe === "amaderado" && perfume.vibe === "fresco")
    ) {
      score += 14;
    }

    if (matchesOccasion(perfume, profile.occasion)) {
      score += 24;
    }

    if (profile.intensity === "Sutil y pulcro") {
      if (perfume.sillageScore <= 3) score += 22;
      else if (perfume.sillageScore === 4) score += 8;
    } else if (profile.intensity === "Equilibrado") {
      if (perfume.sillageScore === 3 || perfume.sillageScore === 4) score += 20;
      else score += 10;
    } else {
      if (perfume.sillageScore >= 4) score += 18;
      if (perfume.concentration === "Extrait de Parfum") score += 8;
      if (perfume.longevityScore === 5) score += 6;
    }

    if (notesLower.length > 0) {
      const searchable = [
        perfume.name,
        perfume.family,
        perfume.scentSummary,
        ...perfume.pyramid.top,
        ...perfume.pyramid.heart,
        ...perfume.pyramid.base,
      ]
        .join(" ")
        .toLowerCase();

      const keywords = notesLower.split(/[\s,;]+/).filter((word) => word.length >= 4);
      const matchedKeywords = keywords.filter((kw) => searchable.includes(kw));
      score += Math.min(matchedKeywords.length * 8, 24);
    }

    if (perfume.featured) {
      score += 3;
    }

    return { perfume, score };
  });

  scored.sort((a, b) => b.score - a.score);

  return scored.slice(0, 2).map(({ perfume }) => ({
    perfume,
    reason: buildRecommendationReason(perfume, profile),
  }));
}

type AdvisorPhase = "idle" | "analyzing" | "result";

export function VipAdvisorForm() {
  const uid = React.useId();
  const formRef = React.useRef<HTMLFormElement>(null);
  const resultsHeadingRef = React.useRef<HTMLHeadingElement>(null);
  const timerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const [phase, setPhase] = React.useState<AdvisorPhase>("idle");
  const [occasion, setOccasion] = React.useState<OccasionOption>("Uso Diario / Oficina");
  const [sensation, setSensation] = React.useState<SensationOption>("Dulce & Seductor");
  const [intensity, setIntensity] = React.useState<IntensityOption>("Equilibrado");
  const [name, setName] = React.useState("");
  const [contact, setContact] = React.useState("");
  const [notes, setNotes] = React.useState("");
  const [formError, setFormError] = React.useState<string | null>(null);
  const [recommendations, setRecommendations] = React.useState<RecommendationItem[]>([]);

  React.useEffect(() => {
    const form = formRef.current;
    if (!form || phase !== "idle") return;
    return attachUserInvalidAriaSync(form);
  }, [phase]);

  React.useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  React.useEffect(() => {
    if (phase === "result") {
      resultsHeadingRef.current?.focus();
    }
  }, [phase]);

  const nameId = `${uid}-name`;
  const nameHintId = `${uid}-name-hint`;
  const nameErrorId = `${uid}-name-error`;

  const contactId = `${uid}-contact`;
  const contactHintId = `${uid}-contact-hint`;
  const contactErrorId = `${uid}-contact-error`;

  const notesId = `${uid}-notes`;
  const notesHintId = `${uid}-notes-hint`;

  const handleInvalidCapture = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = formRef.current;
    if (!form) return;

    const firstInvalid = form.querySelector<HTMLElement>(":invalid");
    if (firstInvalid && event.target === firstInvalid) {
      firstInvalid.focus();
    }
    setFormError(
      "Revisa los campos marcados en tu ficha olfativa para generar tus recomendaciones.",
    );
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    const profile: AdvisorProfile = {
      occasion,
      sensation,
      intensity,
      name: name.trim(),
      contact: contact.trim(),
      notes: notes.trim(),
    };

    const picks = recommendPerfumes(profile);
    setRecommendations(picks);
    setPhase("analyzing");

    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
    }

    timerRef.current = setTimeout(() => {
      setPhase("result");
      timerRef.current = null;
    }, 450);
  };

  const handleReset = () => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setPhase("idle");
    setFormError(null);
    setRecommendations([]);
  };

  const buildFullProfileWhatsAppHref = () => {
    const recommendedNames = recommendations
      .map((item, idx) => `${idx + 1}. ${item.perfume.name} (${item.perfume.concentration})`)
      .join("\n");

    const lines = [
      `Hola Pupilo Parfums, soy ${name.trim() || "cliente VIP"} y completé mi Asesoría Olfativa VIP:`,
      `• Ocasión: ${occasion}`,
      `• Sensación preferida: ${sensation}`,
      `• Intensidad deseada: ${intensity}`,
      contact.trim() ? `• Correo de contacto: ${contact.trim()}` : null,
      notes.trim() ? `• Referencias / gustos: ${notes.trim()}` : null,
      "",
      "Mis 2 fragancias recomendadas:",
      recommendedNames,
      "",
      "¿Me confirman disponibilidad y recomendación final para pedir?",
    ].filter((line): line is string => line !== null);

    return buildWhatsAppUrl(SITE_CONFIG.whatsappPhone, lines.join("\n"));
  };

  const buildSinglePerfumeWhatsAppHref = (perfume: Perfume) => {
    const message = [
      `Hola Pupilo Parfums, soy ${name.trim() || "cliente VIP"}.`,
      `En la Asesoría VIP (${occasion} · ${sensation} · ${intensity}) me recomendaron *${perfume.name}* (${perfume.concentration}, ${perfume.volumeMl} ml).`,
      "¿Tienen stock disponible para coordinar mi pedido?",
    ].join(" ");

    return buildWhatsAppUrl(SITE_CONFIG.whatsappPhone, message);
  };

  if (phase === "analyzing") {
    return (
      <section
        aria-label="Analizando tu perfil olfativo"
        className="space-y-8 border-t border-gold-border/50 pt-8"
      >
        <div
          role="status"
          aria-live="polite"
          className="flex flex-col items-center justify-center gap-3 py-2 text-center"
        >
          <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-gold">
            <GoldFoilIcon name="sparkles" className="size-4" />
            <span>Concierge Olfativo VIP</span>
          </p>
          <p className="font-display text-lg font-semibold tracking-[0.04em] text-ink-primary sm:text-xl">
            Analizando tu perfil olfativo…
          </p>
          <p className="max-w-md text-sm text-ink-secondary">
            Cruzando tu preferencia <strong className="text-ink-primary">{sensation}</strong> para{" "}
            <strong className="text-ink-primary">{occasion}</strong> con nuestra curaduría.
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-2">
          <PerfumeCardSkeleton />
          <PerfumeCardSkeleton />
        </div>
      </section>
    );
  }

  if (phase === "result") {
    return (
      <section
        aria-labelledby={`${uid}-results-heading`}
        className="space-y-8 border-t border-gold-border/50 pt-8"
      >
        <div className="flex flex-col gap-4 border-b border-border-subtle pb-6 md:flex-row md:items-end md:justify-between">
          <div className="space-y-2.5">
            <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-gold">
              <Check aria-hidden="true" className="size-3.5" />
              <span>Perfil olfativo listo</span>
            </p>
            <h2
              id={`${uid}-results-heading`}
              ref={resultsHeadingRef}
              tabIndex={-1}
              className="font-display text-2xl font-semibold tracking-[0.04em] text-ink-primary outline-none sm:text-3xl"
            >
              {name.trim()
                ? `${name.trim()}, aquí tienes tus 2 fragancias ideales`
                : "Tus 2 fragancias recomendadas"}
            </h2>
            <p className="max-w-2xl text-sm leading-relaxed text-ink-secondary">
              Seleccionadas según tu ocasión, sensación favorita e intensidad deseada. Envía tu
              ficha completa por WhatsApp para confirmar stock y recibir un consejo experto al
              instante.
            </p>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleReset}
            className="self-start md:self-auto"
          >
            <RotateCcw aria-hidden="true" className="size-4" />
            <span>Reiniciar asesoría</span>
          </Button>
        </div>

        {/* Resumen tipográfico del perfil elegido */}
        <p className="text-xs font-medium tracking-[0.06em] text-ink-secondary sm:text-sm">
          <span className="text-ink-muted">Ocasión:</span>{" "}
          <span className="text-ink-primary">{occasion}</span>
          <span aria-hidden="true" className="mx-2 text-gold">·</span>
          <span className="text-ink-muted">Sensación:</span>{" "}
          <span className="text-gold font-semibold">{sensation}</span>
          <span aria-hidden="true" className="mx-2 text-gold">·</span>
          <span className="text-ink-muted">Intensidad:</span>{" "}
          <span className="text-ink-primary">{intensity}</span>
        </p>

        {/* 2 Fragancias Recomendadas */}
        <div className="grid gap-8 md:grid-cols-2">
          {recommendations.map(({ perfume, reason }, index) => (
            <article
              key={perfume.id}
              className="flex flex-col border-t border-border-subtle pt-5"
            >
              <Tilt3D maxTilt={5} glare className="w-full">
                <div className="relative aspect-[4/3] w-full overflow-hidden border border-border-subtle bg-elevated">
                  <img
                    src={perfume.image}
                    alt={perfume.imageAlt}
                    width="640"
                    height="480"
                    loading="lazy"
                    decoding="async"
                    className="size-full object-cover transition-transform duration-500 ease-[var(--ease-luxury)] hover:scale-[1.03]"
                  />
                  <div className="tilt-3d-depth-sm pointer-events-none absolute top-3 left-3 z-20">
                    <span className="inline-flex items-center border border-gold-border/60 bg-canvas/88 px-2.5 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-gold backdrop-blur-md">
                      Opción #{index + 1}
                    </span>
                  </div>
                </div>
              </Tilt3D>

              <div className="mt-5 flex flex-1 flex-col gap-4">
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2 text-[0.72rem] uppercase tracking-[0.14em]">
                    <span className="font-semibold text-gold">{perfume.house}</span>
                    <span className="font-display text-sm font-semibold text-gold">
                      {perfume.referencePrice}
                    </span>
                  </div>
                  <h3 className="font-display text-xl font-semibold tracking-[0.04em] text-ink-primary">
                    {perfume.name}
                  </h3>
                  <p className="text-xs font-medium text-ink-muted">
                    {perfume.concentration} · {perfume.volumeMl} ml · {perfume.gender}
                  </p>
                </div>

                <p className="text-sm leading-relaxed text-ink-secondary">
                  {perfume.scentSummary}
                </p>

                <div className="border-l-2 border-gold pl-4">
                  <p className="text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-gold">
                    Por qué encaja contigo
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-ink-primary">{reason}</p>
                </div>

                <dl className="grid grid-cols-2 gap-4 border-t border-border-subtle pt-3.5 text-xs">
                  <div className="flex items-start gap-2">
                    <Clock aria-hidden="true" className="mt-0.5 size-3.5 shrink-0 text-gold" />
                    <div>
                      <dt className="text-ink-muted">Duración</dt>
                      <dd className="font-medium text-ink-primary">{perfume.longevityLabel}</dd>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <Wind aria-hidden="true" className="mt-0.5 size-3.5 shrink-0 text-gold" />
                    <div>
                      <dt className="text-ink-muted">Estela</dt>
                      <dd className="font-medium text-ink-primary">{perfume.sillageLabel}</dd>
                    </div>
                  </div>
                </dl>

                <div className="mt-auto border-t border-border-subtle pt-4">
                  <Button
                    href={buildSinglePerfumeWhatsAppHref(perfume)}
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="whatsapp"
                    size="md"
                    className="w-full"
                  >
                    <WhatsAppIcon />
                    <span>Consultar {perfume.name} en WhatsApp</span>
                  </Button>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* CTA Principal de Perfil Completo a WhatsApp */}
        <div className="flex flex-col items-center justify-between gap-5 border-y border-gold-border/50 py-7 sm:flex-row">
          <div className="space-y-1 text-center sm:text-left">
            <p className="font-display text-base font-semibold tracking-[0.04em] text-ink-primary sm:text-lg">
              ¿Quieres validar tu elección con un asesor real?
            </p>
            <p className="text-xs leading-relaxed text-ink-secondary sm:text-sm">
              Enviaremos tu perfil completo y tus 2 fragancias recomendadas en un solo mensaje.
            </p>
          </div>
          <Button
            href={buildFullProfileWhatsAppHref()}
            target="_blank"
            rel="noopener noreferrer"
            variant="whatsapp"
            size="lg"
            className="w-full shrink-0 sm:w-auto"
          >
            <WhatsAppIcon />
            <span>Enviar mi perfil completo a WhatsApp</span>
          </Button>
        </div>
      </section>
    );
  }

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      onInvalidCapture={handleInvalidCapture}
      aria-label="Formulario de Asesoría Olfativa VIP"
      className="space-y-9 border-t border-gold-border/50 pt-6 sm:pt-8"
    >
      {/* Cabecera de progreso limpia */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle pb-5">
        <div className="flex items-center gap-2.5">
          <GoldFoilIcon name="sparkles" className="size-4" />
          <p className="text-sm font-medium text-ink-primary">
            4 pasos rápidos · Recomendación personalizada al instante
          </p>
        </div>
        <span className="text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-gold">
          Sin compromiso
        </span>
      </div>

      {/* Paso 1: Ocasión */}
      <fieldset className="space-y-4">
        <legend className="flex items-baseline gap-2.5 font-display text-lg font-semibold tracking-[0.04em] text-ink-primary sm:text-xl">
          <span className="text-xs font-sans font-semibold tracking-[0.2em] text-gold">01</span>
          <span>¿Para qué ocasión lo buscas?</span>
        </legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {OCCASION_OPTIONS.map((option) => {
            const checked = occasion === option.value;
            return (
              <label
                key={option.value}
                className={cn(
                  "group relative flex cursor-pointer items-start gap-3 rounded-[var(--radius-sm)] border p-4 transition-[border-color,background-color] duration-[var(--duration-fast)] ease-[var(--ease-luxury)]",
                  "has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-gold",
                  checked
                    ? "border-gold bg-gold-soft"
                    : "border-border-subtle bg-transparent hover:border-gold-border hover:bg-surface",
                )}
              >
                <input
                  type="radio"
                  name="occasion"
                  value={option.value}
                  checked={checked}
                  onChange={() => setOccasion(option.value)}
                  className="sr-only"
                />
                <span
                  aria-hidden="true"
                  className={cn(
                    "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border transition-colors",
                    checked
                      ? "bg-gold-foil border-gold-border"
                      : "border-border-strong bg-surface",
                  )}
                >
                  {checked && <Check className="size-3" />}
                </span>
                <span className="flex flex-col gap-0.5">
                  <span className="text-sm font-semibold text-ink-primary">{option.label}</span>
                  <span className="text-xs leading-relaxed text-ink-secondary">
                    {option.detail}
                  </span>
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      {/* Paso 2: Sensación */}
      <fieldset className="space-y-4 border-t border-border-subtle pt-7">
        <legend className="flex items-baseline gap-2.5 font-display text-lg font-semibold tracking-[0.04em] text-ink-primary sm:text-xl">
          <span className="text-xs font-sans font-semibold tracking-[0.2em] text-gold">02</span>
          <span>¿Qué sensación prefieres?</span>
        </legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {SENSATION_OPTIONS.map((option) => {
            const checked = sensation === option.value;
            return (
              <label
                key={option.value}
                className={cn(
                  "group relative flex cursor-pointer items-start gap-3 rounded-[var(--radius-sm)] border p-4 transition-[border-color,background-color] duration-[var(--duration-fast)] ease-[var(--ease-luxury)]",
                  "has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-gold",
                  checked
                    ? "border-gold bg-gold-soft"
                    : "border-border-subtle bg-transparent hover:border-gold-border hover:bg-surface",
                )}
              >
                <input
                  type="radio"
                  name="sensation"
                  value={option.value}
                  checked={checked}
                  onChange={() => setSensation(option.value)}
                  className="sr-only"
                />
                <span
                  aria-hidden="true"
                  className={cn(
                    "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border transition-colors",
                    checked
                      ? "bg-gold-foil border-gold-border"
                      : "border-border-strong bg-surface",
                  )}
                >
                  {checked && <Check className="size-3" />}
                </span>
                <span className="flex flex-col gap-0.5">
                  <span className="text-sm font-semibold text-ink-primary">{option.label}</span>
                  <span className="text-xs leading-relaxed text-ink-secondary">
                    {option.detail}
                  </span>
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      {/* Paso 3: Intensidad */}
      <fieldset className="space-y-4 border-t border-border-subtle pt-7">
        <legend className="flex items-baseline gap-2.5 font-display text-lg font-semibold tracking-[0.04em] text-ink-primary sm:text-xl">
          <span className="text-xs font-sans font-semibold tracking-[0.2em] text-gold">03</span>
          <span>¿Qué intensidad deseas?</span>
        </legend>
        <div className="grid gap-3 sm:grid-cols-3">
          {INTENSITY_OPTIONS.map((option) => {
            const checked = intensity === option.value;
            return (
              <label
                key={option.value}
                className={cn(
                  "group relative flex cursor-pointer items-start gap-3 rounded-[var(--radius-sm)] border p-4 transition-[border-color,background-color] duration-[var(--duration-fast)] ease-[var(--ease-luxury)]",
                  "has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-gold",
                  checked
                    ? "border-gold bg-gold-soft"
                    : "border-border-subtle bg-transparent hover:border-gold-border hover:bg-surface",
                )}
              >
                <input
                  type="radio"
                  name="intensity"
                  value={option.value}
                  checked={checked}
                  onChange={() => setIntensity(option.value)}
                  className="sr-only"
                />
                <span
                  aria-hidden="true"
                  className={cn(
                    "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border transition-colors",
                    checked
                      ? "bg-gold-foil border-gold-border"
                      : "border-border-strong bg-surface",
                  )}
                >
                  {checked && <Check className="size-3" />}
                </span>
                <span className="flex flex-col gap-0.5">
                  <span className="text-sm font-semibold text-ink-primary">{option.label}</span>
                  <span className="text-xs leading-relaxed text-ink-secondary">
                    {option.detail}
                  </span>
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      {/* Paso 4: Datos para tu ficha */}
      <fieldset className="space-y-5 border-t border-border-subtle pt-7">
        <legend className="flex items-baseline gap-2.5 font-display text-lg font-semibold tracking-[0.04em] text-ink-primary sm:text-xl">
          <span className="text-xs font-sans font-semibold tracking-[0.2em] text-gold">04</span>
          <span>Datos para tu ficha olfativa</span>
        </legend>

        <div className="grid gap-5 sm:grid-cols-2">
          {/* Nombre */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor={nameId} className="text-sm font-semibold text-ink-primary">
              Tu nombre <span className="text-gold" aria-hidden="true">*</span>
            </label>
            <span id={nameHintId} className="text-xs text-ink-muted">
              Para personalizar tus recomendaciones y tu mensaje de WhatsApp.
            </span>
            <Input
              id={nameId}
              name="given-name"
              type="text"
              required
              minLength={2}
              autoComplete="given-name"
              placeholder="Ej: Valentina"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (formError) setFormError(null);
              }}
              aria-describedby={nameHintId}
              data-error={nameErrorId}
            />
            <FieldError id={nameErrorId}>
              Escribe tu nombre (al menos 2 letras) para preparar tu ficha.
            </FieldError>
          </div>

          {/* Email */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor={contactId} className="text-sm font-semibold text-ink-primary">
              Correo electrónico <span className="text-xs font-normal text-ink-muted">(opcional)</span>
            </label>
            <span id={contactHintId} className="text-xs text-ink-muted">
              Formato: tu@correo.com — puedes dejarlo vacío si prefieres ir directo a WhatsApp.
            </span>
            <Input
              id={contactId}
              name="email"
              type="email"
              autoComplete="email"
              placeholder="tu@correo.com"
              value={contact}
              onChange={(e) => {
                setContact(e.target.value);
                if (formError) setFormError(null);
              }}
              aria-describedby={contactHintId}
              data-error={contactErrorId}
            />
            <FieldError id={contactErrorId}>
              Ingresa un correo electrónico válido en el formato tu@correo.com.
            </FieldError>
          </div>
        </div>

        {/* Notas opcionales */}
        <div className="flex flex-col gap-1.5">
          <label htmlFor={notesId} className="text-sm font-semibold text-ink-primary">
            ¿Algún perfume que ya te guste?{" "}
            <span className="text-xs font-normal text-ink-muted">(opcional)</span>
          </label>
          <span id={notesHintId} className="text-xs text-ink-muted">
            Menciona aromas o notas que disfrutes (ej: vainilla, oud suave, cítricos, rosa).
          </span>
          <Textarea
            id={notesId}
            name="notes"
            rows={3}
            placeholder="Ej: Me gustan los perfumes cálidos que duren mucho en la ropa…"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            aria-describedby={notesHintId}
          />
        </div>
      </fieldset>

      {formError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-[var(--radius-sm)] border border-error/50 bg-error-bg px-4 py-3 text-xs font-medium text-error sm:text-sm"
        >
          <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <span>{formError}</span>
        </div>
      )}

      <div className="flex flex-col gap-4 border-t border-border-subtle pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-ink-muted">
          Al enviar, revelaremos tus 2 mejores opciones del catálogo en menos de un segundo.
        </p>
        <Button type="submit" variant="primary" size="lg" className="w-full sm:w-auto">
          <Sparkles aria-hidden="true" className="size-4" />
          <span>Descubrir mis 2 fragancias</span>
          <ArrowRight aria-hidden="true" className="size-4" />
        </Button>
      </div>
    </form>
  );
}
