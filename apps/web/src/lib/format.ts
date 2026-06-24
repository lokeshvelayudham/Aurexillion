import type { TicketPriority, TicketSortBy, TicketStatus } from "../api/tickets.js";

const statusLabels: Record<TicketStatus, string> = {
  open: "Open",
  in_progress: "In Progress",
  resolved: "Resolved"
};

const priorityLabels: Record<TicketPriority, string> = {
  low: "Low",
  medium: "Medium",
  high: "High"
};

export function formatStatus(status: TicketStatus) {
  return statusLabels[status];
}

export function formatPriority(priority: TicketPriority) {
  return priorityLabels[priority];
}

export function formatDate(value: string) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric"
  }).format(new Date(value));
}

export function formatSortField(sortBy: TicketSortBy) {
  const sortLabels: Record<TicketSortBy, string> = {
    createdAt: "Created",
    priority: "Priority",
    status: "Status",
    title: "Title",
    customerName: "Customer"
  };

  return sortLabels[sortBy];
}
