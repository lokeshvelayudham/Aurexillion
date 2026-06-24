import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import type { AuthUser, UserRepository, UserRole } from "../auth/auth.types.js";
import { createApp } from "../app.js";
import type {
  CreateTicketInput,
  ListTicketFilters,
  Ticket,
  TicketRepository,
  TicketSortBy,
  TicketSortDirection,
  TicketStatus,
  UpdateTicketInput
} from "./ticket.types.js";

class MemoryTicketRepository implements TicketRepository {
  private tickets: Ticket[] = [];
  private nextId = 1;

  constructor(seed: Ticket[] = []) {
    this.tickets = [...seed];
    this.nextId = seed.length + 1;
  }

  async list(filters: ListTicketFilters) {
    const filteredTickets = this.tickets.filter((ticket) => {
      const matchesStatus = filters.status ? ticket.status === filters.status : true;
      const matchesPriority = filters.priority ? ticket.priority === filters.priority : true;
      const matchesQuery = filters.q
        ? `${ticket.title} ${ticket.customerName}`.toLowerCase().includes(filters.q.toLowerCase())
        : true;

      return matchesStatus && matchesPriority && matchesQuery;
    });

    const sortBy: TicketSortBy = filters.sortBy ?? "createdAt";
    const sortDirection: TicketSortDirection = filters.sortDirection ?? "desc";
    const sortedTickets = [...filteredTickets].sort((leftTicket, rightTicket) => {
      const leftValue = leftTicket[sortBy];
      const rightValue = rightTicket[sortBy];
      const comparison = String(leftValue).localeCompare(String(rightValue));
      return sortDirection === "asc" ? comparison : -comparison;
    });

    const page = filters.page ?? 1;
    const pageSize = filters.pageSize ?? 10;
    const start = (page - 1) * pageSize;
    const data = sortedTickets.slice(start, start + pageSize);

    return {
      data,
      meta: {
        page,
        pageSize,
        total: sortedTickets.length,
        totalPages: Math.max(1, Math.ceil(sortedTickets.length / pageSize)),
        sortBy,
        sortDirection
      }
    };
  }

  async findById(id: number): Promise<Ticket | null> {
    return this.tickets.find((ticket) => ticket.id === id) ?? null;
  }

  async create(input: CreateTicketInput): Promise<Ticket> {
    const now = new Date("2026-06-24T16:00:00.000Z").toISOString();
    const ticket: Ticket = {
      id: this.nextId,
      ...input,
      status: "open",
      createdAt: now,
      updatedAt: now
    };
    this.nextId += 1;
    this.tickets.push(ticket);
    return ticket;
  }

  async updateStatus(id: number, status: TicketStatus): Promise<Ticket | null> {
    return this.update(id, { status });
  }

  async update(id: number, input: UpdateTicketInput): Promise<Ticket | null> {
    const ticket = await this.findById(id);

    if (!ticket) {
      return null;
    }

    if (input.title !== undefined) {
      ticket.title = input.title;
    }

    if (input.description !== undefined) {
      ticket.description = input.description;
    }

    if (input.customerName !== undefined) {
      ticket.customerName = input.customerName;
    }

    if (input.customerEmail !== undefined) {
      ticket.customerEmail = input.customerEmail;
    }

    if (input.priority !== undefined) {
      ticket.priority = input.priority;
    }

    if (input.status !== undefined) {
      ticket.status = input.status;
    }

    ticket.updatedAt = new Date("2026-06-24T16:05:00.000Z").toISOString();
    return ticket;
  }
}

class MemoryUserRepository implements UserRepository {
  private readonly users: AuthUser[] = [
    {
      id: 1,
      name: "Avery Admin",
      email: "admin@aurexillion.test",
      role: "admin"
    },
    {
      id: 2,
      name: "Alex Agent",
      email: "agent@aurexillion.test",
      role: "agent"
    },
    {
      id: 3,
      name: "Vera Viewer",
      email: "viewer@aurexillion.test",
      role: "viewer"
    }
  ];

  async findById(id: number): Promise<AuthUser | null> {
    return this.users.find((user) => user.id === id) ?? null;
  }

  async findByRole(role: UserRole): Promise<AuthUser | null> {
    return this.users.find((user) => user.role === role) ?? null;
  }
}

