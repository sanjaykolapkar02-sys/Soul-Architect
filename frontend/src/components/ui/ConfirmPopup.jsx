import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import Notice from "@/components/ui/Notice";

export default function ConfirmPopup({
  open,
  title,
  message,
  children,
  confirmLabel = "Confirm",
  cancelLabel = "Go back",
  onConfirm,
  onCancel,
  loading = false,
  error = "",
  testId = "confirm-popup",
}) {
  const cancel = () => !loading && onCancel();
  return (
    <Modal open={open} onClose={cancel} title={title} testId={testId}>
      <p className="leading-relaxed text-text-secondary" data-testid={`${testId}-message`}>{message}</p>
      {children}
      {error && <Notice tone="error" className="mt-4">{error}</Notice>}
      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button variant="ghost" onClick={cancel} disabled={loading} data-testid={`${testId}-cancel`}>
          {cancelLabel}
        </Button>
        <Button onClick={onConfirm} loading={loading} data-testid={`${testId}-confirm`}>
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  );
}
