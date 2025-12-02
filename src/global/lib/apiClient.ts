import { getEnvHeader } from "../services/consulActions";

function getAuthToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("auth_token");
}

interface FetchOptions extends RequestInit {
  headers?: Record<string, string>;
  skipAuth?: boolean;
}

export async function apiClient(
  endpoint: string,
  options: FetchOptions = {},
): Promise<Response> {
  const { skipAuth = false, headers = {}, ...restOptions } = options;

  const defaultHeaders: Record<string, string> = {
    "Content-Type": "application/json",
    Accept: "application/json",
    ...headers,
  };

  if (!skipAuth) {
    const token = getAuthToken();
    if (token) {
      defaultHeaders.Authorization = `Bearer ${token}`;
    }
  }
  const consul = await getEnvHeader("API_BASE_URL");
  const url = endpoint.startsWith("http")
    ? endpoint
    : `${consul?.envToObtain}${endpoint}`;

  return fetch(url, {
    ...restOptions,
    headers: defaultHeaders,
    cache: "no-store",
  });
}
