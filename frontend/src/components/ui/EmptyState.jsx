import Card from "@/components/ui/Card";

export default function EmptyState({ icon: Icon, title, text, action, testId = "empty-state" }) {
  return (
    <Card className="animate-fade-up flex flex-col items-start gap-4 p-8 sm:p-10" data-testid={testId}>
      <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-border bg-surface-elevated">
        <Icon className="h-5 w-5 text-brand-gold" />
      </span>
      <div>
        <p className="text-lg font-medium">{title}</p>
        <p className="mt-1 text-sm text-text-secondary">{text}</p>
      </div>
      {action}
    </Card>
  );
}
