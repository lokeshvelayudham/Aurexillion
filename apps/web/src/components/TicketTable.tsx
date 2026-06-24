import { ExternalLink } from "lucide-react";
import type { Ticket, TicketSortBy, TicketSortDirection, TicketStatus } from "../api/tickets.js";
import { formatDate, formatPriority, formatSortField, formatStatus } from "../lib/format.js";
import { StatusSelect } from "./StatusSelect.js";

interface TicketTableProps {
  tickets: Ticket[];
  canUpdateStatus: boolean;
  sortBy: TicketSortBy;
  sortDirection: TicketSortDirection;
  updatingTicketId: number | null;
  onOpenTicket: (ticket: Ticket) => void;
  onSortChange: (sortBy: TicketSortBy) => void;
  onStatusChange: (ticketId: number, status: TicketStatus) => void;
}

export function TicketTable({
  tickets,
  canUpdateStatus,
  sortBy,
  sortDirection,
  updatingTicketId,
  onOpenTicket,
  onSortChange,
  onStatusChange
}: TicketTableProps) {
  return (
    <div className="table-wrap">
      <table className="ticket-table">
        <thead>
          <tr>
            <SortableHeader field="title" sortBy={sortBy} sortDirection={sortDirection} onSortChange={onSortChange} />
            <SortableHeader field="customerName" sortBy={sortBy} sortDirection={sortDirection} onSortChange={onSortChange} />
            <SortableHeader field="status" sortBy={sortBy} sortDirection={sortDirection} onSortChange={onSortChange} />
            <SortableHeader field="priority" sortBy={sortBy} sortDirection={sortDirection} onSortChange={onSortChange} />
            <SortableHeader field="createdAt" sortBy={sortBy} sortDirection={sortDirection} onSortChange={onSortChange} />
            <th aria-label="Actions" />
          </tr>
        </thead>
        <tbody>
          {tickets.map((ticket) => (
            <tr key={ticket.id}>
              <td data-label="Title">
                <button className="ticket-title-button" type="button" onClick={() => onOpenTicket(ticket)}>
                  {ticket.title}
                </button>
              </td>
              <td data-label="Customer">
                <span className="cell-stack">
                  <strong>{ticket.customerName}</strong>
                  <small>{ticket.customerEmail}</small>
                </span>
              </td>
              <td data-label="Status">
                {canUpdateStatus ? (
                  <StatusSelect
                    label={`Status for ${ticket.title}`}
                    value={ticket.status}
                    disabled={updatingTicketId === ticket.id}
                    onChange={(status) => onStatusChange(ticket.id, status)}
                  />
                ) : (
                  <span className={`status-pill status-${ticket.status}`}>{formatStatus(ticket.status)}</span>
                )}
              </td>
              <td data-label="Priority">
                <span className={`priority priority-${ticket.priority}`}>{formatPriority(ticket.priority)}</span>
              </td>
              <td data-label="Created">{formatDate(ticket.createdAt)}</td>
              <td className="table-action">
                <button
                  className="icon-link"
                  type="button"
                  onClick={() => onOpenTicket(ticket)}
                  aria-label={`Open details for ticket ${ticket.id}`}
                >
                  <ExternalLink size={17} aria-hidden="true" />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function SortableHeader({
  field,
  sortBy,
  sortDirection,
  onSortChange
}: {
  field: TicketSortBy;
  sortBy: TicketSortBy;
  sortDirection: TicketSortDirection;
  onSortChange: (sortBy: TicketSortBy) => void;
}) {
  const label = formatSortField(field);
  const isActive = sortBy === field;

  return (
    <th>
      <button className="sort-button" type="button" onClick={() => onSortChange(field)} aria-label={`Sort by ${label}`}>
        {label}
        {isActive ? <span aria-hidden="true">{sortDirection === "asc" ? "↑" : "↓"}</span> : null}
      </button>
    </th>
  );
}
