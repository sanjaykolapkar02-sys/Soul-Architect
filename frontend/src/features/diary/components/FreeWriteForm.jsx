import { useState } from "react";
import Card from "@/components/ui/Card";
import FormFooter from "@/features/diary/components/FormFooter";
import { useDraft } from "@/hooks/useDraft";

const EMPTY = { title: "", content: "" };

export default function FreeWriteForm({ initial = EMPTY, draftKey, onSubmit, onCancel, submitLabel = "Save entry" }) {
  const [draft, setDraft] = useDraft(draftKey, initial);
  const { title, content } = draft;
  const setTitle = (value) => setDraft((d) => ({ ...d, title: value }));
  const setContent = (value) => setDraft((d) => ({ ...d, content: value }));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const words = content.trim() ? content.trim().split(/\s+/).length : 0;

  const submit = async (e) => {
    e.preventDefault();
    if (!title.trim() && !content.trim()) return setError("Write a title or some text before saving.");
    setSaving(true);
    setError("");
    try {
      await onSubmit({ title, content });
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} data-testid="free-write-form" className="animate-fade-up">
      <Card className="p-6 sm:p-9">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Give today a title"
          aria-label="Entry title"
          maxLength={200}
          data-testid="free-write-title-input"
          className="w-full bg-transparent text-2xl font-light tracking-tight text-text placeholder:text-text-secondary/50 focus:outline-none sm:text-3xl"
        />
        <div className="my-6 h-px bg-border" />
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Write whatever is on your mind…"
          aria-label="Entry text"
          data-testid="free-write-content-input"
          className="min-h-[300px] w-full resize-y bg-transparent text-base leading-8 text-text placeholder:text-text-secondary/50 focus:outline-none sm:min-h-[360px]"
        />
      </Card>
      <FormFooter
        meta={`${words} ${words === 1 ? "word" : "words"}`}
        error={error}
        saving={saving}
        onCancel={onCancel}
        submitLabel={submitLabel}
        testId="free-write"
      />
    </form>
  );
}
