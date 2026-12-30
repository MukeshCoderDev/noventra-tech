"use client";

import Link from "next/link";
import { networkSchema, expertiseAreas } from "@/lib/validation";
import { submitNetwork } from "@/lib/forms/actions";
import { stringsOf, useValidatedAction } from "./useValidatedAction";
import { useFormValues } from "./useFormValues";
import { Field, TextInput, Select, TextArea, Honeypot, IdempotencyKey, stampIdempotencyKey, SuccessBanner, ErrorBanner } from "./Field";
import { ButtonButton } from "@/components/ui/Buttons";

export function NetworkForm() {
  const [state, action, pending] = useValidatedAction((fd) => networkSchema.safeParse(stringsOf(fd)), submitNetwork);
  // No default area: a preselected answer would be submitted by everyone who skips the question.
  const { bind, bindCheckbox } = useFormValues({});
  const err = (k: string) => state.fieldErrors[k];

  if (state.status === "success") {
    return <SuccessBanner state={state} />;
  }

  return (
    <form action={action} onSubmit={stampIdempotencyKey} noValidate className="relative grid grid-cols-1 gap-x-6 gap-y-7 md:grid-cols-2">
      <Honeypot />
      <IdempotencyKey />
      <ErrorBanner message={state.status === "error" && Object.keys(state.fieldErrors).length === 0 ? state.message : null} />

      <Field name="name" label="Full name" required error={err("name")}>
        {(p) => <TextInput {...p} name="name" autoComplete="name" maxLength={100} {...bind("name")} />}
      </Field>
      <Field name="email" label="Email" required error={err("email")}>
        {(p) => <TextInput {...p} name="email" type="email" autoComplete="email" maxLength={254} {...bind("email")} />}
      </Field>
      <Field name="expertise" label="Area of expertise" required error={err("expertise")}>
        {(p) => (
          <Select {...p} name="expertise" blank="Choose your area of expertise" {...bind("expertise")}>
            {expertiseAreas.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </Select>
        )}
      </Field>
      <Field name="languages" label="Working languages" error={err("languages")}>
        {(p) => <TextInput {...p} name="languages" placeholder="e.g. Nepali, English" maxLength={120} {...bind("languages")} />}
      </Field>
      <Field name="experience" label="Briefly describe your experience" required error={err("experience")} full>
        {(p) => <TextArea {...p} name="experience" rows={6} maxLength={3000} {...bind("experience")} />}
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
              and agree that Noventra may use these details to assess my application to the network.
            </span>
          </label>
        )}
      </Field>

      <div className="col-span-full mt-2 flex flex-wrap items-center gap-6">
        <ButtonButton type="submit" disabled={pending} noArrow={pending}>
          {pending ? "Sending…" : "Send expression of interest"}
        </ButtonButton>
        <span className="max-w-[420px] font-mono text-[11.5px] leading-relaxed text-ink-3">Our contributor team reviews every expression of interest and explains the assessment and calibration process before anything is agreed.</span>
      </div>
    </form>
  );
}
