import { Router, type RequestHandler } from "express";
import { z } from "zod";
import { asyncHandler, validationError } from "../lib/http.js";
import type { AuthLocals } from "./auth.middleware.js";
import type { AuthService } from "./auth.service.js";
import type { UserRepository } from "./auth.types.js";
import { userRoles } from "./auth.types.js";

const demoLoginSchema = z.object({
  role: z.enum(userRoles)
});

export function createAuthRouter(
  userRepository: UserRepository,
  authService: AuthService,
  authenticate: RequestHandler
) {
  const router = Router();

  router.post(
    "/demo-login",
    asyncHandler(async (request, response) => {
      const parsedBody = demoLoginSchema.safeParse(request.body);

      if (!parsedBody.success) {
        throw validationError(parsedBody.error.issues);
      }

      const user = await userRepository.findByRole(parsedBody.data.role);

      if (!user) {
        response.status(404).json({ error: "Demo user not found" });
        return;
      }

      response.json({
        user,
        token: authService.signUser(user)
      });
    })
  );

  router.get("/me", authenticate, (request, response) => {
    const locals = response.locals as AuthLocals;
    response.json({ user: locals.currentUser });
  });

  return router;
}
