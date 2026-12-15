const BASE =
  "w-full rounded-xl border bg-surface-elevated px-4 text-text placeholder:text-text-secondary/60 transition-colors focus:outline-none focus:border-primary/70 focus:ring-2 focus:ring-primary/15 disabled:opacity-50";

export function Input({ error, className = "", ...props }) {
  return (
    <input
      aria-invalid={!!error}
      className={`${BASE} h-11 ${error ? "border-danger" : "border-border"} ${className}`}
      {...props}
    />
  );
}

export function Textarea({ error, className = "", ...props }) {
  return (
    <textarea
      aria-invalid={!!error}
      className={`${BASE} resize-y py-3 leading-relaxed ${error ? "border-danger" : "border-border"} ${className}`}
      {...props}
    />
  );
}

export function Field({ label, hint, htmlFor, children }) {
  return (
    <div className="space-y-2">
      <label htmlFor={htmlFor} className="block text-sm font-medium text-text">
        {label}
      </label>
      {children}
      {hint && <p className="text-xs text-text-secondary">{hint}</p>}
    </div>
  );
}