describe("ticket routes", () => {
  let repository: MemoryTicketRepository;
  let app: ReturnType<typeof createApp>;

  async function demoToken(role: "admin" | "agent" | "viewer") {
    const response = await request(app).post("/api/auth/demo-login").send({ role });
    return response.body.token as string;
  }

  beforeEach(() => {
    repository = new MemoryTicketRepository([
      {
        id: 1,
        title: "Account plan did not update",
        description: "The customer upgraded yesterday, but their dashboard still shows the old plan.",
        customerName: "Noah Carter",
        customerEmail: "noah@example.com",
        status: "in_progress",
        priority: "medium",
        createdAt: "2026-06-17T09:15:00.000Z",
        updatedAt: "2026-06-17T09:15:00.000Z"
      },
      {
        id: 2,
        title: "Payment form is failing",
        description: "Customer sees a gateway error after submit.",
        customerName: "Jane Smith",
        customerEmail: "jane@example.com",
        status: "open",
        priority: "high",
        createdAt: "2026-06-18T10:30:00.000Z",
        updatedAt: "2026-06-18T10:30:00.000Z"
      },
      {
        id: 3,
        title: "Receipt email missing",
        description: "The customer did not receive their receipt.",
        customerName: "Marcus Lee",
        customerEmail: "marcus@example.com",
        status: "resolved",
        priority: "medium",
        createdAt: "2026-06-19T11:00:00.000Z",
        updatedAt: "2026-06-19T11:00:00.000Z"
      }
    ]);
    app = createApp({
      ticketRepository: repository,
      userRepository: new MemoryUserRepository()
    });
  });

  it("serves OpenAPI metadata publicly", async () => {
    const response = await request(app).get("/api/docs.json");

    expect(response.status).toBe(200);
    expect(response.body.openapi).toBe("3.0.3");
    expect(response.body.info.title).toBe("Aurexillion Support Ticket API");
    expect(response.body.paths["/api/tickets"]).toBeDefined();
  });

  it("returns a demo token and current user for a selected role", async () => {
    const loginResponse = await request(app).post("/api/auth/demo-login").send({ role: "agent" });

    expect(loginResponse.status).toBe(200);
    expect(loginResponse.body.user).toMatchObject({
      name: "Alex Agent",
      email: "agent@aurexillion.test",
      role: "agent"
    });
    expect(loginResponse.body.token).toEqual(expect.any(String));

    const meResponse = await request(app)
      .get("/api/auth/me")
      .set("Authorization", `Bearer ${loginResponse.body.token}`);

    expect(meResponse.status).toBe(200);
    expect(meResponse.body.user.role).toBe("agent");
  });

  it("requires authentication before listing tickets", async () => {
    const response = await request(app).get("/api/tickets");

    expect(response.status).toBe(401);
    expect(response.body.error).toBe("Authentication required");
  });

  it("rejects invalid ticket creation with useful validation details", async () => {
    const token = await demoToken("admin");

    const response = await request(app)
      .post("/api/tickets")
      .set("Authorization", `Bearer ${token}`)
      .send({
        title: "",
        description: "Missing contact details",
        customerName: "",
        customerEmail: "not-an-email",
        priority: "urgent"
      });

    expect(response.status).toBe(422);
    expect(response.body.error).toBe("Validation failed");
    expect(response.body.details).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ field: "title" }),
        expect.objectContaining({ field: "customerName" }),
        expect.objectContaining({ field: "customerEmail" }),
        expect.objectContaining({ field: "priority" })
      ])
    );
  });

  it("creates a valid ticket with open status", async () => {
    const token = await demoToken("admin");

    const response = await request(app)
      .post("/api/tickets")
      .set("Authorization", `Bearer ${token}`)
      .send({
        title: "Cannot reset password",
        description: "The reset link expires immediately.",
        customerName: "Priya Rao",
        customerEmail: "priya@example.com",
        priority: "low"
      });

    expect(response.status).toBe(201);
    expect(response.body).toMatchObject({
      id: 4,
      title: "Cannot reset password",
      customerName: "Priya Rao",
      customerEmail: "priya@example.com",
      priority: "low",
      status: "open"
    });

    const storedTicket = await repository.findById(4);
    expect(storedTicket?.status).toBe("open");
  });

  it("updates and persists ticket status", async () => {
    const token = await demoToken("agent");

    const response = await request(app)
      .patch("/api/tickets/2")
      .set("Authorization", `Bearer ${token}`)
      .send({ status: "in_progress" });

    expect(response.status).toBe(200);
    expect(response.body.status).toBe("in_progress");

    const storedTicket = await repository.findById(2);
    expect(storedTicket?.status).toBe("in_progress");
  });

  it("allows admins to edit ticket details", async () => {
    const token = await demoToken("admin");

    const response = await request(app)
      .patch("/api/tickets/2")
      .set("Authorization", `Bearer ${token}`)
      .send({
        title: "Payment form fails after 3DS",
        description: "The customer sees a 3DS gateway error after submitting payment.",
        customerName: "Janet Smith",
        customerEmail: "janet@example.com",
        priority: "medium",
        status: "in_progress"
      });

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({
      id: 2,
      title: "Payment form fails after 3DS",
      description: "The customer sees a 3DS gateway error after submitting payment.",
      customerName: "Janet Smith",
      customerEmail: "janet@example.com",
      priority: "medium",
      status: "in_progress"
    });

    const storedTicket = await repository.findById(2);
    expect(storedTicket).toMatchObject({
      title: "Payment form fails after 3DS",
      customerName: "Janet Smith",
      customerEmail: "janet@example.com",
      priority: "medium",
      status: "in_progress"
    });
  });

  it("rejects invalid ticket detail edits", async () => {
    const token = await demoToken("admin");

    const response = await request(app)
      .patch("/api/tickets/2")
      .set("Authorization", `Bearer ${token}`)
      .send({
        title: "",
        description: "",
        customerName: "",
        customerEmail: "not-an-email",
        priority: "urgent",
        status: "open"
      });

    expect(response.status).toBe(422);
    expect(response.body.details).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ field: "title" }),
        expect.objectContaining({ field: "description" }),
        expect.objectContaining({ field: "customerName" }),
        expect.objectContaining({ field: "customerEmail" }),
        expect.objectContaining({ field: "priority" })
      ])
    );
  });

  it("forbids agents from editing ticket details beyond status", async () => {
    const token = await demoToken("agent");

    const response = await request(app)
      .patch("/api/tickets/2")
      .set("Authorization", `Bearer ${token}`)
      .send({
        title: "Agent should not rename",
        status: "resolved"
      });

    expect(response.status).toBe(403);

    const storedTicket = await repository.findById(2);
    expect(storedTicket).toMatchObject({
      title: "Payment form is failing",
      status: "open"
    });
  });

  it("searches tickets by title or customer and returns pagination metadata", async () => {
    const token = await demoToken("viewer");

    const response = await request(app)
      .get("/api/tickets?q=jane&page=1&pageSize=2")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.data).toHaveLength(1);
    expect(response.body.data[0]).toMatchObject({
      title: "Payment form is failing",
      customerName: "Jane Smith"
    });
    expect(response.body.meta).toMatchObject({
      page: 1,
      pageSize: 2,
      total: 1,
      totalPages: 1,
      sortBy: "createdAt",
      sortDirection: "desc"
    });
  });

  it("sorts and paginates tickets", async () => {
    const token = await demoToken("viewer");

    const response = await request(app)
      .get("/api/tickets?sortBy=title&sortDirection=asc&page=2&pageSize=1")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.data).toHaveLength(1);
    expect(response.body.data[0]).toMatchObject({
      title: "Payment form is failing"
    });
    expect(response.body.meta).toMatchObject({
      page: 2,
      pageSize: 1,
      total: 3,
      totalPages: 3,
      sortBy: "title",
      sortDirection: "asc"
    });
  });

  it("forbids viewers from creating or updating tickets", async () => {
    const token = await demoToken("viewer");

    const createResponse = await request(app)
      .post("/api/tickets")
      .set("Authorization", `Bearer ${token}`)
      .send({
        title: "Cannot reset password",
        description: "The reset link expires immediately.",
        customerName: "Priya Rao",
        customerEmail: "priya@example.com",
        priority: "low"
      });
    const updateResponse = await request(app)
      .patch("/api/tickets/2")
      .set("Authorization", `Bearer ${token}`)
      .send({ status: "resolved" });

    expect(createResponse.status).toBe(403);
    expect(updateResponse.status).toBe(403);
  });

  it("allows agents to update status but not create tickets", async () => {
    const token = await demoToken("agent");

    const createResponse = await request(app)
      .post("/api/tickets")
      .set("Authorization", `Bearer ${token}`)
      .send({
        title: "Cannot reset password",
        description: "The reset link expires immediately.",
        customerName: "Priya Rao",
        customerEmail: "priya@example.com",
        priority: "low"
      });
    const updateResponse = await request(app)
      .patch("/api/tickets/2")
      .set("Authorization", `Bearer ${token}`)
      .send({ status: "resolved" });

    expect(createResponse.status).toBe(403);
    expect(updateResponse.status).toBe(200);
    expect(updateResponse.body.status).toBe("resolved");
  });

  it("filters tickets by status and priority", async () => {
    const token = await demoToken("viewer");

    const response = await request(app)
      .get("/api/tickets?status=open&priority=high")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.data).toHaveLength(1);
    expect(response.body.data[0]).toMatchObject({
      title: "Payment form is failing",
      status: "open",
      priority: "high"
    });
  });
});
