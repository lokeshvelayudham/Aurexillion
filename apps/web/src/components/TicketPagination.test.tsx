import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { TicketPagination } from "./TicketPagination.js";

describe("TicketPagination", () => {
  it("renders pagination metadata and changes pages", async () => {
    const user = userEvent.setup();
    const onPageChange = vi.fn();

    render(
      <TicketPagination
        meta={{
          page: 2,
          pageSize: 10,
          total: 25,
          totalPages: 3,
          sortBy: "createdAt",
          sortDirection: "desc"
        }}
        onPageChange={onPageChange}
      />
    );

    expect(screen.getByText("Page 2 of 3")).toBeInTheDocument();
    expect(screen.getByText("25 tickets")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /next page/i }));
    await user.click(screen.getByRole("button", { name: /previous page/i }));

    expect(onPageChange).toHaveBeenNthCalledWith(1, 3);
    expect(onPageChange).toHaveBeenNthCalledWith(2, 1);
  });
});
