"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  acceptDuelChallenge,
  createDuelChallenge,
  declineDuelChallenge,
  getDuelByCode,
  getDuelFaceOff,
  getDuelHome,
  getGhostOptions,
  getGhostResult,
  getRivalAnswers,
  requestRematch,
  tapDuelReady,
  type CreateDuelPayload,
  type DuelSessionFull,
  type GhostLevel,
} from "@/lib/api/duel";
import { startGhostOnce } from "@/features/duel/ghost/ghost-start";
import { duelSessionQueryKey } from "@/features/duel/hooks/use-duel";
import { getDashboardHome, homeKeys } from "@/features/home/api";

/* Hooks for the duel features added on 2026-11-08: home, face-off,
   challenges, rematches, review and ghost races. */

export const duelHomeQueryKey = ["duel", "home"] as const;

export function useDuelHome(enabled = true) {
  return useQuery({
    queryKey: duelHomeQueryKey,
    queryFn: getDuelHome,
    enabled,
    // Challenges arrive while the page is open.
    refetchInterval: 20_000,
    staleTime: 10_000,
  });
}

/** A yes given just before the end can take this long to show. */
const LATE_YES_MS = 30_000;

/**
 * Nobody can take the empty seat any more. `lookedAt` is the server's time when
 * the reply came: the last one before the end can miss a yes.
 */
export function inviteDead(session: DuelSessionFull, lookedAt: number): boolean {
  return (
    session.status === "WAITING" &&
    session.participants.length < session.maxParticipants &&
    session.expiresAt !== null &&
    Date.parse(session.expiresAt) <= lookedAt - LATE_YES_MS
  );
}

/** How far the server's clock is ahead of this device's, so a wrong device clock doesn't end an invite early. */
export function useServerSkewMs(): number {
  const home = useQuery({ queryKey: homeKeys.home, queryFn: getDashboardHome, staleTime: 5 * 60_000, retry: 1 });
  return home.data?.serverNow ? Date.parse(home.data.serverNow) - home.dataUpdatedAt : 0;
}

/** The same session as useDuelSession, typed with the phase-two fields. */
export function useDuelFull(code: string, enabled = true) {
  const skewMs = useServerSkewMs();
  return useQuery({
    queryKey: [...duelSessionQueryKey(code), "full"] as const,
    queryFn: () => getDuelByCode(code.toUpperCase()),
    enabled: enabled && code.trim().length > 0,
    refetchInterval: (query) => {
      const session = query.state.data?.session;
      const status = session?.status;
      if (status === "WAITING") return inviteDead(session!, query.state.dataUpdatedAt + skewMs) ? false : 2500;
      if (status === "IN_PROGRESS") return 5000;
      return false;
    },
    retry: 1,
  });
}

export function useDuelFaceOff(sessionId: number | null) {
  return useQuery({
    queryKey: ["duel", "face-off", sessionId] as const,
    queryFn: () => getDuelFaceOff(sessionId as number),
    enabled: sessionId !== null,
    staleTime: 30_000,
  });
}

export function useTapReady(code: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (sessionId: number) => tapDuelReady(sessionId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: duelSessionQueryKey(code) });
    },
  });
}

export function useRivalAnswers(sessionId: number | null) {
  return useQuery({
    queryKey: ["duel", "rival-answers", sessionId] as const,
    queryFn: () => getRivalAnswers(sessionId as number),
    enabled: sessionId !== null,
    staleTime: 5 * 60_000,
    retry: false,
  });
}

export function useRematch() {
  return useMutation({
    mutationFn: (input: number | { sessionId: number; subject?: string }) =>
      typeof input === "number" ? requestRematch(input) : requestRematch(input.sessionId, input.subject),
  });
}

export function useChallenge() {
  return useMutation({
    mutationFn: (payload: CreateDuelPayload & { challengedUserId: number; isTaster?: boolean }) =>
      createDuelChallenge(payload),
  });
}

export function useAnswerChallenge() {
  const queryClient = useQueryClient();
  const accept = useMutation({
    mutationFn: (sessionId: number) => acceptDuelChallenge(sessionId),
    onSettled: () => void queryClient.invalidateQueries({ queryKey: duelHomeQueryKey }),
  });
  const decline = useMutation({
    mutationFn: (sessionId: number) => declineDuelChallenge(sessionId),
    onSettled: () => void queryClient.invalidateQueries({ queryKey: duelHomeQueryKey }),
  });
  return { accept, decline };
}

export function useGhostOptions(subject: string | null) {
  return useQuery({
    queryKey: ["duel", "ghost-options", subject] as const,
    queryFn: () => getGhostOptions(subject as string),
    enabled: Boolean(subject),
    staleTime: 60_000,
  });
}

export function useStartGhost() {
  return useMutation({
    mutationFn: (input: { slot: string; subject: string; level: GhostLevel }) => startGhostOnce(input.slot, input.subject, input.level),
  });
}

export function useGhostResult(examId: number | null) {
  return useQuery({
    queryKey: ["duel", "ghost-result", examId] as const,
    queryFn: () => getGhostResult(examId as number),
    enabled: examId !== null,
    retry: 2,
  });
}
