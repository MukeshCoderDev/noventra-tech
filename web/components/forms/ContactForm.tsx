"use client";

import Link from "next/link";
import { contactSchema, contactTopics, contactTopicLabels } from "@/lib/validation";
import { submitContact } from "@/lib/forms/actions";
import { services } from "@/content/services";
import { stringsOf, useValidatedAction } from "./useValidatedAction";
import { useFormValues, useSearchParam } from "./useFormValues";
import { Field, TextInput, Select, TextArea, Honeypot, IdempotencyKey, stampIdempotencyKey, SuccessBanner, ErrorBanner } from "./Field";
import { ButtonButton } from "@/components/ui/Buttons";

export function ContactForm({ defaultService = "" }: { defaultService?: string }) {
  const [state, action, pending] = useValidatedAction((fd) => contactSchema.safeParse(stringsOf(fd)), submitContact);
  const { bind, bindCheckbox } = useFormValues({ topic: "service", service: defaultService });
  // Service pages link here with `?service=<slug>`; apply it until the visitor chooses otherwise.
  const fromUrl = useSearchParam("service");
  const preselected = services.some((s) => s.slug === fromUrl) ? fromUrl : "";
  const serviceValue = bind("service").value || preselected;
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
      <Field name="email" label="Work email" required error={err("email")}>
        {(p) => <TextInput {...p} name="email" type="email" autoComplete="email" maxLength={254} {...bind("email")} />}
      </Field>
      <Field name="company" label="Company" error={err("company")}>
        {(p) => <TextInput {...p} name="company" autoComplete="organization" maxLength={120} {...bind("company")} />}
      </Field>
      <Field name="topic" label="Topic" required error={err("topic")}>
        {(p) => (
          <Select {...p} name="topic" {...bind("topic")}>
            {contactTopics.map((t) => (
              <option key={t} value={t}>
                {contactTopicLabels[t]}
              </option>
            ))}
          </Select>
        )}
      </Field>
      <Field name="service" label="Service of interest" error={err("service")} full>
        {(p) => (
          <Select {...p} name="service" value={serviceValue} onChange={bind("service").onChange} blank="Not sure yet — start with the problem">
            {services.map((s) => (
              <option key={s.slug} value={s.slug}>
                {s.number} · {s.title}
              </option>
            ))}
          </Select>
        )}
      </Field>
      <Field name="goals" label="Project goals" required error={err("goals")} full hint="Modality, languages, quality criteria, intended use, timeline">
        {(p) => <TextArea {...p} name="goals" rows={6} maxLength={4000} {...bind("goals")} />}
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
              and agree that Noventra may use these details to respond to my enquiry.
            </span>
          </label>
        )}
      </Field>

      <div className="col-span-full mt-2 flex flex-wrap items-center gap-6">
        <ButtonButton type="submit" disabled={pending} noArrow={pending}>
          {pending ? "Sending…" : "Send enquiry"}
        </ButtonButton>
        <span className="max-w-[420px] font-mono text-[11.5px] leading-relaxed text-ink-3">Your enquiry reaches our AI data and evaluation leads. We reply within two working days.</span>
      </div>
    </form>
  );
}
