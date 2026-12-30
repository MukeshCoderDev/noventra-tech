"use client";

import { useId, type FormEvent, type ReactNode } from "react";
import { HONEYPOT_FIELD, IDEMPOTENCY_DAY_FIELD, IDEMPOTENCY_ID_FIELD, initialFormState, type FormState } from "@/lib/forms/types";

/* ------------------------------------------------------------------ */
/* Field wrapper                                                        */
/* ------------------------------------------------------------------ */

interface FieldProps {
  name: string;
  label: string;
  required?: boolean;
  error?: string;
  hint?: string;
  full?: boolean;
  className?: string;
  /** Hide the caption when the control carries its own visible label (checkbox consent rows). */
  hideLabel?: boolean;
  children: (args: { id: string; describedBy: string | undefined; invalid: boolean; required: boolean }) => ReactNode;
}

export function Field({ label, required, error, hint, full, className = "", hideLabel = false, children }: FieldProps) {
  const id = useId();
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  return (
    <div className={`flex flex-col gap-2 ${full ? "col-span-full" : ""} ${className}`}>
      {hideLabel ? null : (
        <label htmlFor={id} className="label-mono text-ink-2">
          {label}
          {required && (
            <span aria-hidden="true" className="text-accent">
              {" "}
              *
            </span>
          )}
        </label>
      )}
      {children({ id, describedBy: error ? errorId : hint ? hintId : undefined, invalid: Boolean(error), required: Boolean(required) })}
      {error ? (
        <p id={errorId} role="alert" className="m-0 text-[12.5px] leading-snug text-danger">
          {error}
        </p>
      ) : hint ? (
        <p id={hintId} className="m-0 font-mono text-[11.5px] leading-normal text-ink-3">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

interface ControlProps {
  id: string;
  name: string;
  describedBy?: string;
  invalid: boolean;
  /** Mirrors the schema: the form uses `noValidate`, so this informs assistive technology only. */
  required?: boolean;
  value?: string;
  onChange?: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void;
}

export function TextInput({ id, name, describedBy, invalid, required, value, onChange, type = "text", placeholder, autoComplete, maxLength }: ControlProps & { type?: string; placeholder?: string; autoComplete?: string; maxLength?: number }) {
  return <input id={id} name={name} type={type} value={value} onChange={onChange} placeholder={placeholder} autoComplete={autoComplete} maxLength={maxLength} aria-required={required || undefined} aria-invalid={invalid || undefined} aria-describedby={describedBy} className="control" />;
}

export function TextArea({ id, name, describedBy, invalid, required, value, onChange, placeholder, rows, maxLength }: ControlProps & { placeholder?: string; rows?: number; maxLength?: number }) {
  return <textarea id={id} name={name} rows={rows} value={value} onChange={onChange} placeholder={placeholder} maxLength={maxLength} aria-required={required || undefined} aria-invalid={invalid || undefined} aria-describedby={describedBy} className="control" />;
}

export function Select({ id, name, describedBy, invalid, required, value, onChange, children, blank }: ControlProps & { children: ReactNode; blank?: string }) {
  return (
    <select id={id} name={name} value={value} onChange={onChange} aria-required={required || undefined} aria-invalid={invalid || undefined} aria-describedby={describedBy} className="control">
      {blank !== undefined && <option value="">{blank}</option>}
      {children}
    </select>
  );
}

/* ------------------------------------------------------------------ */
/* Honeypot                                                             */
/* ------------------------------------------------------------------ */

/**
 * Hidden idempotency key. The inputs are uncontrolled and stamped once per form by
 * `stampIdempotencyKey` on submit, so a submission the visitor retries after an error
 * carries the same reference and the receiving webhook replays it instead of storing
 * a duplicate. With JavaScript disabled the fields stay empty and the server
 * generates a fresh reference instead.
 */
export function IdempotencyKey() {
  return (
    <>
      <input type="hidden" name={IDEMPOTENCY_ID_FIELD} defaultValue="" />
      <input type="hidden" name={IDEMPOTENCY_DAY_FIELD} defaultValue="" />
    </>
  );
}

/** Attach as the form's `onSubmit`: fills the hidden key on the first submit only. */
export function stampIdempotencyKey(event: FormEvent<HTMLFormElement>) {
  const form = event.currentTarget;
  const id = form.elements.namedItem(IDEMPOTENCY_ID_FIELD);
  const day = form.elements.namedItem(IDEMPOTENCY_DAY_FIELD);
  if (id instanceof HTMLInputElement && day instanceof HTMLInputElement && id.value === "") {
    id.value = crypto.randomUUID();
    day.value = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  }
}

/** Invisible to people, visible to naive bots. Must stay empty. */
export function Honeypot() {
  return (
    <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
      <label htmlFor={HONEYPOT_FIELD}>Company website</label>
      <input id={HONEYPOT_FIELD} name={HONEYPOT_FIELD} type="text" tabIndex={-1} autoComplete="off" />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Status banners                                                       */
/* ------------------------------------------------------------------ */

export function SuccessBanner({ state, onReset }: { state: FormState; onReset?: () => void }) {
  return (
    <div role="status" aria-live="polite" className="border-l-2 border-accent py-1.5 pl-5">
      <p className="m-0 text-[15px] leading-relaxed text-ink">{state.message}</p>
      {state.reference && (
        <p className="m-0 mt-2 font-mono text-[11.5px] text-ink-3">
          Reference <b className="font-medium text-accent">{state.reference}</b>
        </p>
      )}
      {onReset && (
        <button type="button" onClick={onReset} className="mt-4 cursor-pointer border-b border-rule-2 pb-1 text-[13px] font-medium text-ink hover:border-accent hover:text-accent">
          Send another
        </button>
      )}
    </div>
  );
}

export function ErrorBanner({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <div role="alert" className="col-span-full border-l-2 border-danger py-1.5 pl-5 text-[14px] text-danger">
      {message}
    </div>
  );
}

export const emptyState = initialFormState;
