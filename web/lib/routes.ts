/**
 * Route helpers. `Route` is Next.js' generated union of every route in `app/`
 * (typedRoutes), so a typo in a link is a compile error.
 */
import type { Route } from "next";

type Suffix = "" | `?${string}` | `#${string}`;

/**
 * Any internal route this app can link to. Static routes come from Next.js'
 * generated `Route` type (typos are compile errors); the dynamic patterns are
 * modelled explicitly because Next's `Route<string>` only covers static routes.
 */
export type Href =
  | Route<never>
  | `/services/${string}${Suffix}`
  | `/careers/${string}${Suffix}`
  | `/careers/${string}/apply${Suffix}`
  | `/legal/${string}${Suffix}`;

/** Narrow an `Href` for `<Link>`; the two types describe the same route set. */
export function toRoute(href: Href): Route {
  return href as Route;
}

export const routes = {
  home: "/",
  services: "/services",
  service: (slug: string) => `/services/${slug}` as Href,
  howWeWork: "/how-we-work",
  capabilities: "/capabilities",
  about: "/about",
  careers: "/careers",
  career: (slug: string) => `/careers/${slug}` as Href,
  apply: (slug?: string) => (slug ? (`/careers/${slug}/apply` as Href) : ("/careers/apply" as Href)),
  joinNetwork: "/join-the-network",
  contact: "/contact",
  legal: (slug: "privacy" | "terms" | "security") => `/legal/${slug}` as Href,
} as const;

/** Append a query string to a route while keeping the typed-route guarantee. */
export function withQuery(path: Href, params: Record<string, string>): Href {
  const qs = new URLSearchParams(params).toString();
  return (qs ? `${path}?${qs}` : path) as Href;
}

