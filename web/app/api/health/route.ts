import { NextResponse } from "next/server";

/**
 * Liveness / readiness probe for the container platform (Cloud Run, Kubernetes,
 * Docker HEALTHCHECK). Reports configuration *state* only — never values.
 */
export async function GET() {
  return NextResponse.json(
    {
      status: "ok",
      service: "noventra-site",
      delivery: process.env.FORMS_WEBHOOK_URL ? "webhook" : "file",
      time: new Date().toISOString(),
    },
    { headers: { "cache-control": "no-store" } },
  );
}
