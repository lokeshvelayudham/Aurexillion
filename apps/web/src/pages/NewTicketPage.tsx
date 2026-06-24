import { ArrowLeft } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import type { CreateTicketInput } from "../api/tickets.js";
import { createTicket } from "../api/tickets.js";
import { useAuth } from "../auth/AuthContext.js";
import { EmptyState } from "../components/EmptyState.js";
import { Feedback } from "../components/Feedback.js";
import { TicketForm } from "../components/TicketForm.js";

export function NewTicketPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (user?.role !== "admin") {
    return (
      <section className="narrow-page">
        <Link to="/" className="back-link">
          <ArrowLeft size={17} aria-hidden="true" />
          Back to dashboard
        </Link>
        <EmptyState title="Admin access required" message="Only admins can create new tickets in this demo." />
      </section>
    );
  }

  async function handleSubmit(input: CreateTicketInput) {
    setIsSubmitting(true);
    setError(null);

    try {
      await createTicket(input);
      navigate("/");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Could not create ticket.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="narrow-page">
      <Link to="/" className="back-link">
        <ArrowLeft size={17} aria-hidden="true" />
        Back to dashboard
      </Link>
      <div className="page-header">
        <div>
          <h1>Create Ticket</h1>
          <p>Capture the issue and contact details for the support queue.</p>
        </div>
      </div>
      {error ? <Feedback tone="error" message={error} /> : null}
      <TicketForm isSubmitting={isSubmitting} onSubmit={handleSubmit} />
    </section>
  );
}
