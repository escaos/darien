const backendBase =
  process.env.BACKEND_API_BASE_URL ??
  process.env.NEXT_PUBLIC_API_BASE_URL ??
  "http://localhost:3001";

const backendApiKey = process.env.BACKEND_API_KEY ?? process.env.NEXT_PUBLIC_API_KEY;

export const forward = async (path: string, init?: RequestInit) => {
  const target = new URL(path, backendBase).toString();
  const headers = new Headers(init?.headers);
  headers.set("Content-Type", "application/json");
  if (backendApiKey) {
    headers.set("x-api-key", backendApiKey);
  }

  return fetch(target, {
    ...init,
    headers,
    cache: "no-store",
  });
};
