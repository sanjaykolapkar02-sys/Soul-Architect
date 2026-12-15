import { useState } from "react";
import { PartyPopper, Zap } from "lucide-react";
import Card from "@/components/ui/Card";
import Notice from "@/components/ui/Notice";
import RatioBar from "@/components/ui/RatioBar";
import TaskRow from "@/features/snr/components/TaskRow";
import { celebrate, signalProgress } from "@/features/snr/utils";
import { useData } from "@/lib/data";

function Stat({ label, value, unit, glow, testId }) {
  return (
    <Card glow={glow} className="flex min-h-[140px] flex-col justify-between p-6" data-testid={testId}>
      <p className="text-sm text-text">{label}</p>
      <p className="text-5xl font-light tracking-tight">
        {value}
        {unit && <span className="ml-1 text-xl text-text-secondary">{unit}</span>}
      </p>
    </Card>
  );
}

export default function SNRLockedView({ log, onChange }) {
  const data = useData();
  const [error, setError] = useState("");
  const progress = signalProgress(log);
  const signal = log.tasks.filter((t) => t.isSignal);
  const noise = log.tasks.filter((t) => !t.isSignal);
  const indexOf = (task) => log.tasks.indexOf(task);

  const toggle = async (task) => {
    const next = { ...log, tasks: log.tasks.map((t) => (t.taskId === task.taskId ? { ...t, isCompleted: !t.isCompleted } : t)) };
    if (!progress.allDone && signalProgress(next).allDone) celebrate();
    onChange(next);
    setError("");
    try {
      onChange(await data.snr.setCompleted(log.date, task.taskId, !task.isCompleted));
    } catch (err) {
      onChange(log);
      setError(err.message);
    }
  };

  const section = (title, tasks, testId) =>
    tasks.length > 0 && (
      <div data-testid={testId}>
        <p className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-text-secondary">
          {title === "Signal" && <Zap className="h-3.5 w-3.5 text-brand-gold" />}
          {title} · {tasks.length}
        </p>
        <ul className="space-y-2">
          {tasks.map((t) => <TaskRow key={t.taskId} task={t} index={indexOf(t)} onToggle={toggle} />)}
        </ul>
      </div>
    );

  return (
    <div className="space-y-6" data-testid="snr-locked-view">
      <div className="stagger grid gap-4 sm:grid-cols-3">
        <Stat label="Signal tasks" value={log.signalCount} glow testId="snr-stat-signal" />
        <Stat label="Noise" value={Math.round(log.noisePercentage)} unit="%" testId="snr-stat-noise" />
        <Stat label="Signal done" value={`${progress.done}/${progress.total}`} testId="snr-stat-done" />
      </div>

      <Card className="p-5 sm:p-7">
        <RatioBar signalCount={log.signalCount} totalCount={log.totalCount} testId="snr-ratio-bar" />
      </Card>

      {progress.allDone && (
        <Notice tone="success" icon={PartyPopper} testId="snr-all-done-notice">
          Every signal task is done. That's the part of today that mattered.
        </Notice>
      )}
      {error && <Notice tone="error">{error}</Notice>}

      <Card className="space-y-8 p-5 sm:p-7">
        {section("Signal", signal, "snr-signal-section")}
        {section("Noise", noise, "snr-noise-section")}
      </Card>
    </div>
  );
}
