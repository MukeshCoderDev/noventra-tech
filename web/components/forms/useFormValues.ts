"use client";

import { useCallback, useState, useSyncExternalStore } from "react";

/**
 * Controlled form values for `useActionState` forms.
 *
 * React resets *uncontrolled* inputs after a form action completes, which would
 * wipe a user's typing whenever validation fails. Keeping the values in state
 * preserves them across errors; the file input stays uncontrolled (browsers do
 * not allow programmatically setting a chosen file).
 */
export function useFormValues(initial: Record<string, string> = {}) {
  const [values, setValues] = useState<Record<string, string>>(initial);

  const set = useCallback((name: string, value: string) => {
    setValues((prev) => ({ ...prev, [name]: value }));
  }, []);

  /** Props for a controlled text input, textarea or select. */
  const bind = useCallback(
    (name: string) => ({
      value: values[name] ?? "",
      onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => set(name, event.target.value),
    }),
    [values, set],
  );

  /** Props for a controlled checkbox (value "on" when checked). */
  const bindCheckbox = useCallback(
    (name: string) => ({
      checked: values[name] === "on",
      onChange: (event: React.ChangeEvent<HTMLInputElement>) => set(name, event.target.checked ? "on" : ""),
    }),
    [values, set],
  );

  return { values, set, bind, bindCheckbox };
}

/**
 * Read a URL query parameter without an effect. The server snapshot is empty,
 * so prerendered HTML never depends on the URL; React reconciles the real
 * client value after hydration.
 */
export function useSearchParam(name: string): string {
  return useSyncExternalStore(
    () => () => {},
    () => new URLSearchParams(window.location.search).get(name) ?? "",
    () => "",
  );
}
