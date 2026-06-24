import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { Ticket } from "../api/tickets.js";
import { TicketDetailsDialog } from "./TicketDetailsDialog.js";

const ticket: Ticket = {
  id: 42,
  title: "Payment form is failing",
  description: "Customer sees a gateway error after submitting the checkout form.",
  customerName: "Jane Smith",
  customerEmail: "jane@example.com",
  status: "open",
  priority: "high",
  createdAt: "2026-06-18T10:30:00.000Z",
  updatedAt: "2026-06-18T10:30:00.000Z"
};

describe("TicketDetailsDialog", () => {
  it("renders full ticket details in an accessible dialog", () => {
    render(
      <TicketDetailsDialog
        ticket={ticket}
        canUpdateStatus={false}
        canEditTicket={false}
        isUpdating={false}
        isSaving={false}
        onClose={vi.fn()}
        onTicketUpdate={vi.fn()}
        onStatusChange={vi.fn()}
      />
    );

    expect(screen.getByRole("dialog", { name: /payment form is failing/i })).toBeInTheDocument();
    expect(screen.getByText(ticket.description)).toBeInTheDocument();
    expect(screen.getByText("Jane Smith")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /jane@example.com/i })).toHaveAttribute("href", "mailto:jane@example.com");
    expect(screen.getByText("High")).toBeInTheDocument();
    expect(screen.getByText("Open")).toBeInTheDocument();
    expect(screen.getByText("Jun 18, 2026")).toBeInTheDocument();
  });

  it("updates status when the role can edit and closes from Escape", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    const onStatusChange = vi.fn();

    render(
      <TicketDetailsDialog
        ticket={ticket}
        canUpdateStatus
        canEditTicket={false}
        isUpdating={false}
        isSaving={false}
        onClose={onClose}
        onTicketUpdate={vi.fn()}
        onStatusChange={onStatusChange}
      />
    );

    await user.selectOptions(screen.getByLabelText(/status for payment form is failing/i), "resolved");
    await user.keyboard("{Escape}");

    expect(onStatusChange).toHaveBeenCalledWith("resolved");
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("renders nothing when no ticket is selected", () => {
    const { container } = render(
      <TicketDetailsDialog
        ticket={null}
        canUpdateStatus={false}
        canEditTicket={false}
        isUpdating={false}
        isSaving={false}
        onClose={vi.fn()}
        onTicketUpdate={vi.fn()}
        onStatusChange={vi.fn()}
      />
    );

    expect(container).toBeEmptyDOMElement();
  });

  it("lets admins edit ticket details from the dialog", async () => {
    const user = userEvent.setup();
    const onTicketUpdate = vi.fn();

    render(
      <TicketDetailsDialog
        ticket={ticket}
        canUpdateStatus
        canEditTicket
        isUpdating={false}
        isSaving={false}
        onClose={vi.fn()}
        onTicketUpdate={onTicketUpdate}
        onStatusChange={vi.fn()}
      />
    );

    await user.click(screen.getByRole("button", { name: /edit ticket/i }));
    await user.clear(screen.getByLabelText(/^title$/i));
    await user.type(screen.getByLabelText(/^title$/i), "Payment form fails after 3DS");
    await user.clear(screen.getByLabelText(/^customer email$/i));
    await user.type(screen.getByLabelText(/^customer email$/i), "janet@example.com");
    await user.selectOptions(screen.getByLabelText(/^priority$/i), "medium");
    await user.click(screen.getByRole("button", { name: /save changes/i }));

    expect(onTicketUpdate).toHaveBeenCalledWith({
      title: "Payment form fails after 3DS",
      description: ticket.description,
      customerName: ticket.customerName,
      customerEmail: "janet@example.com",
      priority: "medium",
      status: "open"
    });
  });

  it("does not expose detail editing to non-admin roles", () => {
    render(
      <TicketDetailsDialog
        ticket={ticket}
        canUpdateStatus
        canEditTicket={false}
        isUpdating={false}
        isSaving={false}
        onClose={vi.fn()}
        onTicketUpdate={vi.fn()}
        onStatusChange={vi.fn()}
      />
    );

    expect(screen.queryByRole("button", { name: /edit ticket/i })).not.toBeInTheDocument();
  });
});
