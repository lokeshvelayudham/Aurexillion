export const openApiDocument = {
  openapi: "3.0.3",
  info: {
    title: "Aurexillion Support Ticket API",
    version: "0.1.0",
    description: "REST API for the Aurexillion support ticket dashboard assessment."
  },
  servers: [
    {
      url: "http://localhost:4000",
      description: "Local API"
    }
  ],
  security: [{ bearerAuth: [] }],
  tags: [
    { name: "Auth" },
    { name: "Tickets" }
  ],
  paths: {
    "/api/auth/demo-login": {
      post: {
        tags: ["Auth"],
        summary: "Create a demo session for a seeded role",
        security: [],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["role"],
                properties: {
                  role: { type: "string", enum: ["admin", "agent", "viewer"] }
                }
              }
            }
          }
        },
        responses: {
          "200": {
            description: "Demo user and bearer token"
          },
          "422": {
            description: "Invalid role"
          }
        }
      }
    },
    "/api/auth/me": {
      get: {
        tags: ["Auth"],
        summary: "Return the authenticated user",
        responses: {
          "200": { description: "Current user" },
          "401": { description: "Missing or invalid token" }
        }
      }
    },
    "/api/tickets": {
      get: {
        tags: ["Tickets"],
        summary: "List tickets with filters, search, pagination, and sorting",
        parameters: [
          { name: "q", in: "query", schema: { type: "string" } },
          { name: "status", in: "query", schema: { type: "string", enum: ["open", "in_progress", "resolved"] } },
          { name: "priority", in: "query", schema: { type: "string", enum: ["low", "medium", "high"] } },
          { name: "page", in: "query", schema: { type: "integer", minimum: 1, default: 1 } },
          { name: "pageSize", in: "query", schema: { type: "integer", minimum: 1, maximum: 50, default: 10 } },
          {
            name: "sortBy",
            in: "query",
            schema: { type: "string", enum: ["createdAt", "priority", "status", "title", "customerName"], default: "createdAt" }
          },
          { name: "sortDirection", in: "query", schema: { type: "string", enum: ["asc", "desc"], default: "desc" } }
        ],
        responses: {
          "200": {
            description: "Paginated tickets",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/TicketListResponse" }
              }
            }
          },
          "401": { description: "Missing or invalid token" }
        }
      },
      post: {
        tags: ["Tickets"],
        summary: "Create a ticket",
        description: "Requires the admin role.",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/CreateTicketInput" }
            }
          }
        },
        responses: {
          "201": { description: "Ticket created" },
          "403": { description: "Insufficient permissions" },
          "422": { description: "Validation failed" }
        }
      }
    },
    "/api/tickets/{id}": {
      get: {
        tags: ["Tickets"],
        summary: "Get one ticket",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: {
          "200": { description: "Ticket" },
          "404": { description: "Ticket not found" }
        }
      },
      patch: {
        tags: ["Tickets"],
        summary: "Update a ticket",
        description: "Admins can edit ticket details and status. Agents can update status only.",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/UpdateTicketInput" }
            }
          }
        },
        responses: {
          "200": { description: "Ticket updated" },
          "403": { description: "Insufficient permissions" },
          "404": { description: "Ticket not found" },
          "422": { description: "Validation failed" }
        }
      }
    }
  },
  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT"
      }
    },
    schemas: {
      Ticket: {
        type: "object",
        required: ["id", "title", "description", "customerName", "customerEmail", "status", "priority", "createdAt", "updatedAt"],
        properties: {
          id: { type: "integer" },
          title: { type: "string" },
          description: { type: "string" },
          customerName: { type: "string" },
          customerEmail: { type: "string", format: "email" },
          status: { type: "string", enum: ["open", "in_progress", "resolved"] },
          priority: { type: "string", enum: ["low", "medium", "high"] },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" }
        }
      },
      CreateTicketInput: {
        type: "object",
        required: ["title", "description", "customerName", "customerEmail", "priority"],
        properties: {
          title: { type: "string" },
          description: { type: "string" },
          customerName: { type: "string" },
          customerEmail: { type: "string", format: "email" },
          priority: { type: "string", enum: ["low", "medium", "high"] }
        }
      },
      UpdateTicketInput: {
        type: "object",
        description: "Admins may send any supported field. Agents may only send status.",
        properties: {
          title: { type: "string" },
          description: { type: "string" },
          customerName: { type: "string" },
          customerEmail: { type: "string", format: "email" },
          priority: { type: "string", enum: ["low", "medium", "high"] },
          status: { type: "string", enum: ["open", "in_progress", "resolved"] }
        },
        minProperties: 1
      },
      TicketListResponse: {
        type: "object",
        required: ["data", "meta"],
        properties: {
          data: {
            type: "array",
            items: { $ref: "#/components/schemas/Ticket" }
          },
          meta: {
            type: "object",
            required: ["page", "pageSize", "total", "totalPages", "sortBy", "sortDirection"],
            properties: {
              page: { type: "integer" },
              pageSize: { type: "integer" },
              total: { type: "integer" },
              totalPages: { type: "integer" },
              sortBy: { type: "string", enum: ["createdAt", "priority", "status", "title", "customerName"] },
              sortDirection: { type: "string", enum: ["asc", "desc"] }
            }
          }
        }
      }
    }
  }
} as const;
