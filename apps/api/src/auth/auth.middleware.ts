import type { NextFunction, Request, Response } from "express";
import { AppError } from "../lib/http.js";
import type { AuthService } from "./auth.service.js";
import type { AuthUser, UserRepository, UserRole } from "./auth.types.js";

export interface AuthLocals {
  currentUser?: AuthUser;
}

export function authenticate(authService: AuthService, userRepository: UserRepository) {
  return async (request: Request, response: Response<unknown, AuthLocals>, next: NextFunction) => {
    try {
      const header = request.header("Authorization");
      const token = header?.startsWith("Bearer ") ? header.slice("Bearer ".length) : null;

      if (!token) {
        throw new AppError(401, "Authentication required");
      }

      const payload = authService.verifyToken(token);

      if (!payload) {
        throw new AppError(401, "Invalid or expired token");
      }

      const user = await userRepository.findById(payload.userId);

      if (!user) {
        throw new AppError(401, "Invalid or expired token");
      }

      response.locals.currentUser = user;
      next();
    } catch (error) {
      next(error);
    }
  };
}

export function requireRoles(...roles: UserRole[]) {
  return (_request: Request, response: Response<unknown, AuthLocals>, next: NextFunction) => {
    const user = response.locals.currentUser;

    if (!user) {
      next(new AppError(401, "Authentication required"));
      return;
    }

    if (!roles.includes(user.role)) {
      next(new AppError(403, "Insufficient permissions"));
      return;
    }

    next();
  };
}
