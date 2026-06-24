import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { TicketForm } from "./TicketForm.js";

describe("TicketForm", () => {
  it("shows validation errors for missing required fields and invalid email", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    render(<TicketForm isSubmitting={false} onSubmit={onSubmit} />);

    await user.type(screen.getByLabelText(/customer email/i), "invalid-email");
    await user.click(screen.getByRole("button", { name: /create ticket/i }));

    expect(await screen.findByText("Title is required.")).toBeInTheDocument();
    expect(screen.getByText("Description is required.")).toBeInTheDocument();
    expect(screen.getByText("Customer name is required.")).toBeInTheDocument();
    expect(screen.getByText("Enter a valid customer email.")).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });
});
