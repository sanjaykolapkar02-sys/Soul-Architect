import { useNavigate } from "react-router-dom";
import { History, ListPlus, PartyPopper, Sparkles, Zap } from "lucide-react";
import Button from "@/components/ui/Button";
import Notice from "@/components/ui/Notice";
import Skeleton from "@/components/ui/Skeleton";
import PageHeader, { DateRow, HeaderNote } from "@/components/ui/PageHeader";
import SNRSteps from "@/features/snr/components/SNRSteps";
import TaskEntryForm from "@/features/snr/components/TaskEntryForm";
import SignalSelector from "@/features/snr/components/SignalSelector";
import SNRLockedView from "@/features/snr/components/SNRLockedView";
import { signalProgress } from "@/features/snr/utils";
import { useResource } from "@/hooks/useResource";
import { useData } from "@/lib/data";
import { todayKey } from "@/utils";

const NOTES = [
  { icon: ListPlus, title: "List everything", text: "Up to 15 tasks. Saving locks the list for today." },
  { icon: Zap, title: "Find the signal", text: "Mark only the tasks you truly cannot miss." },
  { icon: Sparkles, title: "Keep it going!", text: "Cross off your signal tasks through the day." },
];

export default function SNRPage() {
  const today = todayKey();
  const data = useData();
  const navigate = useNavigate();
  const { data: log, loading, error, setData } = useResource(`snr:${today}`, () => data.snr.get(today));
  const stage = !log ? 0 : !log.signalFrozenAt ? 1 : 2;
  const progress = log?.signalFrozenAt ? signalProgress(log) : null;
  const note = progress?.allDone
    ? { icon: PartyPopper, title: "Signal cleared!", text: "Everything that mattered today is done." }
    : NOTES[stage];

  return (
    <div data-testid="snr-page">
      <PageHeader
        eyebrow="Your daily triage"
        title="Signal over noise"
        aside={!loading && <HeaderNote {...note} testId="snr-header-note" />}
        actions={<Button variant="ghost" icon={History} onClick={() => navigate("/archive/snr")} data-testid="snr-open-archive-btn">Archive</Button>}
      />
      <DateRow date={today} right={!loading && <div className="hidden sm:block"><SNRSteps stage={stage} /></div>}>
        Your daily signal{" "}
        <span className="ml-1 font-medium text-text" data-testid="snr-progress-summary">
          {progress ? `${progress.done}/${progress.total}` : "—"}
        </span>{" "}
        {progress && "completed"}
      </DateRow>
      {!loading && <div className="mb-6 sm:hidden"><SNRSteps stage={stage} /></div>}

      <div>
        {loading && (
          <div className="space-y-4" data-testid="snr-skeleton">
            <Skeleton className="h-36 w-full rounded-3xl" />
            <Skeleton className="h-56 w-full rounded-3xl" />
          </div>
        )}
        {error && !loading && <Notice tone="error" testId="snr-load-error">{error}</Notice>}
        {!loading && !error && stage === 0 && <TaskEntryForm date={today} onLocked={setData} />}
        {!loading && stage === 1 && <SignalSelector log={log} onLocked={setData} />}
        {!loading && stage === 2 && <SNRLockedView log={log} onChange={setData} />}
      </div>
    </div>
  );
}
