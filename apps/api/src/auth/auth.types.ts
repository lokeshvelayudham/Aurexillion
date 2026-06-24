export const userRoles = ["admin", "agent", "viewer"] as const;

export type UserRole = (typeof userRoles)[number];

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: UserRole;
}

export interface UserRepository {
  findById(id: number): Promise<AuthUser | null>;
  findByRole(role: UserRole): Promise<AuthUser | null>;
}

export interface TokenPayload {
  userId: number;
  role: UserRole;
}
