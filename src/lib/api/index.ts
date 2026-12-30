import { client } from "@/lib/api/generated/client.gen";
import type { ErrorResponse } from "@/lib/api/generated/types.gen";

/*
 * The platform's API, for the browser and the server. Import every API
 * function and type from here, never from ./generated, so the setup below is always applied:
 *
 *   const r = await call(listCampaigns({ query: { page: 1 } }), "Couldn't load.");
 *   if (r.ok) r.body.data … else r.message
 *
 * From the browser, requests go to this site's own address, which passes
 * them on (see `rewrites` in next.config.ts). Only the server knows where
 * the backend is, from the private API_URL setting.
 */
export * from "@/lib/api/generated";

const baseUrl =
  typeof window === "undefined"
    ? (process.env.API_URL?.trim().replace(/\/+$/, "") ?? "")
    : "";

client.setConfig({ baseUrl, credentials: "include" });

export type Failure = {
  ok: false;
  /** The HTTP status; 0 when the API couldn't be reached at all. */
  status: number;
  /** Something to show the person. */
  message: string;
  /** Messages per field, e.g. { email: "Already in use" }. */
  fields: Record<string, string>;
};
export type Result<T> = { ok: true; status: number; body: T } | Failure;

/** Runs an API call and gives back its answer, or a message to show. */
export async function call<T>(
  request: Promise<{ data?: T; error?: unknown; response?: Response }>,
  fallback = "Something went wrong. Please try again.",
): Promise<Result<T>> {
  const fail = (
    status: number,
    message: string,
    fields: Failure["fields"] = {},
  ): Failure => ({ ok: false, status, message, fields });
  try {
    const { data, error, response } = await request;
    const status = response?.status ?? 0;
    if (response?.ok && data !== undefined)
      return { ok: true, status, body: data };
    if (!response)
      return fail(0, "We can’t connect right now. Check your internet.");
    if (status === 429)
      return fail(429, "Too many tries. Please wait a few minutes.");
    if (status >= 500) return fail(status, fallback);
    const e = (error ?? {}) as Partial<ErrorResponse>;
    const fields = Object.fromEntries(
      Object.entries(e.errors ?? {}).map(([k, m]) => [k, [m].flat()[0]]),
    );
    return fail(status, e.message || fallback, fields);
  } catch {
    return fail(0, "We can’t connect right now. Check your internet.");
  }
}
