export const ticketStatuses = ["open", "in_progress", "resolved"] as const;
export const ticketPriorities = ["low", "medium", "high"] as const;

export type TicketStatus = (typeof ticketStatuses)[number];
export type TicketPriority = (typeof ticketPriorities)[number];
export type TicketSortBy = "createdAt" | "priority" | "status" | "title" | "customerName";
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

export interface ListTicketFilters {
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

export interface TicketListResult {
  data: Ticket[];
  meta: TicketListMeta;
}

export interface TicketRepository {
  list(filters: ListTicketFilters): Promise<TicketListResult>;
  findById(id: number): Promise<Ticket | null>;
  create(input: CreateTicketInput): Promise<Ticket>;
  update(id: number, input: UpdateTicketInput): Promise<Ticket | null>;
  updateStatus(id: number, status: TicketStatus): Promise<Ticket | null>;
}
