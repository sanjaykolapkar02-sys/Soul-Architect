import { ArrowLeft, ArrowRight } from "lucide-react";
import Button from "@/components/ui/Button";

export default function TourCard({ step, index, total, onNext, onBack, onSkip, cardRef, style, visible }) {
  const Icon = step.icon;
  const last = index === total - 1;
  return (
    <div
      ref={cardRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="tour-title"
      data-testid="tour-card"
      style={style}
      className={`tour-glass fixed z-[72] w-[calc(100vw-2rem)] max-w-sm rounded-3xl p-6 transition-[top,left,opacity] duration-500 ease-out ${
        visible ? "opacity-100" : "pointer-events-none opacity-0"
      }`}
    >
      <div className="flex items-center justify-between">
        <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-white/5">
          <Icon className="h-5 w-5 text-brand-gold" />
        </span>
        {!last && (
          <button type="button" onClick={onSkip} data-testid="tour-skip-btn" className="rounded-lg px-2 py-1 text-xs font-medium text-text-secondary transition-colors hover:text-text">
            Skip tour
          </button>
        )}
      </div>

      <div key={step.id} className="animate-fade-in">
        <p className="mt-5 text-xs font-medium text-text-secondary" data-testid="tour-step-label">
          Step {index + 1} of {total}
        </p>
        <h2 id="tour-title" className="mt-1.5 text-xl font-light tracking-tight text-text" data-testid="tour-step-title">
          {step.title}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-text-secondary">{step.body}</p>
        {step.points && (
          <ul className="mt-4 space-y-2">
            {step.points.map((point) => (
              <li key={point} className="flex gap-2.5 text-sm text-text">
                <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-brand-gold" />
                {point}
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="mt-6 flex items-center justify-between gap-3">
        <div className="flex items-center gap-1.5" aria-hidden="true">
          {Array.from({ length: total }, (_, i) => (
            <span key={i} className={`h-1.5 rounded-full transition-[width,background-color] duration-300 ${i === index ? "w-5 bg-primary" : "w-1.5 bg-white/15"}`} />
          ))}
        </div>
        <div className="flex gap-2">
          {index > 0 && <Button variant="ghost" size="sm" icon={ArrowLeft} onClick={onBack} aria-label="Previous step" data-testid="tour-back-btn" />}
          <Button size="sm" onClick={onNext} data-testid="tour-next-btn">
            {last ? step.cta || "Finish" : "Next"}
            {!last && <ArrowRight className="h-4 w-4" />}
          </Button>
        </div>
      </div>
    </div>
  );
}
