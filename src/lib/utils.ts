import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Merges conditional class names with Tailwind CSS v4 conflict resolution.
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/**
 * Builds a clean WhatsApp deep link (`https://wa.me/...`) by stripping
 * non-numeric formatting characters from the phone number and encoding the message.
 */
export function buildWhatsAppUrl(phone: string, message: string): string {
  const cleanPhone = phone.replace(/\D/g, "");
  const encodedMessage = encodeURIComponent(message.trim());
  return `https://wa.me/${cleanPhone}?text=${encodedMessage}`;
}

type ValidatableControl = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

const CONTROL_SELECTOR = "input, select, textarea";
const ANNOUNCER_ATTR = "data-pupilo-live-announcer";

let announceTimer: ReturnType<typeof setTimeout> | undefined;
let announcedField: ValidatableControl | null = null;

function isValidatableControl(target: EventTarget | null): target is ValidatableControl {
  return (
    target instanceof HTMLInputElement ||
    target instanceof HTMLSelectElement ||
    target instanceof HTMLTextAreaElement
  );
}

function getOrCreateAnnouncer(): HTMLElement | null {
  if (typeof document === "undefined" || !document.body) return null;

  const existing = document.body.querySelector<HTMLElement>(`[${ANNOUNCER_ATTR}="true"]`);
  if (existing) return existing;

  const announcer = document.createElement("div");
  announcer.setAttribute("aria-live", "polite");
  announcer.setAttribute("aria-atomic", "true");
  announcer.setAttribute(ANNOUNCER_ATTR, "true");
  announcer.classList.add("visually-hidden");
  document.body.append(announcer);
  return announcer;
}

/**
 * Extracts text as a screen reader announces it: strips aria-hidden nodes
 * and expands [role="img"][aria-label] icons into readable prefixes.
 */
function spokenText(node: HTMLElement): string {
  const copy = node.cloneNode(true) as HTMLElement;
  copy.querySelectorAll('[aria-hidden="true"]').forEach((n) => n.remove());
  copy.querySelectorAll<HTMLElement>('[role="img"][aria-label]').forEach((n) => {
    const label = n.getAttribute("aria-label") ?? "";
    n.replaceWith(`${label}: `);
  });
  return (copy.textContent ?? "").replace(/\s+/g, " ").trim();
}

/**
 * Dynamically adds or removes the error message id (`data-error`) inside
 * `aria-describedby` only while the field is visually invalid, preserving hints.
 */
function linkError(el: ValidatableControl, shown: boolean): void {
  const errorId = el.dataset.error;
  if (!errorId) return;

  const ids = (el.getAttribute("aria-describedby") ?? "")
    .split(/\s+/)
    .filter((id) => id.length > 0 && id !== errorId);

  if (shown) {
    ids.push(errorId);
  }

  if (ids.length > 0) {
    el.setAttribute("aria-describedby", ids.join(" "));
  } else {
    el.removeAttribute("aria-describedby");
  }
}

function announceError(el: ValidatableControl): void {
  const errorId = el.dataset.error;
  if (!errorId) return;

  const errorEl = document.getElementById(errorId);
  const announcer = getOrCreateAnnouncer();
  if (!errorEl || !announcer) return;

  const labelEl = el.labels?.[0];
  const labelPrefix = labelEl ? `${spokenText(labelEl)}: ` : "";

  if (announceTimer !== undefined) {
    clearTimeout(announceTimer);
  }
  announcer.textContent = "";
  announcedField = el;

  // Delay slightly so screen readers finish announcing the newly focused control first.
  announceTimer = setTimeout(() => {
    announcer.textContent = `${labelPrefix}${spokenText(errorEl)}`;
  }, 500);
}

/**
 * Synchronizes native CSS `:user-invalid` (with a WeakMap fallback for older
 * engines) to `aria-invalid`, dynamic `aria-describedby` via `data-error`,
 * and a single document-wide `aria-live="polite"` announcer region.
 *
 * Returns a teardown callback to remove all listeners cleanly.
 */
