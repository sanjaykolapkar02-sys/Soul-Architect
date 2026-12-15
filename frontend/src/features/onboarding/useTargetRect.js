import { useEffect, useState } from "react";

const findVisible = (selector) =>
  [...document.querySelectorAll(selector)].find((el) => {
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  });

const same = (a, b) => a && Math.abs(a.top - b.top) < 0.5 && Math.abs(a.left - b.left) < 0.5 && a.width === b.width && a.height === b.height;

// Tracks the on-screen box of a tour target, waiting for it to render after navigation.
export function useTargetRect(selector, pathname) {
  const [state, setState] = useState({ rect: null, status: selector ? "seeking" : "none" });

  useEffect(() => {
    if (!selector) {
      setState({ rect: null, status: "none" });
      return undefined;
    }
    setState((s) => ({ rect: s.rect, status: "seeking" }));
    let el = null;
    let tries = 0;
    let frame;
    const measure = () => {
      if (!el || !el.isConnected) el = findVisible(selector);
      if (!el) return false;
      const r = el.getBoundingClientRect();
      const rect = { top: r.top, left: r.left, width: r.width, height: r.height };
      setState((s) => (s.status === "found" && same(s.rect, rect) ? s : { rect, status: "found" }));
      return true;
    };
    const seek = () => {
      if (measure()) {
        const r = el.getBoundingClientRect();
        if (r.top < 0 || r.bottom > window.innerHeight) el.scrollIntoView({ block: "center", behavior: "smooth" });
        return;
      }
      if (tries++ < 90) frame = requestAnimationFrame(seek);
      else setState({ rect: null, status: "missing" });
    };
    seek();
    const interval = setInterval(measure, 250);
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", measure, true);
    return () => {
      cancelAnimationFrame(frame);
      clearInterval(interval);
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", measure, true);
    };
  }, [selector, pathname]);

  return state;
}
