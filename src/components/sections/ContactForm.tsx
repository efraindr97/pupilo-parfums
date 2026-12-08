import * as React from "react";
import {
  Send,
  CheckCircle2,
  AlertCircle,
  RotateCcw,
} from "lucide-react";
import { SITE_CONFIG } from "@/data/site";
import { attachUserInvalidAriaSync, buildWhatsAppUrl } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { WhatsAppIcon } from "@/components/ui/icons";
import { Input, Select, Textarea, FieldError } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";

const CONTACT_REASONS = [
  "Consultar disponibilidad de un perfume",
  "Asesoría para elegir aroma",
  "Pedido para regalo",
  "Pedido al por mayor / eventos",
  "Otra consulta",
] as const;

type ContactStatus = "idle" | "submitting" | "success";

interface SubmittedInquiry {
  name: string;
  email: string;
  reason: string;
  message: string;
}

export function ContactForm() {
  const uid = React.useId();
  const formRef = React.useRef<HTMLFormElement>(null);
  const successHeadingRef = React.useRef<HTMLHeadingElement>(null);
  const timerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const [status, setStatus] = React.useState<ContactStatus>("idle");
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [reason, setReason] = React.useState("");
  const [message, setMessage] = React.useState("");
  const [submitError, setSubmitError] = React.useState<string | null>(null);
  const [submitted, setSubmitted] = React.useState<SubmittedInquiry | null>(null);

  React.useEffect(() => {
    const form = formRef.current;
    if (!form || status !== "idle") return;
    return attachUserInvalidAriaSync(form);
  }, [status]);

  React.useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  React.useEffect(() => {
    if (status === "success") {
      successHeadingRef.current?.focus();
    }
  }, [status]);

  const nameId = `${uid}-name`;
  const nameHintId = `${uid}-name-hint`;
  const nameErrorId = `${uid}-name-error`;

  const emailId = `${uid}-email`;
  const emailHintId = `${uid}-email-hint`;
  const emailErrorId = `${uid}-email-error`;

  const reasonId = `${uid}-reason`;
  const reasonHintId = `${uid}-reason-hint`;
  const reasonErrorId = `${uid}-reason-error`;

  const messageId = `${uid}-message`;
  const messageHintId = `${uid}-message-hint`;
  const messageErrorId = `${uid}-message-error`;

  const buildInquiryWhatsAppHref = (data: {
    name: string;
    email: string;
    reason: string;
    message: string;
  }) => {
    const parts = [
      data.name.trim()
        ? `Hola Pupilo Parfums, soy ${data.name.trim()}.`
        : "Hola Pupilo Parfums, tengo una consulta:",
      data.reason ? `Motivo: ${data.reason}.` : null,
      data.message.trim()
        ? `Mensaje: ${data.message.trim()}`
        : "Me gustaría recibir atención personalizada sobre el catálogo.",
      data.email.trim() ? `(Mi correo: ${data.email.trim()})` : null,
    ].filter((part): part is string => part !== null);

    return buildWhatsAppUrl(SITE_CONFIG.whatsappPhone, parts.join("\n"));
  };

  const handleInvalidCapture = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = formRef.current;
    if (!form) return;

    const firstInvalid = form.querySelector<HTMLElement>(":invalid");
    if (firstInvalid && event.target === firstInvalid) {
      firstInvalid.focus();
    }
    setSubmitError(
      "Algunos campos necesitan tu atención. Revisa los mensajes marcados para continuar.",
    );
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitError(null);

    const payload: SubmittedInquiry = {
      name: name.trim(),
      email: email.trim(),
      reason,
      message: message.trim(),
    };

    setStatus("submitting");

    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
    }

    timerRef.current = setTimeout(() => {
      setSubmitted(payload);
      setStatus("success");
      timerRef.current = null;
    }, 550);
  };

  const handleReset = () => {
    setName("");
    setEmail("");
    setReason("");
    setMessage("");
    setSubmitError(null);
    setSubmitted(null);
    setStatus("idle");
  };

  if (status === "success" && submitted) {
    return (
      <section
        aria-labelledby={`${uid}-success-heading`}
        className="space-y-6 border-t border-gold-border/50 pt-6 sm:pt-8"
      >
        <div className="space-y-2.5">
          <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-gold">
            <CheckCircle2 aria-hidden="true" className="size-3.5" />
            <span>Consulta registrada</span>
          </p>
          <h2
            id={`${uid}-success-heading`}
            ref={successHeadingRef}
            tabIndex={-1}
            className="font-display text-2xl font-semibold tracking-[0.04em] text-ink-primary outline-none"
          >
            Gracias, {submitted.name}. Recibimos tu mensaje.
          </h2>
          <p className="text-sm leading-relaxed text-ink-secondary">
            Te responderemos a <strong className="text-ink-primary">{submitted.email}</strong> lo
            antes posible. Si deseas confirmación inmediata de stock o precio, abre este mismo
            mensaje en nuestro WhatsApp de Ventas.
          </p>
        </div>

        <dl className="space-y-3.5 border-y border-border-subtle py-5 text-sm">
          <div className="flex flex-col gap-0.5 sm:flex-row sm:justify-between">
            <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-muted">
              Motivo
            </dt>
            <dd className="font-medium text-ink-primary">{submitted.reason}</dd>
          </div>
          <div className="border-t border-border-subtle pt-3.5">
            <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-muted">
              Tu mensaje
            </dt>
            <dd className="mt-1 whitespace-pre-line leading-relaxed text-ink-secondary">
              {submitted.message}
            </dd>
          </div>
        </dl>

        <div className="flex flex-col gap-3 sm:flex-row">
          <Button
            href={buildInquiryWhatsAppHref(submitted)}
            target="_blank"
            rel="noopener noreferrer"
            variant="whatsapp"
            size="lg"
            className="flex-1"
          >
            <WhatsAppIcon />
            <span>Abrir este mensaje en WhatsApp</span>
          </Button>
          <Button type="button" variant="outline" size="lg" onClick={handleReset}>
            <RotateCcw aria-hidden="true" className="size-4" />
            <span>Enviar otra consulta</span>
          </Button>
        </div>
      </section>
    );
  }

  const directWhatsAppHref = buildInquiryWhatsAppHref({ name, email, reason, message });
  const isSubmitting = status === "submitting";

  return (
    <div className="border-t border-gold-border/50 pt-6 sm:pt-8">
      <div className="mb-6 space-y-1.5 border-b border-border-subtle pb-5">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">
          Formulario de Consulta P2P
        </p>
        <h2 className="font-display text-xl font-semibold tracking-[0.04em] text-ink-primary sm:text-2xl">
          Escríbenos directamente
        </h2>
        <p className="text-sm text-ink-secondary">
          Consulta stock, solicita una recomendación o coordina un pedido especial para regalo.
        </p>
      </div>

      {isSubmitting ? (
        <div
          role="status"
          aria-live="polite"
          className="space-y-6 py-2"
        >
          <p className="text-sm font-medium text-gold">
            Preparando y enviando tu consulta…
          </p>
          <div className="space-y-4 border-y border-border-subtle py-5">
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-7 w-3/4" />
            <div className="space-y-2 pt-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
            </div>
          </div>
          <div className="flex justify-end">
            <Button type="button" variant="primary" size="lg" disabled>
              <Send aria-hidden="true" className="size-4" />
              <span>Enviando consulta…</span>
            </Button>
          </div>
        </div>
      ) : (
        <form
          ref={formRef}
          onSubmit={handleSubmit}
          onInvalidCapture={handleInvalidCapture}
          aria-label="Formulario de contacto de Pupilo Parfums"
          className="space-y-6"
        >
          <div className="grid gap-5 sm:grid-cols-2">
            {/* Nombre */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor={nameId} className="text-sm font-semibold text-ink-primary">
                Nombre completo <span className="text-gold" aria-hidden="true">*</span>
              </label>
              <span id={nameHintId} className="text-xs text-ink-muted">
                Cómo prefieres que te llamemos al responderte.
              </span>
              <Input
                id={nameId}
                name="name"
                type="text"
                required
                minLength={2}
                autoComplete="name"
                placeholder="Ej: Alejandro Vega"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (submitError) setSubmitError(null);
                }}
                aria-describedby={nameHintId}
                data-error={nameErrorId}
              />
              <FieldError id={nameErrorId}>
                Indícanos tu nombre (mínimo 2 caracteres).
              </FieldError>
            </div>

            {/* Correo electrónico */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor={emailId} className="text-sm font-semibold text-ink-primary">
                Correo electrónico <span className="text-gold" aria-hidden="true">*</span>
              </label>
              <span id={emailHintId} className="text-xs text-ink-muted">
                Formato: tu@correo.com
              </span>
              <Input
                id={emailId}
                name="email"
                type="email"
                required
                autoComplete="email"
                placeholder="tu@correo.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (submitError) setSubmitError(null);
                }}
                aria-describedby={emailHintId}
                data-error={emailErrorId}
              />
              <FieldError id={emailErrorId}>
                Ingresa un correo electrónico válido en el formato tu@correo.com.
              </FieldError>
            </div>
          </div>

          {/* Motivo (Select wrapper needs :has(...) so FieldError reveals after wrapped <select>) */}
          <div className="flex flex-col gap-1.5 [&:has(select:is(:user-invalid,.user-invalid-fallback))_.field-error-msg]:flex [&:has(select:is(:user-invalid,.user-invalid-fallback))_.field-error-msg]:items-start [&:has(select:is(:user-invalid,.user-invalid-fallback))_.field-error-msg]:gap-2">
            <label htmlFor={reasonId} className="text-sm font-semibold text-ink-primary">
              Motivo de tu consulta <span className="text-gold" aria-hidden="true">*</span>
            </label>
            <span id={reasonHintId} className="text-xs text-ink-muted">
              Elige la opción que mejor describa cómo podemos ayudarte.
            </span>
            <Select
              id={reasonId}
              name="reason"
              required
              value={reason}
              onChange={(e) => {
                setReason(e.target.value);
                if (submitError) setSubmitError(null);
              }}
              aria-describedby={reasonHintId}
              data-error={reasonErrorId}
            >
              <option value="" disabled>
                Selecciona un motivo…
              </option>
              {CONTACT_REASONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </Select>
            <FieldError id={reasonErrorId}>
              Selecciona un motivo de la lista para dirigir tu consulta.
            </FieldError>
          </div>

          {/* Mensaje */}
          <div className="flex flex-col gap-1.5">
            <div className="flex items-baseline justify-between gap-2">
              <label htmlFor={messageId} className="text-sm font-semibold text-ink-primary">
                Tu mensaje <span className="text-gold" aria-hidden="true">*</span>
              </label>
              <span className="text-[0.72rem] tabular-nums text-ink-muted" aria-hidden="true">
                {message.trim().length}/10 mín.
              </span>
            </div>
            <span id={messageHintId} className="text-xs text-ink-muted">
              Cuéntanos qué perfume te interesa, ocasión o pregunta (mínimo 10 caracteres).
            </span>
            <Textarea
              id={messageId}
              name="message"
              required
              minLength={10}
              rows={4}
              placeholder="Ej: Hola, quisiera consultar disponibilidad y tiempo de entrega de Oud Al-Pupilo 100 ml…"
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                if (submitError) setSubmitError(null);
              }}
              aria-describedby={messageHintId}
              data-error={messageErrorId}
            />
            <FieldError id={messageErrorId}>
              Escribe un mensaje de al menos 10 caracteres para poder ayudarte mejor.
            </FieldError>
          </div>

          {submitError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-[var(--radius-sm)] border border-error/50 bg-error-bg px-4 py-3 text-xs font-medium text-error sm:text-sm"
            >
              <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
              <span>{submitError}</span>
            </div>
          )}

          <div className="flex flex-col gap-3 border-t border-border-subtle pt-6 sm:flex-row sm:items-center">
            <Button type="submit" variant="primary" size="lg" className="sm:flex-1">
              <Send aria-hidden="true" className="size-4" />
              <span>Enviar consulta</span>
            </Button>
            <Button
              href={directWhatsAppHref}
              target="_blank"
              rel="noopener noreferrer"
              variant="whatsapp"
              size="lg"
              className="sm:flex-1"
            >
              <WhatsAppIcon />
              <span>Enviar directo por WhatsApp</span>
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
