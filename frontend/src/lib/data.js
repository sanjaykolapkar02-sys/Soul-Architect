import { useMemo } from "react";
import { useApi } from "@/lib/api";
import { MAX_SNR_TASKS } from "@/constants";

// Single data-access layer: every feature read/write goes through these helpers.
export function useData() {
  const api = useApi();
  return useMemo(
    () => ({
      profile: {
        sync: (body) => api("/profile/sync", { method: "POST", body }),
        get: () => api("/profile"),
        setOnboarding: (status) => api("/profile/onboarding", { method: "POST", body: { status } }),
      },
      diary: {
        list: () => api("/diary/entries"),
        get: (id) => api(`/diary/entries/${id}`),
        create: (body) => api("/diary/entries", { method: "POST", body }),
        update: (id, body) => api(`/diary/entries/${id}`, { method: "PUT", body }),
        customQuestions: () => api("/diary/custom-questions"),
        addQuestion: (text) => api("/diary/custom-questions", { method: "POST", body: { text } }),
      },
      snr: {
        get: (day) => api(`/snr/logs/${day}`).then((r) => r.log),
        create: (date, tasks) => {
          if (tasks.length > MAX_SNR_TASKS) return Promise.reject(new Error(`At most ${MAX_SNR_TASKS} tasks per day`));
          return api("/snr/logs", { method: "POST", body: { date, tasks } });
        },
        freezeSignal: (day, signalTaskIds) => api(`/snr/logs/${day}/signal`, { method: "POST", body: { signalTaskIds } }),
        setCompleted: (day, taskId, isCompleted) =>
          api(`/snr/logs/${day}/tasks/${taskId}`, { method: "PATCH", body: { isCompleted } }),
        archive: () => api("/snr/archive"),
      },
      habit: {
        state: (today) => api(`/habit?today=${today}`),
        create: (body) => api("/habit", { method: "POST", body }),
        log: (id, date, status) => api(`/habit/${id}/logs`, { method: "POST", body: { date, status } }),
        makeUp: (id, today, missedDate, action) =>
          api(`/habit/${id}/makeup`, { method: "POST", body: { today, missedDate, action } }),
      },
    }),
    [api]
  );
}
