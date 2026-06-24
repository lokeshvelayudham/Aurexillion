import { LayoutDashboard, LogOut, PlusCircle } from "lucide-react";
import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../auth/AuthContext.js";

export function AppShell() {
  const { user, logout } = useAuth();
  const canCreateTickets = user?.role === "admin";

  return (
    <div className="app-shell">
      <header className="topbar">
        <NavLink to="/" className="brand" aria-label="Aurexillion support dashboard home">
          <span className="brand-mark">A</span>
          <span>
            <strong>Aurexillion</strong>
            <small>Support Dashboard</small>
          </span>
        </NavLink>
        <nav className="topbar-actions" aria-label="Primary">
          <NavLink to="/" className="nav-link">
            <LayoutDashboard size={18} aria-hidden="true" />
            Dashboard
          </NavLink>
          {canCreateTickets ? (
            <NavLink to="/tickets/new" className="button button-primary">
              <PlusCircle size={18} aria-hidden="true" />
              New Ticket
            </NavLink>
          ) : null}
          {user ? <span className="role-badge">{user.role}</span> : null}
          <button className="icon-button" type="button" onClick={logout} aria-label="Log out">
            <LogOut size={18} aria-hidden="true" />
          </button>
        </nav>
      </header>
      <main className="page">
        <Outlet />
      </main>
    </div>
  );
}
