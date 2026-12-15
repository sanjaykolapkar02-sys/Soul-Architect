import { ArrowUpRight, ListChecks, PenLine } from "lucide-react";
import Card from "@/components/ui/Card";
import Tag from "@/components/ui/Tag";

const timeOf = (iso) => new Date(iso).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });

export default function DiaryEntryCard({ entry, onOpen }) {
  const isQuestion = entry.type === "question";
  const first = entry.answers?.[0];
  const title = isQuestion ? "Guided reflection" : entry.title || "Untitled entry";
  const snippet = isQuestion ? first && `${first.questionText} — ${first.answerText}` : entry.content;
  const Icon = isQuestion ? ListChecks : PenLine;

  return (
    <Card
      as="button"
      type="button"
      onClick={() => onOpen(entry)}
      data-testid={`diary-entry-card-${entry.id}`}
      className="group block w-full p-5 text-left transition-[border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-primary/30 sm:p-6"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 items-start gap-4">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-surface-elevated">
            <Icon className="h-4 w-4 text-primary" />
          </span>
          <div className="min-w-0">
            <p className="truncate font-medium text-text">{title}</p>
            <p className="mt-0.5 text-xs text-text-secondary">
              {timeOf(entry.createdAt)}
              {isQuestion && ` · ${entry.answers.length} answered`}
              {entry.updatedAt !== entry.createdAt && " · edited"}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {isQuestion && <Tag dot="bg-brand-gold" testId={`diary-entry-tag-${entry.id}`}>Question-based</Tag>}
          <ArrowUpRight className="h-4 w-4 text-text-secondary transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </div>
      </div>
      {snippet && <p className="mt-4 line-clamp-2 text-sm leading-relaxed text-text-secondary">{snippet}</p>}
    </Card>
  );
}
