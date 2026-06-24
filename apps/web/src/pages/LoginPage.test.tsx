import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { LoginPage } from "./LoginPage.js";

describe("LoginPage", () => {
  it("renders demo roles and starts login for the selected role", async () => {
    const user = userEvent.setup();
    const onLogin = vi.fn();

    render(<LoginPage error={null} isLoading={false} onLogin={onLogin} />);

    expect(screen.getByRole("button", { name: /continue as admin/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /continue as agent/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /continue as viewer/i })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /continue as agent/i }));

    expect(onLogin).toHaveBeenCalledWith("agent");
  });
});
