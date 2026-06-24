import { AlertCircle, CheckCircle2 } from "lucide-react";

interface FeedbackProps {
  tone: "success" | "error";
  message: string;
}

export function Feedback({ tone, message }: FeedbackProps) {
  const Icon = tone === "success" ? CheckCircle2 : AlertCircle;

  return (
    <div className={`feedback feedback-${tone}`} role={tone === "error" ? "alert" : "status"}>
      <Icon size={18} aria-hidden="true" />
      {message}
    </div>
  );
}