export function attachUserInvalidAriaSync(form: HTMLFormElement): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }

  const supportsUserInvalid =
    typeof CSS !== "undefined" &&
    typeof CSS.supports === "function" &&
    CSS.supports("selector(:user-invalid)");

  const flagged = new WeakSet<ValidatableControl>();
  const announced = new WeakSet<ValidatableControl>();
  const fallbackDirty = new WeakMap<
    ValidatableControl,
    { hasInteracted: boolean; hasBlurred: boolean }
  >();

  getOrCreateAnnouncer();

  const applyAriaState = (el: ValidatableControl, isInvalid: boolean, shouldAnnounce: boolean) => {
    if (isInvalid) {
      if (shouldAnnounce && !announced.has(el)) {
        announceError(el);
        announced.add(el);
      }
      el.setAttribute("aria-invalid", "true");
      linkError(el, true);
      flagged.add(el);
    } else if (flagged.has(el) || el.getAttribute("aria-invalid") !== "true") {
      el.setAttribute("aria-invalid", "false");
      linkError(el, false);
      flagged.delete(el);
      announced.delete(el);

      if (announcedField === el) {
        if (announceTimer !== undefined) {
          clearTimeout(announceTimer);
        }
        const announcer = getOrCreateAnnouncer();
        if (announcer) announcer.textContent = "";
        announcedField = null;
      }
    }
  };

  const syncAria = (el: EventTarget | null, shouldAnnounce = false): void => {
    if (!isValidatableControl(el)) return;

    if (supportsUserInvalid) {
      const invalid = el.matches(":user-invalid");
      applyAriaState(el, invalid, shouldAnnounce);
      return;
    }

    const state = fallbackDirty.get(el);
    if (!state || (!state.hasBlurred && !state.hasInteracted)) {
      if (!el.hasAttribute("aria-invalid")) {
        el.setAttribute("aria-invalid", "false");
      }
      return;
    }

    const isValid = el.validity.valid;
    el.classList.toggle("user-invalid-fallback", !isValid);
    el.classList.toggle("user-valid-fallback", isValid);
    applyAriaState(el, !isValid, shouldAnnounce);
  };

  // Initialize every field to aria-invalid="false" so Safari/Firefox do not
  // announce untouched required fields as invalid on initial page load.
  form.querySelectorAll<ValidatableControl>(CONTROL_SELECTOR).forEach((el) => {
    syncAria(el, false);
  });

  const onBlur = (event: Event) => {
    const target = event.target;
    if (!isValidatableControl(target)) return;

    if (!supportsUserInvalid) {
      const state = fallbackDirty.get(target) ?? { hasInteracted: false, hasBlurred: false };
      state.hasBlurred = true;
      fallbackDirty.set(target, state);
      if (state.hasInteracted) {
        syncAria(target, true);
      }
      return;
    }

    syncAria(target, true);
  };

  const onInput = (event: Event) => {
    const target = event.target;
    if (!isValidatableControl(target)) return;

    if (!supportsUserInvalid) {
      const state = fallbackDirty.get(target) ?? { hasInteracted: false, hasBlurred: false };
      state.hasInteracted = true;
      fallbackDirty.set(target, state);
      if (state.hasBlurred) {
        syncAria(target, false);
      }
      return;
    }

    if (target.hasAttribute("aria-invalid")) {
      syncAria(target, false);
    }
  };

  const onChange = (event: Event) => {
    const target = event.target;
    if (!isValidatableControl(target)) return;

    if (!supportsUserInvalid) {
      const state = fallbackDirty.get(target) ?? { hasInteracted: false, hasBlurred: false };
      state.hasInteracted = true;
      fallbackDirty.set(target, state);
      if (state.hasBlurred) {
        syncAria(target, true);
      }
      return;
    }

    syncAria(target, true);
  };

  const onInvalid = (event: Event) => {
    const target = event.target;
    if (!isValidatableControl(target)) return;

    if (!supportsUserInvalid) {
      fallbackDirty.set(target, { hasInteracted: true, hasBlurred: true });
    }

    // Focus moves to the first invalid control on failed submit, so do not double-announce.
    announced.add(target);
    syncAria(target, false);
  };

  const onReset = () => {
    setTimeout(() => {
      form.querySelectorAll<ValidatableControl>(CONTROL_SELECTOR).forEach((el) => {
        fallbackDirty.delete(el);
        el.classList.remove("user-invalid-fallback", "user-valid-fallback");
        flagged.delete(el);
        announced.delete(el);
        el.setAttribute("aria-invalid", "false");
        linkError(el, false);
      });
    }, 0);
  };

  form.addEventListener("blur", onBlur, true);
  form.addEventListener("input", onInput);
  form.addEventListener("change", onChange, true);
  form.addEventListener("invalid", onInvalid, true);
  form.addEventListener("reset", onReset, true);

  return () => {
    form.removeEventListener("blur", onBlur, true);
    form.removeEventListener("input", onInput);
    form.removeEventListener("change", onChange, true);
    form.removeEventListener("invalid", onInvalid, true);
    form.removeEventListener("reset", onReset, true);
  };
}
