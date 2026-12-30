"use client";

import { useActionState } from "react";
import type { z } from "zod";
import { fieldErrorsOf } from "@/lib/validation";
import type { FormState } from "@/lib/forms/types";
import { initialFormState } from "@/lib/forms/types";

type ServerAction = (prev: FormState, formData: FormData) => Promise<FormState>;
type ParseOutcome =
  | { success: true }
  | { success: false; error: z.ZodError }
  /** For checks that are not schema rules, such as the size of an attached file. */
  | { success: false; fieldErrors: Record<string, string> };
type Validator = (formData: FormData) => ParseOutcome;

/**
 * `useActionState` bound to a zod schema: invalid input is reported instantly
 * on the client; valid input is forwarded to the server action, which validates
 * again (the server is authoritative — client checks are a convenience only).
 */
export function useValidatedAction(validate: Validator, action: ServerAction) {
  const wrapped = async (prev: FormState, formData: FormData): Promise<FormState> => {
    const result = validate(formData);
    if (!result.success) {
      // Checked before anything is uploaded, so an oversized résumé never leaves the visitor's browser.
      const fieldErrors = "fieldErrors" in result ? result.fieldErrors : fieldErrorsOf(result.error);
      return { status: "error", fieldErrors, message: "Please correct the highlighted fields.", reference: null };
    }
    return action(prev, formData);
  };
  return useActionState(wrapped, initialFormState);
}

/** String fields of a FormData for schema validation (files are validated server-side). */
export function stringsOf(formData: FormData): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [key, value] of formData.entries()) {
    if (typeof value === "string") out[key] = value;
  }
  return out;
}
