import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { BrowserRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { TicketTable } from "./TicketTable.js";
import type { Ticket } from "../api/tickets.js";

const tickets: Ticket[] = [
  {
    id: 1,
    title: "Payment form is failing",
    description: "Customer sees a gateway error after submit.",
    customerName: "Jane Smith",
    customerEmail: "jane@example.com",
    status: "open",
    priority: "high",
    createdAt: "2026-06-18T10:30:00.000Z",
    updatedAt: "2026-06-18T10:30:00.000Z"
  }
];

describe("TicketTable", () => {
  it("renders ticket API data without status controls for viewers", () => {
    render(
      <BrowserRouter>
        <TicketTable
          tickets={tickets}
          canUpdateStatus={false}
          onOpenTicket={vi.fn()}
          onSortChange={vi.fn()}
          onStatusChange={vi.fn()}
          sortBy="createdAt"
          sortDirection="desc"
          updatingTicketId={null}
        />
      </BrowserRouter>
    );

    expect(screen.getByRole("button", { name: /payment form is failing/i })).toBeInTheDocument();
    expect(screen.getByText("Jane Smith")).toBeInTheDocument();
    expect(screen.getByText("High")).toBeInTheDocument();
    expect(screen.getByText("Open")).toBeInTheDocument();
    expect(screen.queryByLabelText(/status for payment form is failing/i)).not.toBeInTheDocument();
  });

  it("opens the ticket details dialog from row actions", async () => {
    const user = userEvent.setup();
    const onOpenTicket = vi.fn();

    render(
      <BrowserRouter>
        <TicketTable
          tickets={tickets}
          canUpdateStatus
          onOpenTicket={onOpenTicket}
          onSortChange={vi.fn()}
          onStatusChange={vi.fn()}
          sortBy="createdAt"
          sortDirection="desc"
          updatingTicketId={null}
        />
      </BrowserRouter>
    );

    await user.click(screen.getByRole("button", { name: /payment form is failing/i }));
    await user.click(screen.getByRole("button", { name: /open details for ticket 1/i }));

    expect(onOpenTicket).toHaveBeenCalledTimes(2);
    expect(onOpenTicket).toHaveBeenNthCalledWith(1, tickets[0]);
    expect(onOpenTicket).toHaveBeenNthCalledWith(2, tickets[0]);
    expect(screen.queryByRole("link", { name: /payment form is failing/i })).not.toBeInTheDocument();
  });

  it("calls the sort handler from sortable column headers", async () => {
    const user = userEvent.setup();
    const onSortChange = vi.fn();

    render(
      <BrowserRouter>
        <TicketTable
          tickets={tickets}
          canUpdateStatus
          onOpenTicket={vi.fn()}
          onSortChange={onSortChange}
          onStatusChange={vi.fn()}
          sortBy="createdAt"
          sortDirection="desc"
          updatingTicketId={null}
        />
      </BrowserRouter>
    );

    await user.click(screen.getByRole("button", { name: /sort by title/i }));

    expect(onSortChange).toHaveBeenCalledWith("title");
    expect(screen.getByLabelText(/status for payment form is failing/i)).toHaveValue("open");
  });
});
