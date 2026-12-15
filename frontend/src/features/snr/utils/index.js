import confetti from "canvas-confetti";

const COLORS = ["#D6A52A", "#A2ABB8", "#42C99A", "#F3F3F4"];

export function celebrate() {
  const base = { colors: COLORS, disableForReducedMotion: true, zIndex: 60 };
  confetti({ ...base, particleCount: 130, spread: 90, startVelocity: 45, origin: { y: 0.65 } });
  const end = Date.now() + 900;
  const frame = () => {
    confetti({ ...base, particleCount: 4, angle: 60, spread: 60, origin: { x: 0, y: 0.75 } });
    confetti({ ...base, particleCount: 4, angle: 120, spread: 60, origin: { x: 1, y: 0.75 } });
    if (Date.now() < end) requestAnimationFrame(frame);
  };
  frame();
}

export const signalProgress = (log) => {
  const signal = log.tasks.filter((t) => t.isSignal);
  const done = signal.filter((t) => t.isCompleted).length;
  return { done, total: signal.length, allDone: signal.length > 0 && done === signal.length };
};
