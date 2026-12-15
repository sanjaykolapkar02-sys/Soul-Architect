import { useMemo, useState } from "react";
import { CalendarCheck, Flame, Sprout, Trophy } from "lucide-react";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Notice from "@/components/ui/Notice";
import Skeleton from "@/components/ui/Skeleton";
import PageHeader, { DateRow, HeaderNote } from "@/components/ui/PageHeader";
import HabitSetupForm from "@/features/habit/components/HabitSetupForm";
import HabitCalendar from "@/features/habit/components/HabitCalendar";
import HabitStats from "@/features/habit/components/HabitStats";
import HabitRules from "@/features/habit/components/HabitRules";
import HabitHistory from "@/features/habit/components/HabitHistory";
import DailyLogModal from "@/features/habit/components/DailyLogModal";
import { buildHabitDays, countByStatus, currentStreak } from "@/features/habit/utils/streak";
import { HABIT_DURATION_DAYS } from "@/constants";
import { useResource } from "@/hooks/useResource";
import { useData } from "@/lib/data";
import { daysBetween, todayKey } from "@/utils";

function HabitSkeleton() {
  return (
    <div className="space-y-4" data-testid="habit-skeleton">
      <div className="grid gap-4 sm:grid-cols-3">
        {[0, 1, 2].map((i) => <Skeleton key={i} className="h-36 rounded-3xl" />)}
      </div>
      <Skeleton className="h-72 w-full rounded-3xl" />
    </div>
  );
}

export default function HabitPage() {
  const today = todayKey();
  const data = useData();
  const { data: state, loading, error, reload } = useResource(`habit:${today}`, () => data.habit.state(today));
  const [modalOpen, setModalOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState("");
  const [justCompleted, setJustCompleted] = useState(false);
  const active = state?.active;

  const days = useMemo(() => (active ? buildHabitDays(active, state.logs, today) : []), [active, state, today]);
  const todayIndex = active ? daysBetween(active.startDate, today) : 0;
  const todayDay = days[todayIndex];
  const yesterday = days[todayIndex - 1];
  const streak = days.length ? currentStreak(days, today) : 0;

  const run = async (fn) => {
    setBusy(true);
    setActionError("");
    try {
      await fn();
      setModalOpen(false);
      await reload();
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const logToday = (status) =>
    run(async () => {
      await data.habit.log(active.id, today, status);
      if (todayIndex === HABIT_DURATION_DAYS - 1) setJustCompleted(true);
    });
  const makeUp = (action) => run(() => data.habit.makeUp(active.id, today, yesterday.date, action));
  const create = async (body) => {
    await data.habit.create({ ...body, startDate: today });
    setJustCompleted(false);
    await reload();
  };
  const openModal = () => {
    setActionError("");
    setModalOpen(true);
  };

  if (loading) {
    return (
      <div data-testid="habit-page">
        <PageHeader eyebrow="Your 110-day commitment" title="Habit Tracker" />
        <DateRow date={today}>Loading your commitment…</DateRow>
        <HabitSkeleton />
      </div>
    );
  }

  if (error && !state) {
    return (
      <div data-testid="habit-page">
        <PageHeader eyebrow="Your 110-day commitment" title="Habit Tracker" />
        <Notice tone="error" testId="habit-load-error">{error}</Notice>
      </div>
    );
  }

  if (!active) {
    return (
      <div data-testid="habit-page">
        <PageHeader
          eyebrow="One commitment · 110 days"
          title="Set your habit"
          aside={<HeaderNote icon={Sprout} title="Built to bend, not break" text="A tolerance range and makeup actions protect your streak." />}
        />
        <DateRow date={today}>Your commitment starts <span className="ml-1 font-medium text-text">today</span></DateRow>
        {(justCompleted || state.history.length > 0) && (
          <Notice tone="success" icon={Trophy} className="mb-6" testId="habit-completed-notice">
            {justCompleted ? "You finished all 110 days. " : "Your last commitment is complete. "}Ready to choose the next one?
          </Notice>
        )}
        <HabitSetupForm onCreate={create} />
        <HabitHistory history={state.history} />
      </div>
    );
  }

  return (
    <div data-testid="habit-page">
      <PageHeader
        eyebrow="Your 110-day commitment"
        title={active.name}
        aside={<HeaderNote icon={Flame} title={streak ? "Keep it going!" : "Start your streak"} text={`${HABIT_DURATION_DAYS - todayIndex - 1} days left after today.`} />}
        actions={<Button icon={CalendarCheck} onClick={openModal} data-testid="habit-log-today-btn">Log today</Button>}
      />
      <DateRow date={today}>
        Day <span className="mx-1 font-medium text-text">{todayIndex + 1}</span> of {HABIT_DURATION_DAYS}
      </DateRow>

      {yesterday?.status === "missed" && (
        <Notice
          tone="warning"
          className="mb-6"
          testId="habit-makeup-banner"
          action={<Button size="sm" variant="ghost" onClick={openModal} data-testid="habit-makeup-banner-btn">Recover it</Button>}
        >
          Yesterday was missed. Complete a makeup action today to keep your streak alive.
        </Notice>
      )}

      <div className="space-y-5">
        <HabitStats streak={streak} dayNumber={todayIndex + 1} counts={countByStatus(days)} />
        <Card className="p-5 sm:p-7">
          <div className="mb-5 flex items-center justify-between">
            <p className="text-lg font-light">110-day calendar</p>
            <p className="text-xs text-text-secondary">Tap today to log it</p>
          </div>
          <HabitCalendar days={days} today={today} onOpenToday={openModal} />
        </Card>
        <HabitRules habit={active} />
      </div>
      <HabitHistory history={state.history} />

      <DailyLogModal
        open={modalOpen}
        onClose={() => !busy && setModalOpen(false)}
        habit={active}
        today={today}
        todayStatus={todayDay?.status}
        yesterday={yesterday}
        onLog={logToday}
        onMakeUp={makeUp}
        busy={busy}
        error={actionError}
      />
    </div>
  );
}
