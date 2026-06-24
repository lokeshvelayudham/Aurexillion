import { apiRequest } from "./client.js";

export const ticketStatuses = ["open", "in_progress", "resolved"] as const;
export const ticketPriorities = ["low", "medium", "high"] as const;
export const ticketSortFields = ["createdAt", "priority", "status", "title", "customerName"] as const;

export type TicketStatus = (typeof ticketStatuses)[number];
export type TicketPriority = (typeof ticketPriorities)[number];
export type TicketSortBy = (typeof ticketSortFields)[number];
export type TicketSortDirection = "asc" | "desc";

export interface Ticket {
  id: number;
  title: string;
  description: string;
  customerName: string;
  customerEmail: string;
  status: TicketStatus;
  priority: TicketPriority;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTicketInput {
  title: string;
  description: string;
  customerName: string;
  customerEmail: string;
  priority: TicketPriority;
}

export type UpdateTicketInput = Partial<CreateTicketInput> & {
  status?: TicketStatus;
};

export interface TicketFilters {
  status?: TicketStatus;
  priority?: TicketPriority;
  q?: string;
  page?: number;
  pageSize?: number;
  sortBy?: TicketSortBy;
  sortDirection?: TicketSortDirection;
}

export interface TicketListMeta {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
  sortBy: TicketSortBy;
  sortDirection: TicketSortDirection;
}

export interface TicketListResponse {
  data: Ticket[];
  meta: TicketListMeta;
}

export async function listTickets(filters: TicketFilters = {}) {
  const params = new URLSearchParams();

  if (filters.status) {
    params.set("status", filters.status);
  }

  if (filters.priority) {
    params.set("priority", filters.priority);
  }

  if (filters.q?.trim()) {
    params.set("q", filters.q.trim());
  }

  if (filters.page) {
    params.set("page", String(filters.page));
  }

  if (filters.pageSize) {
    params.set("pageSize", String(filters.pageSize));
  }

  if (filters.sortBy) {
    params.set("sortBy", filters.sortBy);
  }

  if (filters.sortDirection) {
    params.set("sortDirection", filters.sortDirection);
  }

  const query = params.toString();
  return apiRequest<TicketListResponse>(`/api/tickets${query ? `?${query}` : ""}`);
}

export async function getTicket(id: number) {
  return apiRequest<Ticket>(`/api/tickets/${id}`);
}

export async function createTicket(input: CreateTicketInput) {
  return apiRequest<Ticket>("/api/tickets", {
    method: "POST",
    body: JSON.stringify(input)
  });
}

export async function updateTicketStatus(id: number, status: TicketStatus) {
  return apiRequest<Ticket>(`/api/tickets/${id}`, {
    method: "PATCH",
    body: JSON.stringify({ status })
  });
}

export async function updateTicket(id: number, input: UpdateTicketInput) {
  return apiRequest<Ticket>(`/api/tickets/${id}`, {
    method: "PATCH",
    body: JSON.stringify(input)
  });
}
