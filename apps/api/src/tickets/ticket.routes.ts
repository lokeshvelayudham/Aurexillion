import { Router } from "express";
import { AppError, asyncHandler, validationError } from "../lib/http.js";
import { requireRoles } from "../auth/auth.middleware.js";
import {
  createTicketSchema,
  listTicketQuerySchema,
  updateTicketSchema,
  updateTicketStatusSchema
} from "./ticket.schemas.js";
import type { TicketRepository } from "./ticket.types.js";

export function createTicketRouter(ticketRepository: TicketRepository) {
  const router = Router();

  router.get(
    "/",
    asyncHandler(async (request, response) => {
      const parsedQuery = listTicketQuerySchema.safeParse(request.query);

      if (!parsedQuery.success) {
        throw validationError(parsedQuery.error.issues);
      }

      const tickets = await ticketRepository.list(parsedQuery.data);
      response.json(tickets);
    })
  );

  router.get(
    "/:id",
    asyncHandler(async (request, response) => {
      const ticketId = parseTicketId(request.params.id);
      const ticket = await ticketRepository.findById(ticketId);

      if (!ticket) {
        throw new AppError(404, "Ticket not found");
      }

      response.json(ticket);
    })
  );

  router.post(
    "/",
    requireRoles("admin"),
    asyncHandler(async (request, response) => {
      const parsedBody = createTicketSchema.safeParse(request.body);

      if (!parsedBody.success) {
        throw validationError(parsedBody.error.issues);
      }

      const ticket = await ticketRepository.create(parsedBody.data);
      response.status(201).json(ticket);
    })
  );

  router.patch(
    "/:id",
    requireRoles("admin", "agent"),
    asyncHandler(async (request, response) => {
      const ticketId = parseTicketId(request.params.id);
      const user = response.locals.currentUser;

      if (!user) {
        throw new AppError(401, "Authentication required");
      }

      if (user.role === "agent" && hasTicketDetailFields(request.body)) {
        throw new AppError(403, "Agents can only update ticket status");
      }

      if (user.role === "admin") {
        const parsedBody = updateTicketSchema.safeParse(request.body);

        if (!parsedBody.success) {
          throw validationError(parsedBody.error.issues);
        }

        const ticket = await ticketRepository.update(ticketId, parsedBody.data);

        if (!ticket) {
          throw new AppError(404, "Ticket not found");
        }

        response.json(ticket);
        return;
      }

      const parsedBody = updateTicketStatusSchema.safeParse(request.body);

      if (!parsedBody.success) {
        throw validationError(parsedBody.error.issues);
      }

      const ticket = await ticketRepository.updateStatus(ticketId, parsedBody.data.status);

      if (!ticket) {
        throw new AppError(404, "Ticket not found");
      }

      response.json(ticket);
    })
  );

  return router;
}

function hasTicketDetailFields(value: unknown) {
  if (!value || typeof value !== "object") {
    return false;
  }

  return ["title", "description", "customerName", "customerEmail", "priority"].some((field) =>
    Object.prototype.hasOwnProperty.call(value, field)
  );
}

function parseTicketId(value: unknown) {
  if (typeof value !== "string") {
    throw new AppError(400, "Ticket id must be a positive integer");
  }

  const ticketId = Number(value);

  if (!Number.isInteger(ticketId) || ticketId < 1) {
    throw new AppError(400, "Ticket id must be a positive integer");
  }

  return ticketId;
}
