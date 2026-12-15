import { useEffect } from "react";
import { createPortal } from "react-dom";
import Button from "@/components/ui/Button";
import Logo from "@/components/ui/Logo";
import { APP_NAME } from "@/constants";

export default function FirstTimePrompt({ onYes, onNo }) {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onNo();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onNo]);

  return createPortal(
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4" data-testid="onboarding-prompt">
      <div className="animate-fade-in absolute inset-0 bg-background/60 backdrop-blur-md" />
      <div role="dialog" aria-modal="true" aria-labelledby="onboarding-prompt-title" className="tour-glass animate-pop-in relative w-full max-w-md rounded-3xl p-7 text-center sm:p-9">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-white/10 bg-white/5">
          <Logo className="h-7 w-7 text-brand-gold" />
        </span>
        <p className="mt-6 text-xs font-medium uppercase tracking-[0.16em] text-text-secondary">Welcome to {APP_NAME}</p>
        <h2 id="onboarding-prompt-title" className="mt-2 text-2xl font-light tracking-tight sm:text-[28px]" data-testid="onboarding-prompt-title">
          Is this your first time here?
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-text-secondary">
          We can walk you through Diary, SNR and Habit Tracker in about a minute.
        </p>
        <div className="mt-8 flex flex-col gap-3">
          <Button size="lg" onClick={onYes} autoFocus data-testid="onboarding-yes-btn">
            Yes, show me around
          </Button>
          <Button size="lg" variant="ghost" onClick={onNo} data-testid="onboarding-no-btn">
            No, I've been here before
          </Button>
        </div>
      </div>
    </div>,
    document.body
  );
}
