import { useEffect, useState } from "react";
import { useAuth } from "@clerk/react";
import { Lock, Plus, X } from "lucide-react";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import ConfirmPopup from "@/components/ui/ConfirmPopup";
import { Input } from "@/components/ui/Input";
import { MAX_SNR_TASKS } from "@/constants";
import { useData } from "@/lib/data";

const readDraft = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key)) || [];
  } catch {
    return [];
  }
};

export default function TaskEntryForm({ date, onLocked }) {
  const data = useData();
  const { userId } = useAuth();
  const draftKey = `snr-draft:${userId}:${date}`;
  const [tasks, setTasks] = useState(() => readDraft(draftKey));
  const [text, setText] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const remaining = MAX_SNR_TASKS - tasks.length;

  useEffect(() => localStorage.setItem(draftKey, JSON.stringify(tasks)), [draftKey, tasks]);

  const add = (e) => {
    e.preventDefault();
    const value = text.trim();
    if (!value || remaining <= 0) return;
    setTasks((list) => [...list, { id: `${Date.now()}-${Math.random()}`, text: value }]);
    setText("");
  };

  const lock = async () => {
    setSaving(true);
    setError("");
    try {
      const log = await data.snr.create(date, tasks.map((t) => t.text));
      localStorage.removeItem(draftKey);
      onLocked(log);
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  };

  return (
    <div className="animate-fade-up space-y-6" data-testid="snr-task-entry">
      <Card className="p-5 sm:p-7">
        <form onSubmit={add} className="flex flex-col gap-3 sm:flex-row">
          <Input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={remaining > 0 ? "Add something you plan to do today" : "You've reached today's 15-task limit"}
            disabled={remaining <= 0}
            maxLength={200}
            aria-label="New task"
            data-testid="snr-task-input"
          />
          <Button type="submit" variant="ghost" icon={Plus} disabled={!text.trim() || remaining <= 0} data-testid="snr-add-task-btn" className="shrink-0">
            Add task
          </Button>
        </form>
        <div className="mt-4 flex items-center justify-between text-xs text-text-secondary">
          <span data-testid="snr-task-count">{tasks.length} / {MAX_SNR_TASKS} tasks</span>
          <span>{remaining > 0 ? `${remaining} slots left` : "Limit reached"}</span>
        </div>

        {tasks.length > 0 && (
          <ul className="stagger mt-5 space-y-2" data-testid="snr-draft-list">
            {tasks.map((task, i) => (
              <li key={task.id} className="flex items-center gap-4 rounded-2xl border border-border bg-surface-elevated/60 px-4 py-3" data-testid={`snr-draft-task-${i}`}>
                <span className="w-5 text-xs tabular-nums text-text-secondary">{String(i + 1).padStart(2, "0")}</span>
                <span className="flex-1 text-sm">{task.text}</span>
                <button
                  type="button"
                  onClick={() => setTasks((list) => list.filter((t) => t.id !== task.id))}
                  aria-label={`Remove ${task.text}`}
                  data-testid={`snr-remove-task-${i}`}
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-text-secondary transition-colors hover:bg-surface hover:text-danger"
                >
                  <X className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="flex items-center gap-2 text-xs text-text-secondary">
          <Lock className="h-3.5 w-3.5" /> Saving locks the list for the rest of the day.
        </p>
        <Button size="lg" onClick={() => setConfirming(true)} disabled={!tasks.length} data-testid="snr-save-tasks-btn">
          Save list
        </Button>
      </div>

      <ConfirmPopup
        open={confirming}
        title="Lock today's list?"
        message={`Confirm you have these ${tasks.length} ${tasks.length === 1 ? "task" : "tasks"}. Once confirmed, nothing can be edited or added for the rest of the day.`}
        confirmLabel="Confirm & lock"
        onConfirm={lock}
        onCancel={() => setConfirming(false)}
        loading={saving}
        error={error}
        testId="snr-confirm-tasks"
      >
        <ul className="mt-4 max-h-52 space-y-1.5 overflow-y-auto rounded-2xl border border-border bg-background/40 p-3 text-sm">
          {tasks.map((t, i) => (
            <li key={t.id} className="flex gap-3"><span className="text-text-secondary tabular-nums">{i + 1}.</span>{t.text}</li>
          ))}
        </ul>
      </ConfirmPopup>
    </div>
  );
}
