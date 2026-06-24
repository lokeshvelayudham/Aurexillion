import { Link } from "react-router-dom";
import { EmptyState } from "../components/EmptyState.js";

export function NotFoundPage() {
  return (
    <section className="narrow-page">
      <EmptyState title="Page not found" message="The page you requested does not exist." />
      <Link className="button button-primary center-link" to="/">
        Return to Dashboard
      </Link>
    </section>
  );
}
