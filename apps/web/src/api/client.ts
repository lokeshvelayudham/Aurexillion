interface ApiErrorResponse {
  error?: string;
  details?: Array<{ field: string; message: string }>;
}

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:4000";
const authTokenStorageKey = "aurexillion.authToken";

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly details: ApiErrorResponse["details"] = []
  ) {
    super(message);
  }
}

export function getAuthToken() {
  return window.localStorage.getItem(authTokenStorageKey);
}

export function setAuthToken(token: string) {
  window.localStorage.setItem(authTokenStorageKey, token);
}

export function clearAuthToken() {
  window.localStorage.removeItem(authTokenStorageKey);
}

export async function apiRequest<T>(path: string, init: RequestInit = {}) {
  const token = getAuthToken();
  const response = await fetch(`${apiBaseUrl}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init.headers
    }
  });

  if (!response.ok) {
    const errorBody = (await response.json().catch(() => ({}))) as ApiErrorResponse;
    throw new ApiError(errorBody.error ?? "Request failed", response.status, errorBody.details);
  }

  return (await response.json()) as T;
}
