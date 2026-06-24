import { DndContext, type DragEndEvent, useDraggable, useDroppable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { ExternalLink } from "lucide-react";
import type { Ticket, TicketStatus } from "../api/tickets.js";
import { ticketStatuses } from "../api/tickets.js";
import { formatDate, formatPriority, formatStatus } from "../lib/format.js";

interface TicketBoardProps {
  tickets: Ticket[];
  canUpdateStatus: boolean;
  onOpenTicket: (ticket: Ticket) => void;
  onStatusChange: (ticketId: number, status: TicketStatus) => void;
}

export function TicketBoard({ tickets, canUpdateStatus, onOpenTicket, onStatusChange }: TicketBoardProps) {
  function handleDragEnd(event: DragEndEvent) {
    if (!canUpdateStatus) {
      return;
    }

    const ticketId = event.active.data.current?.ticketId as number | undefined;
    const currentStatus = event.active.data.current?.status as TicketStatus | undefined;
    const nextStatus = event.over?.id as TicketStatus | undefined;

    if (!ticketId || !nextStatus || currentStatus === nextStatus) {
      return;
    }

    onStatusChange(ticketId, nextStatus);
  }

  return (
    <DndContext onDragEnd={handleDragEnd}>
      <div className="board" aria-label="Kanban ticket board">
        {ticketStatuses.map((status) => (
          <BoardColumn
            key={status}
            canUpdateStatus={canUpdateStatus}
            onOpenTicket={onOpenTicket}
            status={status}
            tickets={tickets.filter((ticket) => ticket.status === status)}
          />
        ))}
      </div>
    </DndContext>
  );
}

interface BoardColumnProps {
  canUpdateStatus: boolean;
  onOpenTicket: (ticket: Ticket) => void;
  status: TicketStatus;
  tickets: Ticket[];
}

function BoardColumn({ canUpdateStatus, onOpenTicket, status, tickets }: BoardColumnProps) {
  const { isOver, setNodeRef } = useDroppable({ id: status });

  return (
    <section ref={setNodeRef} className={`board-column ${isOver ? "is-over" : ""}`}>
      <header className="board-column-header">
        <h3>{formatStatus(status)}</h3>
        <span>{tickets.length}</span>
      </header>
      <div className="board-column-body">
        {tickets.length === 0 ? <p className="board-empty">Drop tickets here</p> : null}
        {tickets.map((ticket) => (
          <BoardCard key={ticket.id} canUpdateStatus={canUpdateStatus} onOpenTicket={onOpenTicket} ticket={ticket} />
        ))}
      </div>
    </section>
  );
}

function BoardCard({
  canUpdateStatus,
  onOpenTicket,
  ticket
}: {
  canUpdateStatus: boolean;
  onOpenTicket: (ticket: Ticket) => void;
  ticket: Ticket;
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `ticket-${ticket.id}`,
    data: {
      ticketId: ticket.id,
      status: ticket.status
    }
  });

  return (
    <article
      ref={setNodeRef}
      className={`board-card ${isDragging ? "is-dragging" : ""} ${canUpdateStatus ? "" : "is-readonly"}`}
      style={{ transform: CSS.Translate.toString(transform) }}
      {...(canUpdateStatus ? listeners : {})}
      {...(canUpdateStatus ? attributes : {})}
    >
      <div className="board-card-header">
        <h4>{ticket.title}</h4>
        <button
          className="icon-link"
          type="button"
          onPointerDown={(event) => event.stopPropagation()}
          onClick={(event) => {
            event.stopPropagation();
            onOpenTicket(ticket);
          }}
          aria-label={`Open details for ticket ${ticket.id}`}
        >
          <ExternalLink size={16} aria-hidden="true" />
        </button>
      </div>
      <p>{ticket.customerName}</p>
      <div className="board-card-meta">
        <span className={`priority priority-${ticket.priority}`}>{formatPriority(ticket.priority)}</span>
        <span>{formatDate(ticket.createdAt)}</span>
      </div>
    </article>
  );
}
