import { useState } from "react";
import { Lock, Zap } from "lucide-react";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import ConfirmPopup from "@/components/ui/ConfirmPopup";
import RatioBar from "@/components/ui/RatioBar";
import Tag from "@/components/ui/Tag";
import { useData } from "@/lib/data";

export default function SignalSelector({ log, onLocked }) {
  const data = useData();
  const [selected, setSelected] = useState(() => new Set());
  const [confirming, setConfirming] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const toggle = (taskId) =>
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(taskId) ? next.delete(taskId) : next.add(taskId);
      return next;
    });

  const lock = async () => {
    setSaving(true);
    setError("");
    try {
      onLocked(await data.snr.freezeSignal(log.date, [...selected]));
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  };

  return (
    <div className="animate-fade-up space-y-6" data-testid="snr-signal-selector">
      <Card className="p-5 sm:p-7">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-text-secondary">Tap the tasks you cannot miss today.</p>
          <span className="flex items-center gap-1.5 text-xs text-text-secondary"><Lock className="h-3.5 w-3.5" /> List locked</span>
        </div>
        <ul className="stagger space-y-2">
          {log.tasks.map((task, i) => {
            const on = selected.has(task.taskId);
            return (
              <li key={task.taskId}>
                <button
                  type="button"
                  onClick={() => toggle(task.taskId)}
                  aria-pressed={on}
                  data-testid={`snr-signal-toggle-${i}`}
                  className={`flex w-full items-center gap-4 rounded-2xl border px-4 py-3.5 text-left transition-colors ${
                    on ? "border-brand-gold/40 bg-surface-elevated" : "border-border bg-surface-elevated/40 hover:bg-surface-elevated"
                  }`}
                >
                  <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border transition-colors ${on ? "border-brand-gold/50 text-brand-gold" : "border-border text-text-secondary"}`}>
                    <Zap className="h-4 w-4" fill={on ? "currentColor" : "none"} />
                  </span>
                  <span className="flex-1 text-sm">{task.text}</span>
                  {on && <Tag dot="bg-brand-gold">Signal</Tag>}
                </button>
              </li>
            );
          })}
        </ul>
      </Card>

      <Card className="p-5 sm:p-7">
        <RatioBar signalCount={selected.size} totalCount={log.tasks.length} testId="snr-preview-ratio" />
      </Card>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-text-secondary" data-testid="snr-signal-count">{selected.size} of {log.tasks.length} marked as signal</p>
        <Button size="lg" onClick={() => setConfirming(true)} disabled={!selected.size} data-testid="snr-confirm-signal-btn">
          Confirm signal
        </Button>
      </div>

      <ConfirmPopup
        open={confirming}
        title="Are you sure these are the only important tasks?"
        message={`You marked ${selected.size} of ${log.tasks.length} tasks as signal. Once confirmed, your selection is locked for today.`}
        confirmLabel="Yes, lock signal"
        onConfirm={lock}
        onCancel={() => setConfirming(false)}
        loading={saving}
        error={error}
        testId="snr-confirm-signal"
      />
    </div>
  );
}
