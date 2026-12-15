import { useCallback, useEffect, useRef, useState } from "react";
import { useAuth } from "@clerk/react";

const cache = new Map();

// Fetches once per session and reuses the cached copy, refreshing silently in the background.
// `fresh` skips the cached copy (e.g. edit forms that must start from the latest saved data).
export function useResource(key, loader, { fresh = false } = {}) {
  const { userId } = useAuth();
  const fullKey = key && userId ? `${userId}:${key}` : null;
  const loaderRef = useRef(loader);
  loaderRef.current = loader;
  const initial = () =>
    fresh ? { data: undefined, loading: true, error: "" } : { data: cache.get(fullKey), loading: !cache.has(fullKey), error: "" };
  const [state, setState] = useState(initial);

  const reload = useCallback(async () => {
    if (!fullKey) return;
    try {
      const data = await loaderRef.current();
      cache.set(fullKey, data);
      setState({ data, loading: false, error: "" });
    } catch (err) {
      setState((s) => ({ ...s, loading: false, error: err.message || "Something went wrong" }));
    }
  }, [fullKey]);

  useEffect(() => {
    setState(initial());
    reload();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fullKey, reload]);

  const setData = useCallback(
    (updater) =>
      setState((s) => {
        const data = typeof updater === "function" ? updater(s.data) : updater;
        cache.set(fullKey, data);
        return { ...s, data };
      }),
    [fullKey]
  );

  return { ...state, reload, setData };
}
