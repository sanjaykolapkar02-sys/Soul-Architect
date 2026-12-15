import { useState } from "react";
import { Plus, X } from "lucide-react";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Notice from "@/components/ui/Notice";
import { Field, Input } from "@/components/ui/Input";
import { HABIT_DURATION_DAYS } from "@/constants";

export default function HabitSetupForm({ onCreate }) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [threshold, setThreshold] = useState("");
  const [unit, setUnit] = useState("");
  const [actions, setActions] = useState([]);
  const [actionText, setActionText] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const addAction = () => {
    const value = actionText.trim();
    if (!value || actions.includes(value) || actions.length >= 10) return;
    setActions((list) => [...list, value]);
    setActionText("");
  };

  const submit = async (e) => {
    e.preventDefault();
    const makeupActions = actionText.trim() ? [...actions, actionText.trim()] : actions;
    if (!name.trim() || !description.trim() || !unit.trim() || !(Number(threshold) > 0)) {
      return setError("Fill in your habit and its tolerance range (the minimum must be above zero).");
    }
    if (!makeupActions.length) return setError("Add at least one makeup action.");
    setSaving(true);
    setError("");
    try {
      await onCreate({ name, toleranceRange: { description, thresholdValue: Number(threshold), unit }, makeupActions });
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="stagger grid gap-5 lg:grid-cols-2" data-testid="habit-setup-form">
      <Card className="space-y-6 p-6 sm:p-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-text-secondary">01 · The commitment</p>
          <p className="mt-2 text-sm text-text-secondary">One habit, {HABIT_DURATION_DAYS} days, starting today.</p>
        </div>
        <Field label="Habit" htmlFor="habit-name">
          <Input id="habit-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Run 10 km" maxLength={120} data-testid="habit-name-input" />
        </Field>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-text-secondary">02 · Tolerance range</p>
          <p className="mt-2 text-sm text-text-secondary">The reduced version that still counts on a low-energy day.</p>
        </div>
        <Field label="Description" htmlFor="habit-range-desc">
          <Input id="habit-range-desc" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="e.g. At least a short run" maxLength={300} data-testid="habit-range-description-input" />
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Minimum" htmlFor="habit-range-value">
            <Input id="habit-range-value" type="number" min="0" step="any" value={threshold} onChange={(e) => setThreshold(e.target.value)} placeholder="2" data-testid="habit-range-value-input" />
          </Field>
          <Field label="Unit" htmlFor="habit-range-unit">
            <Input id="habit-range-unit" value={unit} onChange={(e) => setUnit(e.target.value)} placeholder="km" maxLength={40} data-testid="habit-range-unit-input" />
          </Field>
        </div>
      </Card>

      <Card className="flex flex-col p-6 sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-text-secondary">03 · Makeup actions</p>
        <p className="mt-2 text-sm text-text-secondary">Decide now how you'll recover a fully missed day. Completing one keeps your streak alive.</p>
        <div className="mt-6 flex gap-3">
          <Input
            value={actionText}
            onChange={(e) => setActionText(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addAction())}
            placeholder="e.g. Run an extra 2 km tomorrow"
            maxLength={200}
            aria-label="New makeup action"
            data-testid="habit-makeup-input"
          />
          <Button variant="ghost" icon={Plus} onClick={addAction} disabled={!actionText.trim()} data-testid="habit-makeup-add-btn" className="shrink-0">
            Add
          </Button>
        </div>
        <ul className="mt-4 flex-1 space-y-2" data-testid="habit-makeup-list">
          {actions.map((a, i) => (
            <li key={a} className="flex items-center gap-3 rounded-2xl border border-border bg-surface-elevated/60 px-4 py-2.5 text-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-warning" />
              <span className="flex-1">{a}</span>
              <button type="button" onClick={() => setActions((list) => list.filter((x) => x !== a))} aria-label={`Remove ${a}`} data-testid={`habit-makeup-remove-${i}`} className="text-text-secondary hover:text-danger">
                <X className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
        {error && <Notice tone="error" className="mt-5" testId="habit-setup-error">{error}</Notice>}
        <Button type="submit" size="lg" loading={saving} className="mt-6 w-full" data-testid="habit-setup-submit-btn">
          Commit to {HABIT_DURATION_DAYS} days
        </Button>
      </Card>
    </form>
  );
}
