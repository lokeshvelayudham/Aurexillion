import { UserRole as PrismaUserRole, type User as PrismaUser } from "@prisma/client";
import { prisma } from "../lib/prisma.js";
import type { AuthUser, UserRepository, UserRole } from "./auth.types.js";

const roleToPrisma: Record<UserRole, PrismaUserRole> = {
  admin: PrismaUserRole.ADMIN,
  agent: PrismaUserRole.AGENT,
  viewer: PrismaUserRole.VIEWER
};

const roleFromPrisma: Record<PrismaUserRole, UserRole> = {
  [PrismaUserRole.ADMIN]: "admin",
  [PrismaUserRole.AGENT]: "agent",
  [PrismaUserRole.VIEWER]: "viewer"
};

function toAuthUser(user: PrismaUser): AuthUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: roleFromPrisma[user.role]
  };
}

export function createPrismaUserRepository(): UserRepository {
  return {
    async findById(id: number) {
      const user = await prisma.user.findUnique({ where: { id } });
      return user ? toAuthUser(user) : null;
    },

    async findByRole(role: UserRole) {
      const user = await prisma.user.findFirst({
        where: { role: roleToPrisma[role] },
        orderBy: { id: "asc" }
      });

      return user ? toAuthUser(user) : null;
    }
  };
}
