import { useState } from "react";
import Card from "@/components/ui/Card";
import Skeleton from "@/components/ui/Skeleton";
import Notice from "@/components/ui/Notice";
import Tag from "@/components/ui/Tag";
import { Textarea } from "@/components/ui/Input";
import { DEFAULT_DIARY_QUESTIONS } from "@/constants";
import { useCustomQuestions } from "@/features/diary/hooks/useDiary";
import CustomQuestionAdder from "@/features/diary/components/CustomQuestionAdder";
import FormFooter from "@/features/diary/components/FormFooter";
import { useDraft } from "@/hooks/useDraft";

function QuestionCard({ number, question, value, onChange }) {
  return (
    <Card className="p-5 sm:p-6" data-testid={`question-card-${question.id}`}>
      <div className="mb-4 flex items-start justify-between gap-4">
        <div className="flex items-start gap-4">
          <span className="pt-0.5 text-xs font-semibold tabular-nums text-text-secondary">{String(number).padStart(2, "0")}</span>
          <label htmlFor={`answer-${question.id}`} className="font-medium leading-snug text-text">
            {question.text}
          </label>
        </div>
        {question.isCustom && <Tag dot="bg-brand-gold">Your question</Tag>}
      </div>
      <Textarea
        id={`answer-${question.id}`}
        value={value}
        onChange={(e) => onChange(question.id, e.target.value)}
        rows={3}
        placeholder="Your answer…"
        data-testid={`answer-input-${question.id}`}
      />
    </Card>
  );
}

export default function QuestionForm({ initialAnswers = [], draftKey, onSubmit, onCancel, submitLabel = "Save entry" }) {
  const { data: custom, loading, error: loadError, add } = useCustomQuestions();
  const [answers, setAnswers] = useDraft(draftKey, Object.fromEntries(initialAnswers.map((a) => [a.questionId, a.answerText])));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const listed = [
    ...DEFAULT_DIARY_QUESTIONS.map((q) => ({ ...q, isCustom: false })),
    ...(custom || []).map((q) => ({ id: q.id, text: q.text, isCustom: true })),
  ];
  const known = new Set(listed.map((q) => q.id));
  // Saved answers whose question isn't loaded yet stay visible so saving never drops them.
  const questions = [
    ...listed,
    ...initialAnswers
      .filter((a) => !known.has(a.questionId))
      .map((a) => ({ id: a.questionId, text: a.questionText, isCustom: a.isCustomQuestion })),
  ];
  const answered = questions.filter((q) => (answers[q.id] || "").trim()).length;
  const setAnswer = (id, text) => setAnswers((prev) => ({ ...prev, [id]: text }));

  const submit = async (e) => {
    e.preventDefault();
    const payload = questions
      .map((q) => ({ questionId: q.id, questionText: q.text, answerText: answers[q.id] || "", isCustomQuestion: q.isCustom }))
      .filter((a) => a.answerText.trim());
    if (!payload.length) return setError("Answer at least one question before saving.");
    setSaving(true);
    setError("");
    try {
      await onSubmit({ answers: payload });
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} data-testid="question-form">
      <div className="stagger space-y-4">
        {questions.map((q, i) => (
          <QuestionCard key={q.id} number={i + 1} question={q} value={answers[q.id] || ""} onChange={setAnswer} />
        ))}
        {loading && <Skeleton className="h-40 w-full rounded-3xl" />}
        {loadError && <Notice tone="error">Couldn't load your custom questions: {loadError}</Notice>}
        <CustomQuestionAdder onAdd={add} />
      </div>
      <FormFooter
        meta={`${answered} of ${questions.length} answered`}
        error={error}
        saving={saving}
        onCancel={onCancel}
        submitLabel={submitLabel}
        testId="question"
      />
    </form>
  );
}
