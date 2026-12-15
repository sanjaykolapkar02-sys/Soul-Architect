import { useNavigate } from "react-router-dom";
import { BookOpen, PenLine } from "lucide-react";
import Button from "@/components/ui/Button";
import Notice from "@/components/ui/Notice";
import EmptyState from "@/components/ui/EmptyState";
import PageHeader from "@/components/ui/PageHeader";
import Timeline, { TimelineSkeleton } from "@/components/ui/Timeline";
import DiaryEntryCard from "@/features/diary/components/DiaryEntryCard";
import { useDiaryEntries } from "@/features/diary/hooks/useDiary";
import { formatDay, groupByDate, relativeDayLabel } from "@/utils";

export default function DiaryArchivePage() {
  const navigate = useNavigate();
  const { data: entries, loading, error } = useDiaryEntries();
  const groups = groupByDate(entries || []);
  const open = (entry) => navigate(`/diary/entry/${entry.id}`);

  const items = groups.map((g) => ({
    key: g.date,
    label: relativeDayLabel(g.date),
    sublabel: `${formatDay(g.date, { weekday: "long" })} · ${g.items.length} ${g.items.length === 1 ? "entry" : "entries"}`,
    content: (
      <div className="space-y-3">
        {g.items.map((entry) => <DiaryEntryCard key={entry.id} entry={entry} onOpen={open} />)}
      </div>
    ),
  }));

  return (
    <div data-testid="diary-archive-page">
      <PageHeader
        eyebrow="Everything you've written"
        title="Diary archive"
        actions={<Button icon={PenLine} onClick={() => navigate("/diary")} data-testid="diary-archive-write-btn">Write today</Button>}
      />
      <div className="mb-10 h-px bg-border" />
      <div className="max-w-3xl">
        {loading && <TimelineSkeleton />}
        {error && <Notice tone="error" testId="diary-archive-error">{error}</Notice>}
        {!loading && !error && !items.length && (
          <EmptyState
            icon={BookOpen}
            title="No diary entries yet"
            text="Write your first one today — it will appear here, grouped by date."
            testId="diary-archive-empty"
            action={<Button onClick={() => navigate("/diary")} data-testid="diary-archive-empty-cta">Start writing</Button>}
          />
        )}
        {!!items.length && <Timeline items={items} testId="diary-timeline" />}
      </div>
    </div>
  );
}
