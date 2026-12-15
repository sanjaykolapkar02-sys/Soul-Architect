import { Trophy } from "lucide-react";
import Card from "@/components/ui/Card";
import { HABIT_DURATION_DAYS } from "@/constants";
import { addDays, formatDay } from "@/utils";

const fmt = (key) => formatDay(key, { day: "numeric", month: "short", year: "numeric" });

export default function HabitHistory({ history }) {
  if (!history.length) return null;
  return (
    <section className="mt-12" data-testid="habit-history">
      <h2 className="mb-4 text-xs font-semibold uppercase tracking-[0.14em] text-text-secondary">Past commitments</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        {history.map((h) => (
          <Card key={h.id} className="p-5" data-testid={`habit-history-${h.id}`}>
            <div className="flex items-start gap-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-surface-elevated">
                <Trophy className="h-4 w-4 text-brand-gold" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{h.name}</p>
                <p className="mt-0.5 text-xs text-text-secondary">
                  {fmt(h.startDate)} → {fmt(addDays(h.startDate, HABIT_DURATION_DAYS - 1))}
                </p>
                <div className="mt-3 flex flex-wrap gap-4 text-xs text-text-secondary">
                  <span><span className="text-success">●</span> {h.doneCount} done</span>
                  <span><span className="text-warning">●</span> {h.madeUpCount} made up</span>
                  <span><span className="text-danger">●</span> {h.missedCount} missed</span>
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </section>
  );
}
