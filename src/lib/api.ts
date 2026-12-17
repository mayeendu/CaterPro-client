import { authClient } from "./auth-client";

export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";

// Short-lived JWT from BetterAuth, cached until shortly before it expires.
let cached: { token: string; expiresAt: number } | null = null;

export function clearApiToken() {
  cached = null;
}

async function getToken(): Promise<string | null> {
  if (cached && cached.expiresAt - 60_000 > Date.now()) return cached.token;
  const { data } = await authClient.token();
  if (!data?.token) return null;
  const payload = JSON.parse(atob(data.token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
  cached = { token: data.token, expiresAt: payload.exp * 1000 };
  return data.token;
}

export class ApiRequestError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

async function send(path: string, init: RequestInit, token: string | null) {
  const headers = new Headers(init.headers);
  if (token) headers.set("Authorization", `Bearer ${token}`);
  if (init.body && !(init.body instanceof FormData)) headers.set("Content-Type", "application/json");
  return fetch(`${API_URL}${path}`, { ...init, headers }).catch(() => {
    throw new ApiRequestError(0, "Can't reach the server. Check your connection and try again.");
  });
}

// Calls the Express API from the browser with the user's JWT attached.
export async function api<T = unknown>(path: string, init: RequestInit = {}): Promise<T> {
  let res = await send(path, init, await getToken());
  // The cached token may have been rejected (for example after a key rotation): get a fresh one once.
  if (res.status === 401 && cached) {
    clearApiToken();
    res = await send(path, init, await getToken());
  }
  const body = await res.json().catch(() => null);
  if (!res.ok) throw new ApiRequestError(res.status, body?.message ?? "Something went wrong");
  return body as T;
}

// Public API reads without a token. Works on the server and in the browser.
export async function publicApi<T = unknown>(path: string): Promise<T> {
  const res = await fetch(`${API_URL}${path}`).catch((error: unknown) => {
    // Only network failures (TypeError) get a friendly message. Other errors, such as Next.js
    // aborting a fetch while it prerenders, must reach Next.js unchanged.
    if (error instanceof TypeError) throw new ApiRequestError(0, "Can't reach the server");
    throw error;
  });
  const body = await res.json().catch(() => null);
  if (!res.ok) throw new ApiRequestError(res.status, body?.message ?? "Something went wrong");
  return body as T;
}

export function errorMessage(error: unknown, fallback = "Something went wrong"): string {
  return error instanceof Error && error.message ? error.message : fallback;
}

// Downloads a file the API generates (such as a quotation PDF) with the user's JWT, then saves it in the browser.
export async function apiDownload(path: string, fallbackName: string): Promise<void> {
  let res = await send(path, {}, await getToken());
  if (res.status === 401 && cached) {
    clearApiToken();
    res = await send(path, {}, await getToken());
  }
  if (!res.ok) {
    const body = await res.json().catch(() => null);
    throw new ApiRequestError(res.status, body?.message ?? "The file couldn't be downloaded");
  }
  const name = /filename="([^"]+)"/.exec(res.headers.get("Content-Disposition") ?? "")?.[1] ?? fallbackName;
  const url = URL.createObjectURL(await res.blob());
  const link = Object.assign(document.createElement("a"), { href: url, download: name });
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
