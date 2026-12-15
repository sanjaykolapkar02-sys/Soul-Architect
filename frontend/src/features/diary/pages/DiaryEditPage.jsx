import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, PencilLine } from "lucide-react";
import Button from "@/components/ui/Button";
import Skeleton from "@/components/ui/Skeleton";
import Notice from "@/components/ui/Notice";
import Tag from "@/components/ui/Tag";
import PageHeader, { HeaderNote } from "@/components/ui/PageHeader";
import FreeWriteForm from "@/features/diary/components/FreeWriteForm";
import QuestionForm from "@/features/diary/components/QuestionForm";
import { useResource } from "@/hooks/useResource";
import { useData } from "@/lib/data";
import { relativeDayLabel } from "@/utils";

export default function DiaryEditPage() {
  const { entryId } = useParams();
  const navigate = useNavigate();
  const data = useData();
  const { data: entry, loading, error, setData } = useResource(`diary-entry:${entryId}`, () => data.diary.get(entryId), { fresh: true });
  const backToArchive = () => navigate("/archive/diary");

  const save = async (values) => {
    const updated = await data.diary.update(entryId, values);
    setData(updated);
    backToArchive();
  };

  return (
    <div data-testid="diary-edit-page">
      <PageHeader
        eyebrow="Editing entry"
        title={entry ? relativeDayLabel(entry.date) : "Diary entry"}
        aside={
          entry && (
            <HeaderNote
              icon={PencilLine}
              title={entry.type === "question" ? "Question-based" : "Free write"}
              text="Save to keep your changes, or cancel to discard them."
            />
          )
        }
        actions={
          <Button variant="ghost" icon={ArrowLeft} onClick={backToArchive} data-testid="diary-edit-back-btn">
            Archive
          </Button>
        }
      />
      <div className="mb-8 h-px bg-border" />
      {entry?.type === "question" && <div className="mb-6"><Tag dot="bg-brand-gold">Question-based</Tag></div>}

      <div className="max-w-4xl">
        {loading && (
          <div className="space-y-4" data-testid="diary-edit-skeleton">
            <Skeleton className="h-16 w-full rounded-3xl" />
            <Skeleton className="h-80 w-full rounded-3xl" />
          </div>
        )}
        {error && !entry && <Notice tone="error" testId="diary-edit-error">{error}</Notice>}
        {entry && entry.type === "free" && (
          <FreeWriteForm initial={{ title: entry.title, content: entry.content }} onSubmit={save} onCancel={backToArchive} submitLabel="Save changes" />
        )}
        {entry && entry.type === "question" && (
          <QuestionForm initialAnswers={entry.answers} onSubmit={save} onCancel={backToArchive} submitLabel="Save changes" />
        )}
      </div>
    </div>
  );
}
