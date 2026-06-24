import {
  Prisma,
  TicketPriority as PrismaTicketPriority,
  TicketStatus as PrismaTicketStatus,
  type Ticket as PrismaTicket
} from "@prisma/client";
import { prisma } from "../lib/prisma.js";
import type {
  CreateTicketInput,
  ListTicketFilters,
  Ticket,
  TicketPriority,
  TicketRepository,
  TicketSortBy,
  TicketStatus,
  UpdateTicketInput
} from "./ticket.types.js";

const statusToPrisma: Record<TicketStatus, PrismaTicketStatus> = {
  open: PrismaTicketStatus.OPEN,
  in_progress: PrismaTicketStatus.IN_PROGRESS,
  resolved: PrismaTicketStatus.RESOLVED
};

const statusFromPrisma: Record<PrismaTicketStatus, TicketStatus> = {
  [PrismaTicketStatus.OPEN]: "open",
  [PrismaTicketStatus.IN_PROGRESS]: "in_progress",
  [PrismaTicketStatus.RESOLVED]: "resolved"
};

const priorityToPrisma: Record<TicketPriority, PrismaTicketPriority> = {
  low: PrismaTicketPriority.LOW,
  medium: PrismaTicketPriority.MEDIUM,
  high: PrismaTicketPriority.HIGH
};

const priorityFromPrisma: Record<PrismaTicketPriority, TicketPriority> = {
  [PrismaTicketPriority.LOW]: "low",
  [PrismaTicketPriority.MEDIUM]: "medium",
  [PrismaTicketPriority.HIGH]: "high"
};

const sortFieldToPrisma: Record<TicketSortBy, keyof Prisma.TicketOrderByWithRelationInput> = {
  createdAt: "createdAt",
  priority: "priority",
  status: "status",
  title: "title",
  customerName: "customerName"
};

function toTicket(ticket: PrismaTicket): Ticket {
  return {
    id: ticket.id,
    title: ticket.title,
    description: ticket.description,
    customerName: ticket.customerName,
    customerEmail: ticket.customerEmail,
    status: statusFromPrisma[ticket.status],
    priority: priorityFromPrisma[ticket.priority],
    createdAt: ticket.createdAt.toISOString(),
    updatedAt: ticket.updatedAt.toISOString()
  };
}

export function createPrismaTicketRepository(): TicketRepository {
  return {
    async list(filters: ListTicketFilters) {
      const page = filters.page ?? 1;
      const pageSize = filters.pageSize ?? 10;
      const sortBy = filters.sortBy ?? "createdAt";
      const sortDirection = filters.sortDirection ?? "desc";
      const where: Prisma.TicketWhereInput = {
        ...(filters.status ? { status: statusToPrisma[filters.status] } : {}),
        ...(filters.priority ? { priority: priorityToPrisma[filters.priority] } : {}),
        ...(filters.q
          ? {
              OR: [
                { title: { contains: filters.q, mode: "insensitive" } },
                { customerName: { contains: filters.q, mode: "insensitive" } }
              ]
            }
          : {})
      };
      const orderBy: Prisma.TicketOrderByWithRelationInput = {
        [sortFieldToPrisma[sortBy]]: sortDirection
      };
      const [total, tickets] = await prisma.$transaction([
        prisma.ticket.count({ where }),
        prisma.ticket.findMany({
          where,
          orderBy,
          skip: (page - 1) * pageSize,
          take: pageSize
        })
      ]);

      return {
        data: tickets.map(toTicket),
        meta: {
          page,
          pageSize,
          total,
          totalPages: Math.max(1, Math.ceil(total / pageSize)),
          sortBy,
          sortDirection
        }
      };
    },

    async findById(id: number) {
      const ticket = await prisma.ticket.findUnique({ where: { id } });
      return ticket ? toTicket(ticket) : null;
    },

    async create(input: CreateTicketInput) {
      const ticket = await prisma.ticket.create({
        data: {
          title: input.title,
          description: input.description,
          customerName: input.customerName,
          customerEmail: input.customerEmail,
          priority: priorityToPrisma[input.priority],
          status: PrismaTicketStatus.OPEN
        }
      });

      return toTicket(ticket);
    },

    async update(id: number, input: UpdateTicketInput) {
      const existingTicket = await prisma.ticket.findUnique({ where: { id } });

      if (!existingTicket) {
        return null;
      }

      const updatedTicket = await prisma.ticket.update({
        where: { id },
        data: {
          title: input.title,
          description: input.description,
          customerName: input.customerName,
          customerEmail: input.customerEmail,
          priority: input.priority ? priorityToPrisma[input.priority] : undefined,
          status: input.status ? statusToPrisma[input.status] : undefined
        }
      });

      return toTicket(updatedTicket);
    },

    async updateStatus(id: number, status: TicketStatus) {
      return this.update(id, { status });
    }
  };
}
