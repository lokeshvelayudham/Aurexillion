import { LoaderCircle, ShieldCheck } from "lucide-react";
import type { UserRole } from "../api/auth.js";
import { userRoles } from "../api/auth.js";
import { Feedback } from "../components/Feedback.js";

interface LoginPageProps {
  error: string | null;
  isLoading: boolean;
  onLogin: (role: UserRole) => void;
}

const roleDescriptions: Record<UserRole, string> = {
  admin: "Create tickets and update any status.",
  agent: "Review tickets and update status.",
  viewer: "Search, sort, page, and view tickets."
};

export function LoginPage({ error, isLoading, onLogin }: LoginPageProps) {
  return (
    <main className="login-page">
      <section className="login-panel">
        <div className="login-header">
          <span className="brand-mark">A</span>
          <div>
            <h1>Aurexillion Support</h1>
            <p>Choose a demo role to review the dashboard.</p>
          </div>
        </div>

        {error ? <Feedback tone="error" message={error} /> : null}

        <div className="role-grid">
          {userRoles.map((role) => (
            <button
              key={role}
              className="role-card"
              disabled={isLoading}
              type="button"
              onClick={() => onLogin(role)}
            >
              <ShieldCheck size={20} aria-hidden="true" />
              <span>Continue as {capitalize(role)}</span>
              <small>{roleDescriptions[role]}</small>
            </button>
          ))}
        </div>

        {isLoading ? (
          <div className="login-loading" role="status">
            <LoaderCircle className="spin" size={18} aria-hidden="true" />
            Starting demo session...
          </div>
        ) : null}
      </section>
    </main>
  );
}

function capitalize(value: string) {
  return `${value.charAt(0).toUpperCase()}${value.slice(1)}`;
}
