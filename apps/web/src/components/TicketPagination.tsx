import { ChevronLeft, ChevronRight } from "lucide-react";
import type { TicketListMeta } from "../api/tickets.js";

interface TicketPaginationProps {
  meta: TicketListMeta;
  onPageChange: (page: number) => void;
}

export function TicketPagination({ meta, onPageChange }: TicketPaginationProps) {
  const previousPage = Math.max(1, meta.page - 1);
  const nextPage = Math.min(meta.totalPages, meta.page + 1);

  return (
    <nav className="pagination" aria-label="Ticket pagination">
      <span>
        Page {meta.page} of {meta.totalPages}
      </span>
      <strong>{meta.total} tickets</strong>
      <div className="pagination-actions">
        <button
          className="button button-secondary"
          disabled={meta.page <= 1}
          type="button"
          onClick={() => onPageChange(previousPage)}
        >
          <ChevronLeft size={17} aria-hidden="true" />
          Previous page
        </button>
        <button
          className="button button-secondary"
          disabled={meta.page >= meta.totalPages}
          type="button"
          onClick={() => onPageChange(nextPage)}
        >
          Next page
          <ChevronRight size={17} aria-hidden="true" />
        </button>
      </div>
    </nav>
  );
}
