import { Check } from "lucide-react";
import Tag from "@/components/ui/Tag";

export default function TaskRow({ task, index, onToggle }) {
  return (
    <li>
      <button
        type="button"
        onClick={() => onToggle(task)}
        aria-pressed={task.isCompleted}
        aria-label={`${task.isCompleted ? "Mark not done" : "Mark done"}: ${task.text}`}
        data-testid={`snr-task-toggle-${index}`}
        className="group flex w-full items-center gap-4 rounded-2xl border border-border bg-surface-elevated/40 px-4 py-3.5 text-left transition-colors hover:bg-surface-elevated"
      >
        <span
          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border transition-colors duration-300 ${
            task.isCompleted ? "border-success bg-success text-background" : "border-border group-hover:border-text-secondary"
          }`}
        >
          {task.isCompleted && <Check className="h-4 w-4" strokeWidth={3} />}
        </span>
        <span className="min-w-0 flex-1 text-sm">
          <span className={`strike ${task.isCompleted ? "text-text-secondary" : "text-text"}`} data-done={task.isCompleted} data-testid={`snr-task-text-${index}`}>
            {task.text}
          </span>
        </span>
        {task.isSignal && <Tag dot="bg-brand-gold">Signal</Tag>}
      </button>
    </li>
  );
}
