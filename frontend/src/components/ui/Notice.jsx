import { AlertCircle, CheckCircle2, Info, TriangleAlert } from "lucide-react";

const TONES = {
  error: { cls: "border-danger/30 bg-danger/10 text-danger", icon: AlertCircle },
  success: { cls: "border-success/30 bg-success/10 text-success", icon: CheckCircle2 },
  warning: { cls: "border-warning/30 bg-warning/10 text-warning", icon: TriangleAlert },
  info: { cls: "border-border bg-surface text-text-secondary", icon: Info },
};

export default function Notice({ tone = "info", icon, action, className = "", testId, children }) {
  const { cls, icon: DefaultIcon } = TONES[tone];
  const Icon = icon || DefaultIcon;
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      data-testid={testId || `notice-${tone}`}
      className={`animate-fade-in flex flex-col gap-3 rounded-2xl border px-4 py-3 text-sm sm:flex-row sm:items-center ${cls} ${className}`}
    >
      <div className="flex flex-1 items-start gap-3">
        <Icon className="mt-0.5 h-4 w-4 shrink-0" />
        <div className="flex-1 leading-relaxed">{children}</div>
      </div>
      {action}
    </div>
  );
}
