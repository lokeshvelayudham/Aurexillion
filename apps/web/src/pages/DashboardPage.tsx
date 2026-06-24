import { LayoutGrid, List, RefreshCw } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import type {
  Ticket,
  TicketFilters as TicketFiltersValue,
  TicketListMeta,
  TicketSortBy,
  TicketStatus,
  UpdateTicketInput
} from "../api/tickets.js";
import { listTickets, updateTicket, updateTicketStatus } from "../api/tickets.js";
import { useAuth } from "../auth/AuthContext.js";
import { EmptyState } from "../components/EmptyState.js";
import { Feedback } from "../components/Feedback.js";
import { TicketBoard } from "../components/TicketBoard.js";
import { TicketDetailsDialog } from "../components/TicketDetailsDialog.js";
import { TicketFilters } from "../components/TicketFilters.js";
import { TicketPagination } from "../components/TicketPagination.js";
import { TicketTable } from "../components/TicketTable.js";

type ViewMode = "list" | "board";
type FeedbackState = { tone: "success" | "error"; message: string } | null;
const initialMeta: TicketListMeta = {
  page: 1,
  pageSize: 10,
  total: 0,
  totalPages: 1,
  sortBy: "createdAt",
  sortDirection: "desc"
};

export function DashboardPage() {
  const { user } = useAuth();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [meta, setMeta] = useState<TicketListMeta>(initialMeta);
  const [filters, setFilters] = useState<TicketFiltersValue>({
    page: 1,
    pageSize: 10,
    sortBy: "createdAt",
    sortDirection: "desc"
  });
  const [viewMode, setViewMode] = useState<ViewMode>("list");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<FeedbackState>(null);
  const [updatingTicketId, setUpdatingTicketId] = useState<number | null>(null);
  const [savingTicketId, setSavingTicketId] = useState<number | null>(null);
  const [selectedTicketId, setSelectedTicketId] = useState<number | null>(null);

  const loadTickets = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await listTickets(filters);
      setTickets(response.data);
      setMeta(response.meta);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Could not load tickets.");
    } finally {
      setIsLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    void loadTickets();
  }, [loadTickets]);

  const counts = useMemo(
    () => ({
      total: meta.total,
      open: tickets.filter((ticket) => ticket.status === "open").length,
      inProgress: tickets.filter((ticket) => ticket.status === "in_progress").length,
      resolved: tickets.filter((ticket) => ticket.status === "resolved").length
    }),
    [meta.total, tickets]
  );
  const canUpdateStatus = user?.role === "admin" || user?.role === "agent";
  const canEditTicket = user?.role === "admin";
  const selectedTicket = useMemo(
    () => tickets.find((ticket) => ticket.id === selectedTicketId) ?? null,
    [selectedTicketId, tickets]
  );

  function handleFiltersChange(nextFilters: TicketFiltersValue) {
    setFilters({
      ...nextFilters,
      page: 1,
      pageSize: filters.pageSize,
      sortBy: filters.sortBy,
      sortDirection: filters.sortDirection
    });
  }

  function handleSortChange(sortBy: TicketSortBy) {
    setFilters((currentFilters) => ({
      ...currentFilters,
      page: 1,
      sortBy,
      sortDirection:
        currentFilters.sortBy === sortBy && currentFilters.sortDirection === "asc" ? "desc" : "asc"
    }));
  }

  function handlePageChange(page: number) {
    setFilters((currentFilters) => ({
      ...currentFilters,
      page
    }));
  }

  async function handleStatusChange(ticketId: number, status: TicketStatus) {
    const previousTickets = tickets;
    setUpdatingTicketId(ticketId);
    setFeedback(null);
    setTickets((currentTickets) =>
      currentTickets.map((ticket) => (ticket.id === ticketId ? { ...ticket, status } : ticket))
    );

    try {
      const updatedTicket = await updateTicketStatus(ticketId, status);
      setTickets((currentTickets) =>
        currentTickets.map((ticket) => (ticket.id === ticketId ? updatedTicket : ticket))
      );
      setFeedback({ tone: "success", message: "Ticket status updated." });
    } catch (requestError) {
      setTickets(previousTickets);
      setFeedback({
        tone: "error",
        message: requestError instanceof Error ? requestError.message : "Could not update ticket status."
      });
    } finally {
      setUpdatingTicketId(null);
    }
  }

  async function handleTicketUpdate(ticketId: number, input: UpdateTicketInput) {
    setSavingTicketId(ticketId);
    setFeedback(null);

    try {
      const updatedTicket = await updateTicket(ticketId, input);
      setTickets((currentTickets) =>
        currentTickets.map((ticket) => (ticket.id === ticketId ? updatedTicket : ticket))
      );
      setFeedback({ tone: "success", message: "Ticket details updated." });
    } catch (requestError) {
      const message = requestError instanceof Error ? requestError.message : "Could not update ticket details.";
      setFeedback({ tone: "error", message });
      throw requestError;
    } finally {
      setSavingTicketId(null);
    }
  }

  return (
    <section className="dashboard">
      <div className="page-header">
        <div>
          <h1>Support Tickets</h1>
          <p>Review customer issues, update ownership status, and keep the queue moving.</p>
        </div>
        <button className="button button-secondary" type="button" onClick={() => void loadTickets()}>
          <RefreshCw size={18} aria-hidden="true" />
          Refresh
        </button>
      </div>

      <div className="stats-grid" aria-label="Ticket summary">
        <Stat label="Total" value={counts.total} />
        <Stat label="Open" value={counts.open} />
        <Stat label="In Progress" value={counts.inProgress} />
        <Stat label="Resolved" value={counts.resolved} />
      </div>

      <TicketFilters value={filters} onChange={handleFiltersChange} />

      <div className="toolbar-row">
        <div className="segmented-control" aria-label="Ticket view">
          <button
            className={viewMode === "list" ? "is-active" : ""}
            type="button"
            onClick={() => setViewMode("list")}
          >
            <List size={17} aria-hidden="true" />
            List
          </button>
          <button
            className={viewMode === "board" ? "is-active" : ""}
            type="button"
            onClick={() => setViewMode("board")}
          >
            <LayoutGrid size={17} aria-hidden="true" />
            Board
          </button>
        </div>
      </div>

      {feedback ? <Feedback tone={feedback.tone} message={feedback.message} /> : null}
      {error ? <Feedback tone="error" message={error} /> : null}

      {isLoading ? <div className="loading-state">Loading tickets...</div> : null}

      {!isLoading && !error && tickets.length === 0 ? (
        <EmptyState title="No tickets found" message="Adjust your filters or create the first support ticket." />
      ) : null}

      {!isLoading && !error && tickets.length > 0 && viewMode === "list" ? (
        <>
          <TicketTable
            tickets={tickets}
            canUpdateStatus={canUpdateStatus}
            onOpenTicket={(ticket) => setSelectedTicketId(ticket.id)}
            onSortChange={handleSortChange}
            updatingTicketId={updatingTicketId}
            onStatusChange={handleStatusChange}
            sortBy={meta.sortBy}
            sortDirection={meta.sortDirection}
          />
          <TicketPagination meta={meta} onPageChange={handlePageChange} />
        </>
      ) : null}

      {!isLoading && !error && tickets.length > 0 && viewMode === "board" ? (
        <TicketBoard
          tickets={tickets}
          canUpdateStatus={canUpdateStatus}
          onOpenTicket={(ticket) => setSelectedTicketId(ticket.id)}
          onStatusChange={handleStatusChange}
        />
      ) : null}

      <TicketDetailsDialog
        ticket={selectedTicket}
        canUpdateStatus={canUpdateStatus}
        canEditTicket={canEditTicket}
        isUpdating={updatingTicketId === selectedTicket?.id}
        isSaving={savingTicketId === selectedTicket?.id}
        onClose={() => setSelectedTicketId(null)}
        onTicketUpdate={(input) => {
          if (selectedTicket) {
            return handleTicketUpdate(selectedTicket.id, input);
          }
        }}
        onStatusChange={(status) => {
          if (selectedTicket) {
            void handleStatusChange(selectedTicket.id, status);
          }
        }}
      />
    </section>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="stat">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}
