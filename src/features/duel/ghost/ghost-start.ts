import { useSyncExternalStore } from "react";

import { startGhostRace, type GhostLevel } from "@/lib/api/duel";
import { onceSender } from "@/lib/api/send-once";

/* By student, board and choice. */
const starts = onceSender("duel-ghost");
const watchers = new Set<() => void>();

/**
 * Starts a ghost race. After a lost reply, the next try for the same choice
 * sends the same key, so the server gives back the race it may already have
 * made and paid for.
 */
export async function startGhostOnce(slot: string, subject: string, level: GhostLevel) {
  try {
    return await starts.send(slot, (key) => startGhostRace(subject, level, key));
  } catch (error) {
    watchers.forEach((look) => look());
    throw error;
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
    () => starts.isUnsettled(slot),
    () => false,
  );
}
