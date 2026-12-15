import { useCallback, useEffect, useRef, useState } from "react";
import { useAuth } from "@clerk/react";

const cache = new Map();

// Fetches once per session and reuses the cached copy, refreshing silently in the background.
export function useResource(key, loader) {
  const { userId } = useAuth();
  const fullKey = key && userId ? `${userId}:${key}` : null;
  const loaderRef = useRef(loader);
  loaderRef.current = loader;
  const [state, setState] = useState(() => ({ data: cache.get(fullKey), loading: !cache.has(fullKey), error: "" }));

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
    setState({ data: cache.get(fullKey), loading: !cache.has(fullKey), error: "" });
    reload();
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
