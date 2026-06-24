import cors from "cors";
import express, { type ErrorRequestHandler } from "express";
import swaggerUi from "swagger-ui-express";
import { authenticate } from "./auth/auth.middleware.js";
import { createPrismaUserRepository } from "./auth/auth.repository.js";
import { createAuthRouter } from "./auth/auth.routes.js";
import { createJwtAuthService } from "./auth/auth.service.js";
import type { AuthService } from "./auth/auth.service.js";
import type { UserRepository } from "./auth/auth.types.js";
import { getConfig } from "./config/env.js";
import { openApiDocument } from "./docs/openapi.js";
import { AppError } from "./lib/http.js";
import { createPrismaTicketRepository } from "./tickets/ticket.repository.js";
import { createTicketRouter } from "./tickets/ticket.routes.js";
import type { TicketRepository } from "./tickets/ticket.types.js";

interface AppDependencies {
  ticketRepository?: TicketRepository;
  userRepository?: UserRepository;
  authService?: AuthService;
  corsOrigin?: string;
}

export function createApp(dependencies: AppDependencies = {}) {
  const config = getConfig();
  const ticketRepository = dependencies.ticketRepository ?? createPrismaTicketRepository();
  const userRepository = dependencies.userRepository ?? createPrismaUserRepository();
  const authService = dependencies.authService ?? createJwtAuthService(config.authTokenSecret);
  const authenticateRequest = authenticate(authService, userRepository);
  const app = express();

  app.use(
    cors({
      origin: dependencies.corsOrigin ?? config.corsOrigin
    })
  );
  app.use(express.json());

  app.get("/api/health", (_request, response) => {
    response.json({ ok: true });
  });

  app.get("/api/docs.json", (_request, response) => {
    response.json(openApiDocument);
  });
  app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(openApiDocument));
  app.use("/api/auth", createAuthRouter(userRepository, authService, authenticateRequest));
  app.use("/api/tickets", authenticateRequest, createTicketRouter(ticketRepository));

  app.use((_request, response) => {
    response.status(404).json({ error: "Route not found" });
  });

  app.use(errorHandler);

  return app;
}

const errorHandler: ErrorRequestHandler = (error, _request, response, _next) => {
  if (error instanceof AppError) {
    response.status(error.statusCode).json({
      error: error.message,
      ...(error.details ? { details: error.details } : {})
    });
    return;
  }

  console.error(error);
  response.status(500).json({ error: "Internal server error" });
};
