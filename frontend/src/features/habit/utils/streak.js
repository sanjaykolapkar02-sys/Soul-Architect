import { addDays, daysBetween } from "@/utils";
import { HABIT_DURATION_DAYS } from "@/constants";

const KEEPS_STREAK = new Set(["done", "madeUp"]);

// Status for every day of the commitment; unlogged past days count as missed.
export function buildHabitDays(habit, logs, today) {
  const byDate = Object.fromEntries(logs.map((l) => [l.date, l]));
  return Array.from({ length: HABIT_DURATION_DAYS }, (_, i) => {
    const date = addDays(habit.startDate, i);
    const log = byDate[date];
    let status = "future";
    if (log) status = log.status;
    else if (date < today) status = "missed";
    else if (date === today) status = "pending";
    return { index: i, date, status, log };
  });
}

// Counts back from today; an unlogged today does not break the streak yet.
export function currentStreak(days, today) {
  const todayIndex = Math.min(daysBetween(days[0].date, today), days.length - 1);
  let streak = 0;
  for (let i = todayIndex; i >= 0; i -= 1) {
    const { status } = days[i];
    if (KEEPS_STREAK.has(status)) streak += 1;
    else if (status === "pending") continue;
    else break;
  }
  return streak;
}

export const countByStatus = (days) =>
  days.reduce((acc, d) => ({ ...acc, [d.status]: (acc[d.status] || 0) + 1 }), {});
