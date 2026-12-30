"use server";

/**
 * Form server actions. Each is a thin binding of `processSubmission` to a
 * schema, consumed client-side through `useActionState`.
 */
import { headers } from "next/headers";
import { contactSchema, networkSchema, applicationSchema } from "@/lib/validation";
import { processSubmission } from "./server";
import type { FormState } from "./types";

export async function submitContact(_prev: FormState, formData: FormData): Promise<FormState> {
  return processSubmission({
    kind: "contact",
    schema: contactSchema,
    formData,
    requestHeaders: await headers(),
    successMessage: "Thank you. Your enquiry has reached our AI data and evaluation leads, who will reply within two working days.",
  });
}

export async function submitNetwork(_prev: FormState, formData: FormData): Promise<FormState> {
  return processSubmission({
    kind: "network",
    schema: networkSchema,
    formData,
    requestHeaders: await headers(),
    successMessage: "Thank you. Our contributor team has received your expression of interest and will explain the assessment and calibration process by email.",
  });
}

export async function submitApplication(_prev: FormState, formData: FormData): Promise<FormState> {
  return processSubmission({
    kind: "application",
    schema: applicationSchema,
    formData,
    requestHeaders: await headers(),
    fileField: "cv",
    fileRequired: true,
    successMessage: "Thank you. Your application has been received. We review every application and will reply with a decision or a next step.",
  });
}
