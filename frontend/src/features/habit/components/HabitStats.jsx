import { Flame } from "lucide-react";
import Card from "@/components/ui/Card";
import { HABIT_DURATION_DAYS } from "@/constants";

function CountRow({ label, value, dot, testId }) {
  return (
    <p className="flex items-center justify-between text-sm">
      <span className="flex items-center gap-2 text-text-secondary"><span className={`h-2 w-2 rounded-full ${dot}`} />{label}</span>
      <span className="font-medium tabular-nums" data-testid={testId}>{value}</span>
    </p>
  );
}

export default function HabitStats({ streak, dayNumber, counts }) {
  const pct = Math.round((dayNumber / HABIT_DURATION_DAYS) * 100);
  return (
    <div className="stagger grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <Card glow className="flex min-h-[150px] flex-col justify-between p-6" data-testid="habit-streak-card">
        <div className="flex items-center justify-between">
          <p className="text-sm">Current streak</p>
          <Flame className="h-5 w-5 text-brand-gold" />
        </div>
        <p className="text-5xl font-light tracking-tight">
          <span data-testid="habit-streak-value">{streak}</span>
          <span className="ml-2 text-lg text-text-secondary">{streak === 1 ? "day" : "days"}</span>
        </p>
      </Card>
      <Card className="flex min-h-[150px] flex-col justify-between p-6" data-testid="habit-progress-card">
        <p className="text-sm">Commitment</p>
        <div>
          <p className="text-5xl font-light tracking-tight">
            <span data-testid="habit-day-number">{dayNumber}</span>
            <span className="ml-1 text-lg text-text-secondary">/ {HABIT_DURATION_DAYS}</span>
          </p>
          <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-surface-elevated">
            <div className="h-full rounded-full bg-primary transition-[width] duration-700" style={{ width: `${pct}%` }} />
          </div>
        </div>
      </Card>
      <Card className="flex min-h-[150px] flex-col justify-center gap-3 p-6 sm:col-span-2 lg:col-span-1" data-testid="habit-counts-card">
        <CountRow label="Done" value={counts.done || 0} dot="bg-success" testId="habit-count-done" />
        <CountRow label="Made up" value={counts.madeUp || 0} dot="bg-warning" testId="habit-count-madeup" />
        <CountRow label="Missed" value={counts.missed || 0} dot="bg-danger" testId="habit-count-missed" />
      </Card>
    </div>
  );
}
