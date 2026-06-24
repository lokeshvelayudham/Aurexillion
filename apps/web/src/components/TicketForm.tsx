import { LoaderCircle, Save } from "lucide-react";
import type { FormEvent } from "react";
import { useState } from "react";
import type { CreateTicketInput, TicketPriority } from "../api/tickets.js";
import { ticketPriorities } from "../api/tickets.js";
import { formatPriority } from "../lib/format.js";

type FormErrors = Partial<Record<keyof CreateTicketInput, string>>;

interface TicketFormProps {
  isSubmitting: boolean;
  onSubmit: (input: CreateTicketInput) => Promise<void> | void;
}

const initialValues: CreateTicketInput = {
  title: "",
  description: "",
  customerName: "",
  customerEmail: "",
  priority: "medium"
};

export function TicketForm({ isSubmitting, onSubmit }: TicketFormProps) {
  const [values, setValues] = useState<CreateTicketInput>(initialValues);
  const [errors, setErrors] = useState<FormErrors>({});

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validate(values);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    await onSubmit({
      title: values.title.trim(),
      description: values.description.trim(),
      customerName: values.customerName.trim(),
      customerEmail: values.customerEmail.trim(),
      priority: values.priority
    });
  }

  return (
    <form className="ticket-form" onSubmit={handleSubmit} noValidate>
      <label className="field">
        <span>Title</span>
        <input
          value={values.title}
          aria-invalid={Boolean(errors.title)}
          aria-describedby={errors.title ? "title-error" : undefined}
          onChange={(event) => setValues({ ...values, title: event.target.value })}
        />
        {errors.title ? (
          <span className="field-error" id="title-error">
            {errors.title}
          </span>
        ) : null}
      </label>

      <label className="field">
        <span>Description</span>
        <textarea
          rows={5}
          value={values.description}
          aria-invalid={Boolean(errors.description)}
          aria-describedby={errors.description ? "description-error" : undefined}
          onChange={(event) => setValues({ ...values, description: event.target.value })}
        />
        {errors.description ? (
          <span className="field-error" id="description-error">
            {errors.description}
          </span>
        ) : null}
      </label>

      <div className="form-grid">
        <label className="field">
          <span>Customer name</span>
          <input
            value={values.customerName}
            aria-invalid={Boolean(errors.customerName)}
            aria-describedby={errors.customerName ? "customer-name-error" : undefined}
            onChange={(event) => setValues({ ...values, customerName: event.target.value })}
          />
          {errors.customerName ? (
            <span className="field-error" id="customer-name-error">
              {errors.customerName}
            </span>
          ) : null}
        </label>

        <label className="field">
          <span>Customer email</span>
          <input
            type="email"
            value={values.customerEmail}
            aria-invalid={Boolean(errors.customerEmail)}
            aria-describedby={errors.customerEmail ? "customer-email-error" : undefined}
            onChange={(event) => setValues({ ...values, customerEmail: event.target.value })}
          />
          {errors.customerEmail ? (
            <span className="field-error" id="customer-email-error">
              {errors.customerEmail}
            </span>
          ) : null}
        </label>
      </div>

      <label className="field">
        <span>Priority</span>
        <select
          className="select"
          value={values.priority}
          onChange={(event) => setValues({ ...values, priority: event.target.value as TicketPriority })}
        >
          {ticketPriorities.map((priority) => (
            <option key={priority} value={priority}>
              {formatPriority(priority)}
            </option>
          ))}
        </select>
      </label>

      <div className="form-actions">
        <button className="button button-primary" disabled={isSubmitting} type="submit">
          {isSubmitting ? <LoaderCircle className="spin" size={18} aria-hidden="true" /> : <Save size={18} aria-hidden="true" />}
          Create Ticket
        </button>
      </div>
    </form>
  );
}

function validate(values: CreateTicketInput) {
  const errors: FormErrors = {};

  if (!values.title.trim()) {
    errors.title = "Title is required.";
  }

  if (!values.description.trim()) {
    errors.description = "Description is required.";
  }

  if (!values.customerName.trim()) {
    errors.customerName = "Customer name is required.";
  }

  if (!/^\S+@\S+\.\S+$/.test(values.customerEmail.trim())) {
    errors.customerEmail = "Enter a valid customer email.";
  }

  return errors;
}
