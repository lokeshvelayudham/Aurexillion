import { CalendarDays, LoaderCircle, Mail, Pencil, Save, UserRound, X } from "lucide-react";
import type { FormEvent } from "react";
import { useEffect, useId, useRef, useState } from "react";
import type { Ticket, TicketPriority, TicketStatus, UpdateTicketInput } from "../api/tickets.js";
import { ticketPriorities, ticketStatuses } from "../api/tickets.js";
import { formatDate, formatPriority, formatStatus } from "../lib/format.js";
import { StatusSelect } from "./StatusSelect.js";

type EditValues = Required<Pick<UpdateTicketInput, "title" | "description" | "customerName" | "customerEmail" | "priority" | "status">>;
type EditErrors = Partial<Record<keyof EditValues, string>>;

interface TicketDetailsDialogProps {
  ticket: Ticket | null;
  canUpdateStatus: boolean;
  canEditTicket: boolean;
  isUpdating: boolean;
  isSaving: boolean;
  onClose: () => void;
  onTicketUpdate: (input: UpdateTicketInput) => Promise<void> | void;
  onStatusChange: (status: TicketStatus) => void;
}

export function TicketDetailsDialog({
  ticket,
  canUpdateStatus,
  canEditTicket,
  isUpdating,
  isSaving,
  onClose,
  onTicketUpdate,
  onStatusChange
}: TicketDetailsDialogProps) {
  const titleId = useId();
  const descriptionId = useId();
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editValues, setEditValues] = useState<EditValues | null>(null);
  const [editErrors, setEditErrors] = useState<EditErrors>({});

  useEffect(() => {
    if (!ticket) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose, ticket]);

  useEffect(() => {
    setIsEditing(false);
    setEditErrors({});
    setEditValues(ticket ? toEditValues(ticket) : null);
  }, [ticket]);

  if (!ticket) {
    return null;
  }

  const activeTicket = ticket;

  function startEditing() {
    setEditValues(toEditValues(activeTicket));
    setEditErrors({});
    setIsEditing(true);
  }

  async function handleEditSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!editValues) {
      return;
    }

    const nextErrors = validateEditValues(editValues);
    setEditErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    await onTicketUpdate({
      title: editValues.title.trim(),
      description: editValues.description.trim(),
      customerName: editValues.customerName.trim(),
      customerEmail: editValues.customerEmail.trim(),
      priority: editValues.priority,
      status: editValues.status
    });
    setIsEditing(false);
  }

  return (
    <div className="dialog-backdrop" onMouseDown={onClose}>
      <section
        aria-describedby={descriptionId}
        aria-labelledby={titleId}
        aria-modal="true"
        className="ticket-dialog"
        onMouseDown={(event) => event.stopPropagation()}
        role="dialog"
      >
        <header className="ticket-dialog-header">
          <div>
            <h2 id={titleId}>{activeTicket.title}</h2>
            <p>
              <CalendarDays size={16} aria-hidden="true" />
              Created <time dateTime={activeTicket.createdAt}>{formatDate(activeTicket.createdAt)}</time>
            </p>
          </div>
          <div className="dialog-header-actions">
            {canEditTicket && !isEditing ? (
              <button className="button button-secondary" type="button" onClick={startEditing}>
                <Pencil size={17} aria-hidden="true" />
                Edit Ticket
              </button>
            ) : null}
            <button ref={closeButtonRef} className="icon-button" type="button" onClick={onClose} aria-label="Close ticket details">
              <X size={18} aria-hidden="true" />
            </button>
          </div>
        </header>

        {isEditing && editValues ? (
          <form className="ticket-dialog-edit-form" onSubmit={handleEditSubmit} noValidate>
            <label className="field">
              <span>Title</span>
              <input
                value={editValues.title}
                aria-invalid={Boolean(editErrors.title)}
                aria-describedby={editErrors.title ? "edit-title-error" : undefined}
                onChange={(event) => setEditValues({ ...editValues, title: event.target.value })}
              />
              {editErrors.title ? (
                <span className="field-error" id="edit-title-error">
                  {editErrors.title}
                </span>
              ) : null}
            </label>

            <label className="field">
              <span>Description</span>
              <textarea
                rows={5}
                value={editValues.description}
                aria-invalid={Boolean(editErrors.description)}
                aria-describedby={editErrors.description ? "edit-description-error" : undefined}
                onChange={(event) => setEditValues({ ...editValues, description: event.target.value })}
              />
              {editErrors.description ? (
                <span className="field-error" id="edit-description-error">
                  {editErrors.description}
                </span>
              ) : null}
            </label>

            <div className="form-grid">
              <label className="field">
                <span>Customer name</span>
                <input
                  value={editValues.customerName}
                  aria-invalid={Boolean(editErrors.customerName)}
                  aria-describedby={editErrors.customerName ? "edit-customer-name-error" : undefined}
                  onChange={(event) => setEditValues({ ...editValues, customerName: event.target.value })}
                />
                {editErrors.customerName ? (
                  <span className="field-error" id="edit-customer-name-error">
                    {editErrors.customerName}
                  </span>
                ) : null}
              </label>

              <label className="field">
                <span>Customer email</span>
                <input
                  type="email"
                  value={editValues.customerEmail}
                  aria-invalid={Boolean(editErrors.customerEmail)}
                  aria-describedby={editErrors.customerEmail ? "edit-customer-email-error" : undefined}
                  onChange={(event) => setEditValues({ ...editValues, customerEmail: event.target.value })}
                />
                {editErrors.customerEmail ? (
                  <span className="field-error" id="edit-customer-email-error">
                    {editErrors.customerEmail}
                  </span>
                ) : null}
              </label>
            </div>

            <div className="form-grid">
              <label className="field">
                <span>Priority</span>
                <select
                  className="select"
                  value={editValues.priority}
                  onChange={(event) => setEditValues({ ...editValues, priority: event.target.value as TicketPriority })}
                >
                  {ticketPriorities.map((priority) => (
                    <option key={priority} value={priority}>
                      {formatPriority(priority)}
                    </option>
                  ))}
                </select>
              </label>

              <label className="field">
                <span>Status</span>
                <select
                  className="select"
                  value={editValues.status}
                  onChange={(event) => setEditValues({ ...editValues, status: event.target.value as TicketStatus })}
                >
                  {ticketStatuses.map((status) => (
                    <option key={status} value={status}>
                      {formatStatus(status)}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="form-actions dialog-edit-actions">
              <button className="button button-secondary" type="button" disabled={isSaving} onClick={() => setIsEditing(false)}>
                Cancel
              </button>
              <button className="button button-primary" disabled={isSaving} type="submit">
                {isSaving ? <LoaderCircle className="spin" size={18} aria-hidden="true" /> : <Save size={18} aria-hidden="true" />}
                Save Changes
              </button>
            </div>
          </form>
        ) : (
          <div className="ticket-dialog-body">
            <section className="dialog-section">
              <span>Description</span>
              <p id={descriptionId}>{activeTicket.description}</p>
            </section>

            <aside className="dialog-sidebar">
              <div className="detail-block">
                <span>Status</span>
                {canUpdateStatus ? (
                  <StatusSelect
                    label={`Status for ${activeTicket.title}`}
                    value={activeTicket.status}
                    disabled={isUpdating}
                    onChange={onStatusChange}
                  />
                ) : (
                  <strong className={`status-pill status-${activeTicket.status}`}>{formatStatus(activeTicket.status)}</strong>
                )}
              </div>
              <div className="detail-block">
                <span>Customer</span>
                <strong>
                  <UserRound size={16} aria-hidden="true" />
                  {activeTicket.customerName}
                </strong>
                <a className="email-link" href={`mailto:${activeTicket.customerEmail}`}>
                  <Mail size={16} aria-hidden="true" />
                  {activeTicket.customerEmail}
                </a>
              </div>
              <div className="detail-block">
                <span>Priority</span>
                <strong className={`priority priority-${activeTicket.priority}`}>{formatPriority(activeTicket.priority)}</strong>
              </div>
            </aside>
          </div>
        )}
      </section>
    </div>
  );
}

function toEditValues(ticket: Ticket): EditValues {
  return {
    title: ticket.title,
    description: ticket.description,
    customerName: ticket.customerName,
    customerEmail: ticket.customerEmail,
    priority: ticket.priority,
    status: ticket.status
  };
}

function validateEditValues(values: EditValues) {
  const errors: EditErrors = {};

  if (!values.title.trim()) {
    errors.title = "Title is required.";
  }

  if (!values.description.trim()) {
    errors.description = "Description is required.";
  }

  if (!values.customerName.trim()) {
    errors.customerName = "Customer name is required.";
  }

  if (!/^\S+@\S+\.\S+$/.test(values.customerEmail.trim())) {
    errors.customerEmail = "Enter a valid customer email.";
  }

  return errors;
}
