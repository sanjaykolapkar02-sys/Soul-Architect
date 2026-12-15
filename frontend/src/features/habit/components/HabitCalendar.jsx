import { memo } from "react";
import { formatDay } from "@/utils";

const STYLES = {
  done: "border-success/40 bg-success/85 text-background",
  madeUp: "border-warning/40 bg-warning/85 text-background",
  missed: "border-danger/30 bg-danger/70 text-background",
  pending: "border-border bg-surface-elevated text-text",
  future: "border-border/60 bg-surface-elevated/50 text-text-secondary/60",
};

export const STATUS_LABEL = { done: "Done", madeUp: "Made up", missed: "Missed", pending: "Not logged yet", future: "Upcoming" };

const DayCell = memo(function DayCell({ day, isToday, onOpen }) {
  const label = `Day ${day.index + 1}, ${formatDay(day.date)}: ${STATUS_LABEL[day.status]}`;
  const cls = `flex aspect-square w-full items-center justify-center rounded-lg border text-[10px] font-semibold tabular-nums sm:text-xs ${STYLES[day.status]}`;
  if (isToday) {
    return (
      <button
        type="button"
        onClick={onOpen}
        aria-label={`${label}. Log today`}
        title={label}
        data-testid="habit-today-cell"
        data-status={day.status}
        className={`${cls} ring-2 ring-primary ring-offset-2 ring-offset-background transition-transform hover:scale-110`}
      >
        {day.index + 1}
      </button>
    );
  }
  return (
    <div title={label} aria-label={label} role="img" data-testid={`habit-day-${day.index + 1}`} data-status={day.status} className={cls}>
      {day.index + 1}
    </div>
  );
});

const LEGEND = [
  ["Done", "bg-success"],
  ["Made up", "bg-warning"],
  ["Missed", "bg-danger"],
  ["Upcoming", "bg-surface-elevated border border-border"],
];

export default function HabitCalendar({ days, today, onOpenToday }) {
  return (
    <div data-testid="habit-calendar">
      <div className="grid grid-cols-10 gap-1.5 sm:grid-cols-11 sm:gap-2 xl:grid-cols-[repeat(22,minmax(0,1fr))]">
        {days.map((day) => (
          <DayCell key={day.date} day={day} isToday={day.date === today} onOpen={onOpenToday} />
        ))}
      </div>
      <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-xs text-text-secondary">
        {LEGEND.map(([label, cls]) => (
          <span key={label} className="flex items-center gap-2"><span className={`h-2.5 w-2.5 rounded-[4px] ${cls}`} />{label}</span>
        ))}
        <span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-[4px] ring-2 ring-primary" />Today</span>
      </div>
    </div>
  );
}
