import type { TicketStatus } from "../api/tickets.js";
import { ticketStatuses } from "../api/tickets.js";
import { formatStatus } from "../lib/format.js";

interface StatusSelectProps {
  value: TicketStatus;
  label: string;
  disabled?: boolean;
  onChange: (status: TicketStatus) => void;
}

export function StatusSelect({ value, label, disabled = false, onChange }: StatusSelectProps) {
  return (
    <label className="field field-inline">
      <span className="sr-only">{label}</span>
      <select
        aria-label={label}
        className="select status-select"
        disabled={disabled}
        value={value}
        onChange={(event) => onChange(event.target.value as TicketStatus)}
      >
        {ticketStatuses.map((status) => (
          <option key={status} value={status}>
            {formatStatus(status)}
          </option>
        ))}
      </select>
    </label>
  );
}
