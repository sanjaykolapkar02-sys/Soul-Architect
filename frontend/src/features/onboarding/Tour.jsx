import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useLocation, useNavigate } from "react-router-dom";
import TourCard from "@/features/onboarding/TourCard";
import { useTargetRect } from "@/features/onboarding/useTargetRect";

const PAD = 8;
const GAP = 16;

function useViewport() {
  const [size, setSize] = useState({ w: window.innerWidth, h: window.innerHeight });
  useEffect(() => {
    const onResize = () => setSize({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);
  return size;
}

// Anchored below or above the target (full-width on phones), centered when there's no target.
function cardStyle(rect, card, { w, h }) {
  if (!rect) return { top: "50%", left: "50%", transform: "translate(-50%, -50%)" };
  const cw = card?.width || 384;
  const ch = card?.height || 300;
  const below = rect.top + rect.height + PAD + GAP;
  const above = rect.top - PAD - GAP - ch;
  if (w < 640) {
    const sheet = { left: GAP, right: GAP, margin: "0 auto" };
    if (below + ch <= h - GAP) return { ...sheet, top: below };
    if (above >= GAP) return { ...sheet, top: above };
    return { ...sheet, bottom: GAP };
  }
  const top = below + ch > h - GAP ? Math.max(GAP, above) : below;
  const left = Math.min(Math.max(GAP, rect.left + rect.width / 2 - cw / 2), w - cw - GAP);
  return { top, left };
}

export default function Tour({ steps, onClose }) {
  const [index, setIndex] = useState(0);
  const step = steps[index];
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const startRoute = useRef(pathname);
  const { rect, status } = useTargetRect(step.target, pathname);
  const viewport = useViewport();
  const cardRef = useRef(null);
  const [card, setCard] = useState(null);
  const last = index === steps.length - 1;
  const spotlight = step.target && status !== "missing" ? rect : null;
  const visible = !step.target || status !== "seeking";

  useEffect(() => {
    if (step.route && step.route !== pathname) navigate(step.route);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);

  useLayoutEffect(() => {
    const el = cardRef.current;
    if (el) setCard({ width: el.offsetWidth, height: el.offsetHeight });
  }, [index, viewport.w]);

  const next = () => {
    if (!last) return setIndex((i) => i + 1);
    onClose("completed");
    navigate("/diary");
  };
  const back = () => setIndex((i) => Math.max(0, i - 1));
  const skip = () => {
    onClose("skipped");
    navigate(startRoute.current);
  };

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") skip();
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") back();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  });

  useEffect(() => {
    if (visible) cardRef.current?.querySelector('[data-testid="tour-next-btn"]')?.focus({ preventScroll: true });
  }, [index, visible]);

  return createPortal(
    <div data-testid="tour-overlay">
      <div className="fixed inset-0 z-[70]" onClick={(e) => e.stopPropagation()} />
      {spotlight ? (
        <div
          aria-hidden="true"
          data-testid="tour-spotlight"
          className="pointer-events-none fixed z-[71] rounded-2xl ring-1 ring-brand-gold/50 transition-[top,left,width,height] duration-500 ease-out"
          style={{
            top: spotlight.top - PAD,
            left: spotlight.left - PAD,
            width: spotlight.width + PAD * 2,
            height: spotlight.height + PAD * 2,
            boxShadow: "0 0 0 9999px rgb(8 8 9 / 0.68), 0 0 36px 6px rgb(214 165 42 / 0.16)",
          }}
        />
      ) : (
        <div className="animate-fade-in pointer-events-none fixed inset-0 z-[71] bg-background/60 backdrop-blur-[3px]" />
      )}
      <TourCard
        step={step}
        index={index}
        total={steps.length}
        onNext={next}
        onBack={back}
        onSkip={skip}
        cardRef={cardRef}
        style={cardStyle(spotlight, card, viewport)}
        visible={visible}
      />
    </div>,
    document.body
  );
}
