export default function Tabs({ items, value, onChange, testId = "tabs" }) {
  return (
    <div role="tablist" className="inline-flex gap-1 rounded-2xl border border-border bg-surface p-1" data-testid={testId}>
      {items.map(({ value: itemValue, label, icon: Icon }) => {
        const active = itemValue === value;
        return (
          <button
            key={itemValue}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(itemValue)}
            data-testid={`${testId}-${itemValue}`}
            className={`inline-flex h-10 items-center gap-2 rounded-xl px-4 text-sm font-medium transition-colors ${
              active
                ? "bg-surface-elevated text-text shadow-[inset_0_1px_0_rgb(255_255_255/0.06)]"
                : "text-text-secondary hover:text-text"
            }`}
          >
            {Icon && <Icon className={`h-4 w-4 ${active ? "text-primary" : ""}`} />}
            {label}
          </button>
        );
      })}
    </div>
  );
}
