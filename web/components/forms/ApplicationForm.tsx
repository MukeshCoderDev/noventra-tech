"use client";

import Link from "next/link";
import { applicationSchema, uploadAccept, uploadLimits, validateUpload } from "@/lib/validation";
import { submitApplication } from "@/lib/forms/actions";
import { roles, workTypeLabel } from "@/content/careers";
import { stringsOf, useValidatedAction } from "./useValidatedAction";
import { useFormValues } from "./useFormValues";
import { Field, TextInput, Select, TextArea, Honeypot, IdempotencyKey, stampIdempotencyKey, SuccessBanner, ErrorBanner } from "./Field";
import { ButtonButton } from "@/components/ui/Buttons";

interface ApplicationFormProps {
  /** Preselected role slug; "open" or undefined for an open application. */
  role?: string;
}

export function ApplicationForm({ role }: ApplicationFormProps) {
  const [state, action, pending] = useValidatedAction((fd) => {
    const file = fd.get("cv");
    if (file instanceof File && file.size > 0) {
      const verdict = validateUpload(file);
      if (!verdict.ok) return { success: false, fieldErrors: { cv: verdict.error } } as const;
    }
    return applicationSchema.safeParse(stringsOf(fd));
  }, submitApplication);
  const defaultRole = role && roles.some((r) => r.slug === role) ? role : "open";
  const { bind, bindCheckbox } = useFormValues({ role: defaultRole });
  const err = (k: string) => state.fieldErrors[k];

  if (state.status === "success") {
    return <SuccessBanner state={state} />;
  }

  return (
    <form action={action} onSubmit={stampIdempotencyKey} noValidate className="relative grid grid-cols-1 gap-x-6 gap-y-7 md:grid-cols-2">
      <Honeypot />
      <IdempotencyKey />
      <ErrorBanner message={state.status === "error" && Object.keys(state.fieldErrors).length === 0 ? state.message : null} />

      <Field name="role" label="Role" required error={err("role")} full>
        {(p) => (
          <Select {...p} name="role" {...bind("role")}>
            {roles.map((r) => (
              <option key={r.slug} value={r.slug}>
                {r.title} — {workTypeLabel(r.workType)}
              </option>
            ))}
            <option value="open">Open application (no specific role)</option>
          </Select>
        )}
      </Field>
      <Field name="firstName" label="First name" required error={err("firstName")}>
        {(p) => <TextInput {...p} name="firstName" autoComplete="given-name" maxLength={60} {...bind("firstName")} />}
      </Field>
      <Field name="lastName" label="Last name" required error={err("lastName")}>
        {(p) => <TextInput {...p} name="lastName" autoComplete="family-name" maxLength={60} {...bind("lastName")} />}
      </Field>
      <Field name="email" label="Email" required error={err("email")}>
        {(p) => <TextInput {...p} name="email" type="email" autoComplete="email" maxLength={254} {...bind("email")} />}
      </Field>
      <Field name="phone" label="Phone (optional)" error={err("phone")}>
        {(p) => <TextInput {...p} name="phone" type="tel" autoComplete="tel" maxLength={40} {...bind("phone")} />}
      </Field>
      <Field name="country" label="Country" required error={err("country")}>
        {(p) => <TextInput {...p} name="country" autoComplete="country-name" maxLength={80} {...bind("country")} />}
      </Field>
      <Field name="timezone" label="Time zone (optional)" error={err("timezone")} hint="e.g. UTC+5:45">
        {(p) => <TextInput {...p} name="timezone" maxLength={60} {...bind("timezone")} />}
      </Field>
      <Field name="profileUrl" label="LinkedIn or portfolio (optional)" error={err("profileUrl")} full>
        {(p) => <TextInput {...p} name="profileUrl" type="url" placeholder="https://" maxLength={500} {...bind("profileUrl")} />}
      </Field>
      <Field name="coverNote" label="Cover note" required error={err("coverNote")} full hint="What you would bring to the role, and the work you are most interested in (80 characters minimum).">
        {(p) => <TextArea {...p} name="coverNote" rows={7} maxLength={4000} {...bind("coverNote")} />}
      </Field>
      <Field name="cv" label="Résumé" required error={err("cv")} full hint={`PDF, DOC or DOCX up to ${uploadLimits.maxMb} MB.`}>
        {({ id, describedBy, invalid }) => (
          <input
            id={id}
            name="cv"
            type="file"
            accept={uploadAccept}
            required
            aria-invalid={invalid || undefined}
            aria-describedby={describedBy}
            className="block w-full cursor-pointer file:mr-4 file:cursor-pointer file:rounded-2 file:border-0 file:bg-ink file:px-4 file:py-2 file:font-sans file:text-[13px] file:font-medium file:text-paper file:transition-colors hover:file:bg-accent"
          />
        )}
      </Field>

      <Field name="consent" label="Privacy" required hideLabel error={err("consent")} full className="col-span-full">
        {({ id, describedBy, invalid, required }) => (
          <label htmlFor={id} className="flex cursor-pointer items-start gap-3 text-[13.5px] leading-relaxed text-ink-2">
            <input id={id} name="consent" type="checkbox" aria-required={required || undefined} aria-invalid={invalid || undefined} aria-describedby={describedBy} className="mt-1 h-4 w-4 shrink-0 accent-[var(--accent)]" {...bindCheckbox("consent")} />
            <span>
              I have read the{" "}
              <Link href="/legal/privacy" className="underline decoration-rule-2 underline-offset-4 hover:text-accent">
                privacy policy
              </Link>{" "}
              and agree that Noventra may process this application, including the uploaded résumé.
            </span>
          </label>
        )}
      </Field>

      <div className="col-span-full mt-2 flex flex-wrap items-center gap-6">
        <ButtonButton type="submit" disabled={pending} noArrow={pending}>
          {pending ? "Submitting…" : "Submit application"}
        </ButtonButton>
        <span className="max-w-[460px] font-mono text-[11.5px] leading-relaxed text-ink-3">We review every application. Unsuccessful applications are deleted after 12 months unless you ask us to keep them on file.</span>
      </div>
    </form>
  );
}
