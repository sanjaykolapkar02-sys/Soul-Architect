import { Check, Lock } from "lucide-react";

const STEPS = ["List tasks", "Pick signal", "Execute"];

export default function SNRSteps({ stage }) {
  return (
    <ol className="flex flex-wrap items-center gap-2" data-testid="snr-steps">
      {STEPS.map((label, i) => {
        const state = i < stage ? "done" : i === stage ? "current" : "next";
        return (
          <li
            key={label}
            data-testid={`snr-step-${i + 1}`}
            data-state={state}
            className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
              state === "current" ? "border-primary/40 bg-surface-elevated text-text" : "border-border text-text-secondary"
            }`}
          >
            <span
              className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] ${
                state === "done" ? "bg-success/20 text-success" : state === "current" ? "bg-primary text-background" : "bg-surface-elevated"
              }`}
            >
              {state === "done" ? <Check className="h-3 w-3" /> : i + 1}
            </span>
            {label}
            {state === "done" && i < 2 && <Lock className="h-3 w-3" />}
          </li>
        );
      })}
    </ol>
  );
}
