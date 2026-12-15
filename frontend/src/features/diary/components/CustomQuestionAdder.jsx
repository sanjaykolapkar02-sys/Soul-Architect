import { useState } from "react";
import { Plus } from "lucide-react";
import Button from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import Notice from "@/components/ui/Notice";

export default function CustomQuestionAdder({ onAdd }) {
  const [text, setText] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const submit = async () => {
    if (!text.trim()) return;
    setSaving(true);
    setError("");
    try {
      await onAdd(text.trim());
      setText("");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="rounded-3xl border border-dashed border-border p-5 sm:p-6" data-testid="custom-question-adder">
      <p className="text-sm font-medium">Add your own question</p>
      <p className="mt-1 text-xs text-text-secondary">It joins the default set for every future reflection.</p>
      <div className="mt-4 flex flex-col gap-3 sm:flex-row">
        <Input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), submit())}
          placeholder="e.g. Who did I make time for today?"
          maxLength={300}
          aria-label="New custom question"
          data-testid="custom-question-input"
        />
        <Button variant="ghost" icon={Plus} onClick={submit} loading={saving} disabled={!text.trim()} data-testid="custom-question-add-btn" className="shrink-0">
          Add question
        </Button>
      </div>
      {error && <Notice tone="error" className="mt-3">{error}</Notice>}
    </div>
  );
}
