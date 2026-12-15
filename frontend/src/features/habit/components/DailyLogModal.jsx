import { CheckCircle2, Gauge, RotateCcw, XCircle } from "lucide-react";
import Modal from "@/components/ui/Modal";
import Notice from "@/components/ui/Notice";
import { STATUS_LABEL } from "@/features/habit/components/HabitCalendar";
import { formatDay } from "@/utils";

const TONES = { success: "text-success", danger: "text-danger", warning: "text-warning" };

function Option({ icon: Icon, tone, title, text, onClick, disabled, testId }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      data-testid={testId}
      className="flex w-full items-center gap-4 rounded-2xl border border-border bg-surface-elevated/50 px-4 py-3.5 text-left transition-colors hover:bg-surface-elevated disabled:opacity-50"
    >
      <Icon className={`h-5 w-5 shrink-0 ${TONES[tone]}`} />
      <span className="min-w-0">
        <span className="block text-sm font-medium text-text">{title}</span>
        {text && <span className="mt-0.5 block text-xs text-text-secondary">{text}</span>}
      </span>
    </button>
  );
}

export default function DailyLogModal({ open, onClose, habit, today, todayStatus, yesterday, onLog, onMakeUp, busy, error }) {
  const { description, thresholdValue, unit } = habit.toleranceRange;
  const canMakeUp = yesterday?.status === "missed";
  return (
    <Modal open={open} onClose={onClose} title={`How did ${formatDay(today)} go?`} testId="habit-log-modal">
      {todayStatus !== "pending" && (
        <p className="mb-4 text-sm text-text-secondary" data-testid="habit-log-current">
          Logged as <span className="font-medium text-text">{STATUS_LABEL[todayStatus]}</span>. Choose again to change it.
        </p>
      )}
      <div className="space-y-2.5">
        <Option icon={CheckCircle2} tone="success" title="I hit my goal" text={habit.name} onClick={() => onLog("done")} disabled={busy} testId="habit-log-done" />
        <Option icon={Gauge} tone="success" title="I met my tolerance range" text={`${description} · ${thresholdValue} ${unit}`} onClick={() => onLog("done")} disabled={busy} testId="habit-log-range" />
        <Option icon={XCircle} tone="danger" title="I missed today" text="Not even the tolerance range" onClick={() => onLog("missed")} disabled={busy} testId="habit-log-missed" />
      </div>
      {canMakeUp && (
        <div className="mt-6 border-t border-border pt-5" data-testid="habit-makeup-section">
          <p className="text-sm font-semibold">Recover yesterday · {formatDay(yesterday.date)}</p>
          <p className="mt-1 text-xs text-text-secondary">Completing one of your preset makeup actions keeps your streak alive.</p>
          <div className="mt-3 space-y-2">
            {habit.makeupActions.map((action, i) => (
              <Option key={action} icon={RotateCcw} tone="warning" title={action} onClick={() => onMakeUp(action)} disabled={busy} testId={`habit-makeup-option-${i}`} />
            ))}
          </div>
        </div>
      )}
      {error && <Notice tone="error" className="mt-4" testId="habit-log-error">{error}</Notice>}
    </Modal>
  );
}
