import { apiRequest, clearAuthToken, setAuthToken } from "./client.js";

export const userRoles = ["admin", "agent", "viewer"] as const;

export type UserRole = (typeof userRoles)[number];

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: UserRole;
}

export interface AuthSession {
  user: AuthUser;
  token: string;
}

export async function demoLogin(role: UserRole) {
  const session = await apiRequest<AuthSession>("/api/auth/demo-login", {
    method: "POST",
    body: JSON.stringify({ role })
  });
  setAuthToken(session.token);
  return session;
}

export async function getCurrentUser() {
  return apiRequest<{ user: AuthUser }>("/api/auth/me");
}

export function logout() {
  clearAuthToken();
}
