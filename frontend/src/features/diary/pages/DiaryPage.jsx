import { useState } from "react";
import { Link } from "react-router-dom";
import { BookMarked, Feather, ListChecks, PenLine } from "lucide-react";
import Button from "@/components/ui/Button";
import Tabs from "@/components/ui/Tabs";
import Notice from "@/components/ui/Notice";
import PageHeader, { DateRow, HeaderNote } from "@/components/ui/PageHeader";
import FreeWriteForm from "@/features/diary/components/FreeWriteForm";
import QuestionForm from "@/features/diary/components/QuestionForm";
import { useDiaryEntries } from "@/features/diary/hooks/useDiary";
import { useData } from "@/lib/data";
import { todayKey } from "@/utils";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@clerk/react";

const MODES = [
  { value: "free", label: "Free write", icon: PenLine },
  { value: "question", label: "Question-based", icon: ListChecks },
];

export default function DiaryPage() {
  const today = todayKey();
  const data = useData();
  const navigate = useNavigate();
  const { data: entries, setData } = useDiaryEntries();
  const [mode, setMode] = useState("free");
  const [formKey, setFormKey] = useState(0);
  const [saved, setSaved] = useState(false);
  const { userId } = useAuth();
  const todayCount = (entries || []).filter((e) => e.date === today).length;
  const draftKey = (type) => `diary-draft:${userId}:${today}:${type}`;

  const save = async (values) => {
    const entry = await data.diary.create({ date: today, type: mode, ...values });
    try {
      sessionStorage.removeItem(draftKey(mode));
    } catch {}
    setData((list) => [entry, ...(list || [])]);
    setSaved(true);
    setFormKey((k) => k + 1);
  };

  const switchMode = (next) => {
    setMode(next);
    setSaved(false);
  };

  return (
    <div data-testid="diary-page">
      <PageHeader
        eyebrow="Your daily reflection"
        title="What's on your mind?"
        aside={<HeaderNote icon={Feather} title="Write it down" text="Free write, or answer your guided questions." />}
        actions={
          <Button variant="ghost" icon={BookMarked} onClick={() => navigate("/archive/diary")} data-testid="diary-open-archive-btn">
            Archive
          </Button>
        }
      />
      <DateRow date={today}>
        Today's entries <span className="ml-1 font-medium text-text" data-testid="diary-today-count">{todayCount}</span>
      </DateRow>

      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <Tabs items={MODES} value={mode} onChange={switchMode} testId="diary-mode-tabs" />
      </div>

      {saved && (
        <Notice
          tone="success"
          className="mb-6"
          testId="diary-saved-notice"
          action={<Link to="/archive/diary" className="text-sm font-semibold underline underline-offset-4">View archive</Link>}
        >
          Saved. Your entry is in the diary archive.
        </Notice>
      )}

      <div className="max-w-4xl">
        {mode === "free" ? (
          <FreeWriteForm key={`free-${formKey}`} draftKey={draftKey("free")} onSubmit={save} />
        ) : (
          <QuestionForm key={`question-${formKey}`} draftKey={draftKey("question")} onSubmit={save} />
        )}
      </div>
    </div>
  );
}
