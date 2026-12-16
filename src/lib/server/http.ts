import "server-only";
import { z } from "zod";
import { fieldErrorsFrom } from "@/lib/gift-schema";
import { ConfigError } from "./env";

/** An expected, user-facing error with an HTTP status and a stable code. */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly fields?: Record<string, string>,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export const notFound = () => new ApiError(404, "not_found", "We couldn't find that surprise.");

const NO_STORE = { "Cache-Control": "no-store, max-age=0", "X-Robots-Tag": "noindex, nofollow" };

export function ok<T>(data: T, status = 200, headers: Record<string, string> = {}): Response {
  return Response.json({ ok: true, data }, { status, headers: { ...NO_STORE, ...headers } });
}

export function fail(error: ApiError, headers: Record<string, string> = {}): Response {
  return Response.json(
    { ok: false, error: { code: error.code, message: error.message, ...(error.fields ? { fields: error.fields } : {}) } },
    { status: error.status, headers: { ...NO_STORE, ...headers } },
  );
}

export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;
  if (error instanceof z.ZodError) {
    const fields = fieldErrorsFrom(error) as Record<string, string>;
    return new ApiError(422, "invalid_input", "Some details need another look.", fields);
  }
  // Prefer name check: OpenNext/Workers can duplicate class identities across bundles.
  if (error instanceof ConfigError || (error instanceof Error && error.name === "ConfigError")) {
    console.error("[wishora] configuration error:", error.message);
    // Surface the config hint (env var names only, never values) so deploys are debuggable.
    return new ApiError(
      503,
      "not_configured",
      error instanceof Error ? error.message : "This service is temporarily unavailable. Please try again soon.",
    );
  }
  console.error("[wishora] unexpected error:", error);
  return new ApiError(500, "internal_error", "Something went wrong on our side. Please try again.");
}

type Handler<C> = (request: Request, context: C) => Promise<Response>;

/** Wraps a route handler with consistent error mapping. */
export function route<C>(handler: Handler<C>): Handler<C> {
  return async (request, context) => {
    try {
      return await handler(request, context);
    } catch (error) {
      return fail(toApiError(error));
    }
  };
}

const MAX_JSON_BYTES = 16 * 1024;

export async function readJson<S extends z.ZodType>(request: Request, schema: S): Promise<z.output<S>> {
  const declared = Number(request.headers.get("content-length") ?? 0);
  if (declared > MAX_JSON_BYTES) throw new ApiError(413, "payload_too_large", "That request is too large.");
  const text = await request.text();
  if (text.length > MAX_JSON_BYTES) throw new ApiError(413, "payload_too_large", "That request is too large.");
  let raw: unknown;
  try {
    raw = text ? JSON.parse(text) : {};
  } catch {
    throw new ApiError(400, "invalid_json", "The request body must be valid JSON.");
  }
  return schema.parse(raw);
}

export function bearerToken(request: Request): string | null {
  const header = request.headers.get("authorization");
  const match = header ? /^Bearer\s+([A-Za-z0-9_-]{20,})$/.exec(header) : null;
  return match?.[1] ?? null;
}

export function requireToken(request: Request): string {
  const token = bearerToken(request);
  if (!token) throw notFound();
  return token;
}

/** Best-effort client IP. On Vercel the first X-Forwarded-For entry is set by the platform. */
export function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || request.headers.get("x-real-ip") || "unknown";
}

export async function routeId(context: { params: Promise<{ id: string }> }): Promise<string> {
  const { id } = await context.params;
  return id;
}
