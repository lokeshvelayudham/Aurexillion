import { Filter, Search } from "lucide-react";
import type { TicketFilters as TicketFiltersValue, TicketPriority, TicketStatus } from "../api/tickets.js";
import { ticketPriorities, ticketStatuses } from "../api/tickets.js";
import { formatPriority, formatStatus } from "../lib/format.js";

interface TicketFiltersProps {
  value: TicketFiltersValue;
  onChange: (filters: TicketFiltersValue) => void;
}

export function TicketFilters({ value, onChange }: TicketFiltersProps) {
  return (
    <form className="filters" onSubmit={(event) => event.preventDefault()}>
      <label className="search-field">
        <Search size={18} aria-hidden="true" />
        <span className="sr-only">Search tickets</span>
        <input
          type="search"
          placeholder="Search title or customer"
          value={value.q ?? ""}
          onChange={(event) => onChange({ ...value, q: event.target.value })}
        />
      </label>

      <label className="field">
        <span>
          <Filter size={16} aria-hidden="true" />
          Status
        </span>
        <select
          className="select"
          value={value.status ?? ""}
          onChange={(event) =>
            onChange({
              ...value,
              status: event.target.value ? (event.target.value as TicketStatus) : undefined
            })
          }
        >
          <option value="">All statuses</option>
          {ticketStatuses.map((status) => (
            <option key={status} value={status}>
              {formatStatus(status)}
            </option>
          ))}
        </select>
      </label>

      <label className="field">
        <span>Priority</span>
        <select
          className="select"
          value={value.priority ?? ""}
          onChange={(event) =>
            onChange({
              ...value,
              priority: event.target.value ? (event.target.value as TicketPriority) : undefined
            })
          }
        >
          <option value="">All priorities</option>
          {ticketPriorities.map((priority) => (
            <option key={priority} value={priority}>
              {formatPriority(priority)}
            </option>
          ))}
        </select>
      </label>
    </form>
  );
}
