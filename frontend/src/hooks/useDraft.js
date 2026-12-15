import { useEffect, useState } from "react";

// Keeps an unsaved draft in sessionStorage so switching tabs or modes doesn't lose it.
export function useDraft(key, initial) {
  const [value, setValue] = useState(() => {
    if (!key) return initial;
    try {
      const saved = sessionStorage.getItem(key);
      return saved ? JSON.parse(saved) : initial;
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    if (!key) return;
    try {
      sessionStorage.setItem(key, JSON.stringify(value));
    } catch {}
  }, [key, value]);
  return [value, setValue];
}
