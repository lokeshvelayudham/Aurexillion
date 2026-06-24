import jwt, { type JwtPayload } from "jsonwebtoken";
import type { AuthUser, TokenPayload, UserRole } from "./auth.types.js";
import { userRoles } from "./auth.types.js";

export interface AuthService {
  signUser(user: AuthUser): string;
  verifyToken(token: string): TokenPayload | null;
}

export function createJwtAuthService(secret: string): AuthService {
  return {
    signUser(user: AuthUser) {
      return jwt.sign(
        {
          role: user.role
        },
        secret,
        {
          subject: String(user.id),
          expiresIn: "8h"
        }
      );
    },

    verifyToken(token: string) {
      try {
        const payload = jwt.verify(token, secret) as JwtPayload;
        const userId = Number(payload.sub);
        const role = payload.role;

        if (!Number.isInteger(userId) || !isUserRole(role)) {
          return null;
        }

        return { userId, role };
      } catch {
        return null;
      }
    }
  };
}

function isUserRole(value: unknown): value is UserRole {
  return typeof value === "string" && userRoles.includes(value as UserRole);
}
