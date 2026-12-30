/** Hidden field name — real users never fill it; bots often do. Shared by client and server. */
export const HONEYPOT_FIELD = "company_website";

/**
 * Hidden fields generated when a form loads (see `IdempotencyKey`). They let the server
 * derive a stable reference, so a submission the visitor retries after an error keeps
 * the same id and the receiving webhook replays it instead of storing a duplicate.
 */
export const IDEMPOTENCY_ID_FIELD = "submissionId";
export const IDEMPOTENCY_DAY_FIELD = "submissionDay";
export const IDEMPOTENCY_FIELDS = [IDEMPOTENCY_ID_FIELD, IDEMPOTENCY_DAY_FIELD] as const;

/** Shared shape returned by every form server action (consumed by `useActionState`). */
export type FieldErrors = Record<string, string>;

export type FormStatus = "idle" | "success" | "error";

export interface FormState {
  status: FormStatus;
  fieldErrors: FieldErrors;
  /** Human-readable banner message (success or top-level error). */
  message: string | null;
  /** Submission reference shown to the user on success. */
  reference: string | null;
}

export const initialFormState: FormState = {
  status: "idle",
  fieldErrors: {},
  message: null,
  reference: null,
};
