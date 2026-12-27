import { useSyncExternalStore } from "react";

import { startGhostRace, type GhostLevel } from "@/lib/api/duel";
import { ApiError } from "@/lib/api/errors";

import { apiErrorCode } from "../ui/parts";

const WAIT_MS = 1500;
const TRIES = 4;
/** How long an unanswered start can still be asked about. */
const KEEP_MS = 5 * 60_000;

/** The keys of starts that may still have made a race, by student, board and choice. */
const unsettled = new Map<string, { key: string; at: number }>();
const watchers = new Set<() => void>();

const stillWorking = (error: unknown) => apiErrorCode(error) === "IDEMPOTENCY_IN_PROGRESS";

/* A refusal settles a start. No reply, a server fault or "too many requests"
   doesn't: the server lets the same key run again. */
const isRefusal = (error: unknown) =>
  error instanceof ApiError && error.status >= 400 && error.status < 500 && error.status !== 429 && !stillWorking(error);

const newKey = () => `duel-ghost-${Date.now()}-${Math.random().toString(36).slice(2)}${Math.random().toString(36).slice(2)}`;

/**
 * Starts a ghost race. After a lost reply, the next try for the same choice
 * sends the same key, so the server gives back the race it may already have
 * made and paid for.
 */
export async function startGhostOnce(slot: string, subject: string, level: GhostLevel) {
  const last = unsettled.get(slot);
  unsettled.delete(slot);
  const key = last && Date.now() - last.at < KEEP_MS ? last.key : newKey();
  for (let tries = 1; ; tries++) {
    try {
      return await startGhostRace(subject, level, key);
    } catch (error) {
      if (!stillWorking(error) || tries === TRIES) {
        if (!isRefusal(error)) unsettled.set(slot, { key, at: Date.now() });
        watchers.forEach((look) => look());
        throw error;
      }
      await new Promise((done) => setTimeout(done, WAIT_MS));
    }
  }
}

function watchStarts(look: () => void) {
  watchers.add(look);
  return () => void watchers.delete(look);
}

/** This race was asked for and no answer came. It may have been made. */
export function useStartUnsettled(slot: string): boolean {
  return useSyncExternalStore(
    watchStarts,
    () => {
      const last = unsettled.get(slot);
      return last !== undefined && Date.now() - last.at < KEEP_MS;
    },
    () => false,
  );
}
