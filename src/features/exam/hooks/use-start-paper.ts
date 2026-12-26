"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useCallback, useId } from "react";

import { hasUnsentHandIns } from "@/features/exam/hooks/use-offline-sync";
import { offlineStore } from "@/features/exam/stores/offline-store";
import { useStartPaperStore, type StartRequest } from "@/features/exam/stores/start-paper-store";
import { useOfflineStatus } from "@/providers/offline-sync-provider";

/**
 * Every button that starts a paper goes through this. `start` throws the
 * ordinary errors; a paper in the way opens the shared message instead.
 */
export function useStartPaper() {
  const id = useId();
  const queryClient = useQueryClient();
  const { drainQueue } = useOfflineStatus();
  const busy = useStartPaperStore((st) => st.owner === id && (st.sending || st.opening));
  const startPaper = useStartPaperStore((st) => st.start);

  const start = useCallback(
    ({ send, onStarted }: Pick<StartRequest, "send" | "onStarted">) =>
      startPaper(id, {
        /* A saved hand-in goes first: once its paper is closed, the server refuses it. */
        sendSaved: async () => {
          await drainQueue();
          if (await hasUnsentHandIns()) {
            throw new Error("Your saved answers have not been sent yet. Check your connection, then try again.");
          }
        },
        send: async (endIds) => {
          const session = await send(endIds);
          // So this device knows the paper was opened here, before any answer is chosen.
          offlineStore.saveExamSession(session.examId, session).catch(() => {});
          if (endIds) {
            for (const examId of endIds) {
              offlineStore.clearAnswerProgress(examId).catch(() => {});
              offlineStore.clearExamSession(examId).catch(() => {});
              queryClient.removeQueries({ queryKey: ["exam-session", examId] });
            }
            queryClient.invalidateQueries({ queryKey: ["exam-history"] });
            queryClient.invalidateQueries({ queryKey: ["dashboard"] });
          }
          return session;
        },
        onStarted,
      }),
    [drainQueue, id, queryClient, startPaper],
  );

  return { start, busy };
}
