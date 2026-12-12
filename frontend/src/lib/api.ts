export const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000").replace(/\/$/, "");
export const ADMIN_SESSION_KEY = "kwt_admin_token";

export function getAdminToken() {
  if (typeof window === "undefined") return "";
  return sessionStorage.getItem(ADMIN_SESSION_KEY) || "";
}

export function adminFetch(path: string, init: RequestInit = {}) {
  const headers = new Headers(init.headers);
  const token = getAdminToken();
  if (token) headers.set("X-Admin-Token", token);
  return fetch(`${API_BASE_URL}${path}`, { ...init, headers, cache: "no-store" });
}

export async function responseError(response: Response) {
  try {
    const body = await response.json();
    return typeof body.detail === "string" ? body.detail : `Permintaan gagal (${response.status})`;
  } catch {
    return `Permintaan gagal (${response.status})`;
  }
}