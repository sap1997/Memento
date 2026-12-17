import type { ApiResult } from "@/lib/gift-types";

export class ClientApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly fields: Record<string, string> = {},
  ) {
    super(message);
    this.name = "ClientApiError";
  }
}

interface RequestOptions {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: unknown;
  token?: string | null;
  signal?: AbortSignal;
}

/** Calls a Wishora API route and unwraps the `{ ok, data | error }` envelope. */
export async function api<T>(path: string, { method = "GET", body, token, signal }: RequestOptions = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(path, {
      method,
      signal,
      cache: "no-store",
      headers: {
        ...(body !== undefined ? { "content-type": "application/json" } : {}),
        ...(token ? { authorization: `Bearer ${token}` } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    throw new ClientApiError(0, "network_error", "We couldn't reach Wishora. Check your connection and try again.");
  }
  const json = (await res.json().catch(() => null)) as ApiResult<T> | null;
  if (!json) {
    throw new ClientApiError(
      res.status,
      "bad_response",
      res.status >= 500
        ? "The server had a problem saving. Please tap Start over and try again."
        : "Something went wrong. Please try again.",
    );
  }
  if (!json.ok) throw new ClientApiError(res.status, json.error.code, json.error.message, json.error.fields);
  return json.data;
}
