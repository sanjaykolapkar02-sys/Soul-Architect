import { parseDayKey } from "@/utils";

export default function PageHeader({ eyebrow, title, aside, actions, testId = "page-header" }) {
  return (
    <section className="animate-fade-up flex flex-col gap-6 pb-7 pt-4 lg:flex-row lg:items-center lg:justify-between" data-testid={testId}>
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:gap-8">
        <div className="min-w-0">
          <p className="text-sm text-text-secondary">{eyebrow}</p>
          <h1 className="mt-1.5 text-3xl font-light tracking-tight text-text sm:text-[40px] sm:leading-[1.1]" data-testid={`${testId}-title`}>
            {title}
          </h1>
        </div>
        {aside && <div className="hidden h-14 w-px bg-border sm:block" />}
        {aside}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-3">{actions}</div>}
    </section>
  );
}

export function HeaderNote({ icon: Icon, title, text, testId = "header-note" }) {
  return (
    <div className="flex items-center gap-4" data-testid={testId}>
      <span className="glass flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl">
        <Icon className="h-5 w-5 text-brand-gold" />
      </span>
      <div>
        <p className="text-sm font-semibold text-text">{title}</p>
        <p className="mt-0.5 text-xs text-text-secondary">{text}</p>
      </div>
    </div>
  );
}

export function DateRow({ date, children, right, testId = "date-row" }) {
  const d = parseDayKey(date);
  return (
    <div className="animate-fade-up mb-8 flex items-center justify-between gap-4 border-y border-border py-4" data-testid={testId}>
      <div className="flex items-center gap-4">
        <div className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-xl border border-border bg-surface leading-tight">
          <span className="text-lg font-medium">{d.getDate()}</span>
          <span className="text-[11px] text-text-secondary">{d.toLocaleDateString(undefined, { month: "short" })}</span>
        </div>
        <div className="text-sm text-text-secondary sm:text-base">{children}</div>
      </div>
      {right}
    </div>
  );
}
