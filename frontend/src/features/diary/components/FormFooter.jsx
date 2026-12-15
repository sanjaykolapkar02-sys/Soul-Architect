import Button from "@/components/ui/Button";
import Notice from "@/components/ui/Notice";

export default function FormFooter({ meta, error, saving, onCancel, submitLabel, testId }) {
  return (
    <div className="mt-6 space-y-4">
      {error && <Notice tone="error" testId={`${testId}-error`}>{error}</Notice>}
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-text-secondary">{meta}</p>
        <div className="flex flex-col-reverse gap-3 sm:flex-row">
          {onCancel && (
            <Button variant="ghost" onClick={onCancel} disabled={saving} data-testid={`${testId}-cancel`}>
              Cancel
            </Button>
          )}
          <Button type="submit" size="lg" loading={saving} data-testid={`${testId}-save`}>
            {submitLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
