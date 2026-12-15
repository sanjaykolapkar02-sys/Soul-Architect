import { useNavigate } from "react-router-dom";
import { CheckCircle2, Circle, Target, Zap } from "lucide-react";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Notice from "@/components/ui/Notice";
import EmptyState from "@/components/ui/EmptyState";
import RatioBar from "@/components/ui/RatioBar";
import PageHeader from "@/components/ui/PageHeader";
import Timeline, { TimelineSkeleton } from "@/components/ui/Timeline";
import { useResource } from "@/hooks/useResource";
import { useData } from "@/lib/data";
import { formatDay, relativeDayLabel } from "@/utils";

function ArchiveCard({ log }) {
  const tasks = [...log.tasks].sort((a, b) => Number(b.isSignal) - Number(a.isSignal));
  const chosen = !!log.signalFrozenAt;
  return (
    <Card className="p-5 sm:p-6" data-testid={`snr-archive-card-${log.date}`}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-sm">
        <span className="text-text">
          {chosen ? `${log.signalCount} signal · ${log.totalCount - log.signalCount} noise` : "Signal not chosen"}
        </span>
        {chosen && <span className="text-text-secondary" data-testid={`snr-archive-noise-${log.date}`}>Noise {Math.round(log.noisePercentage)}%</span>}
      </div>
      {chosen && <RatioBar signalCount={log.signalCount} totalCount={log.totalCount} size="sm" showLabels={false} testId={`snr-archive-ratio-${log.date}`} />}
      <ul className="mt-5 space-y-2">
        {tasks.map((t) => (
          <li key={t.taskId} className="flex items-center gap-3 text-sm">
            {t.isCompleted ? <CheckCircle2 className="h-4 w-4 shrink-0 text-success" /> : <Circle className="h-4 w-4 shrink-0 text-text-secondary/60" />}
            <span className={`flex-1 ${t.isCompleted ? "text-text-secondary line-through" : "text-text"}`}>{t.text}</span>
            {t.isSignal && <Zap className="h-3.5 w-3.5 shrink-0 text-brand-gold" aria-label="Signal" />}
          </li>
        ))}
      </ul>
    </Card>
  );
}

export default function SNRArchivePage() {
  const data = useData();
  const navigate = useNavigate();
  const { data: logs, loading, error } = useResource("snr-archive", data.snr.archive);
  const items = (logs || []).map((log) => ({
    key: log.date,
    label: relativeDayLabel(log.date),
    sublabel: `${formatDay(log.date, { weekday: "long" })} · ${log.totalCount} tasks`,
    content: <ArchiveCard log={log} />,
  }));

  return (
    <div data-testid="snr-archive-page">
      <PageHeader
        eyebrow="The last 30 days"
        title="SNR archive"
        actions={<Button icon={Target} onClick={() => navigate("/snr")} data-testid="snr-archive-today-btn">Today's SNR</Button>}
      />
      <div className="mb-10 h-px bg-border" />
      <div className="max-w-3xl">
        {loading && <TimelineSkeleton />}
        {error && <Notice tone="error" testId="snr-archive-error">{error}</Notice>}
        {!loading && !error && !items.length && (
          <EmptyState
            icon={Target}
            title="No SNR days yet"
            text="Triage today's tasks and your signal-to-noise history will build up here."
            testId="snr-archive-empty"
            action={<Button onClick={() => navigate("/snr")} data-testid="snr-archive-empty-cta">Start today's SNR</Button>}
          />
        )}
        {!!items.length && <Timeline items={items} testId="snr-timeline" />}
      </div>
    </div>
  );
}
