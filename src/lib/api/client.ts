import { ApiError } from "@/types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "/api";

const API_KEY_HEADER = "x-api-key";

const getAuthToken = () => {
  if (typeof window !== "undefined") {
    const fromCookie = document.cookie
      .split(";")
      .map((c) => c.trim())
      .find((c) => c.startsWith("auth_token="));
    if (fromCookie) return fromCookie.split("=")[1];
    return localStorage.getItem("auth_token") ?? undefined;
  }
  return process.env.NEXT_PUBLIC_AUTH_TOKEN ?? undefined;
};

type RequestOptions = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  query?: Record<string, string | number | boolean | undefined>;
  headers?: Record<string, string>;
};

const buildUrl = (path: string, query?: Record<string, string | number | boolean | undefined>) => {
  // Ensure we always have an absolute base for URL construction.
  const origin =
    typeof window !== "undefined" && window.location?.origin
      ? window.location.origin
      : "http://localhost";
  const base = API_BASE_URL.startsWith("/") ? `${origin}${API_BASE_URL}` : API_BASE_URL;

  const baseUrl = new URL(base);
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = new URL(`${baseUrl.origin}${baseUrl.pathname.replace(/\/$/, "")}${normalizedPath}`);

  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value !== null) {
        url.searchParams.set(key, String(value));
      }
    }
  }

  return url.toString();
};

export async function request<T>(path: string, options: RequestOptions = {}) {
  const { method = "GET", body, query, headers } = options;

  const url = buildUrl(path, query);
  const finalHeaders: HeadersInit = {
    "Content-Type": "application/json",
    ...headers,
  };

  const bearer = getAuthToken();
  if (bearer) {
    finalHeaders.Authorization = `Bearer ${bearer}`;
  }

  if (process.env.NEXT_PUBLIC_API_KEY) {
    finalHeaders[API_KEY_HEADER] = process.env.NEXT_PUBLIC_API_KEY;
  }

  const response = await fetch(url, {
    method,
    headers: finalHeaders,
    cache: "no-store",
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!response.ok) {
    let message = `Error ${response.status}`;
    let details: unknown;
    let messageId: string | undefined;

    try {
      const payload = await response.json();
      const candidate = payload as { message?: string; messageId?: string };
      message = candidate?.message ?? message;
      messageId = candidate?.messageId;
      details = payload;
    } catch {
      message = await response.text();
    }

    throw new ApiError(message, response.status, details, messageId);
  }

  if (response.status === 204) {
    return null as T;
  }

  try {
    return (await response.json()) as T;
  } catch {
    return null as T;
  }
}

export const handleApiError = (error: unknown) => {
  if (error instanceof ApiError) return error;
  if (error instanceof Error) return new ApiError(error.message);
  return new ApiError("Unknown error");
};
