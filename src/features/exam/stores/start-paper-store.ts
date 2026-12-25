"use client";

import { create } from "zustand";

import type { ApiError } from "@/lib/api/errors";
import type { ExamSessionData } from "@/lib/api/types";

/**
 * One start at a time, for every button that opens a new paper, and what to
 * show when the server says a paper is in the way.
 */

export type RunningPaper = {
  examId: number;
  examType: string;
  isRetake: boolean;
  subjects: string[];
  endsAt: string;
};

export type StartBlock =
  | { kind: "running"; papers: RunningPaper[]; canStartNew: boolean; reason?: string; clockOffsetMs: number }
  | { kind: "handing-in"; retryAt: number }
  | { kind: "cannot-end" };

export type StartRequest = {
  sendSaved: () => Promise<void>;
  send: (endIds?: number[]) => Promise<ExamSessionData>;
  onStarted: (session: ExamSessionData) => void;
};

type StartPaperState = {
  /** The button that asked, so only it shows "Starting…". */
  owner: string | null;
  sending: boolean;
  /** The paper started; its page is loading. */
  opening: boolean;
  block: StartBlock | null;
  error: string | null;
  request: StartRequest | null;
  endIds: number[] | undefined;
  /** What had focus before the message opened. */
  opener: HTMLElement | null;
  turn: number;
  start: (owner: string, request: StartRequest) => Promise<void>;
  send: (endIds?: number[]) => Promise<void>;
  reset: () => void;
};

function readBlock(error: unknown): StartBlock | null {
  const payload = (error as ApiError | null)?.payload as { code?: unknown; details?: unknown } | undefined;
  if (payload?.code === "PAPER_CANNOT_BE_ENDED") return { kind: "cannot-end" };
  if (!payload?.details) return null;
  if (payload.code === "PAPER_BEING_HANDED_IN") {
    const { secondsLeft } = payload.details as { secondsLeft: number };
    return { kind: "handing-in", retryAt: Date.now() + secondsLeft * 1000 };
  }
  if (payload.code === "PAPER_RUNNING") {
    const details = payload.details as { papers: RunningPaper[]; canStartNew: boolean; reason?: string; serverNow: string };
    return {
      kind: "running",
      papers: details.papers,
      canStartNew: details.canStartNew,
      reason: details.reason,
      clockOffsetMs: Date.parse(details.serverNow) - Date.now(),
    };
  }
  return null;
}

const idle = {
  owner: null,
  sending: false,
  opening: false,
  block: null,
  error: null,
  request: null,
  endIds: undefined,
  opener: null,
};

export const useStartPaperStore = create<StartPaperState>()((set, get) => ({
  ...idle,
  turn: 0,

  start: async (owner, request) => {
    const { sending, opening, block } = get();
    if (sending || opening || block) return;
    const active = document.activeElement;
    set({ ...idle, owner, request, opener: active instanceof HTMLElement ? active : null });
    await get().send();
  },

  /** Throws only when there is no message open to show the error in. */
  send: async (endIds) => {
    const { request, sending, opening, turn } = get();
    if (!request || sending || opening) return;
    set({ sending: true, error: null, endIds });
    try {
      await request.sendSaved();
      const session = await request.send(endIds);
      if (get().turn === turn) set({ sending: false, opening: true, block: null });
      request.onStarted(session);
    } catch (error) {
      // The student has moved to another page since.
      if (get().turn !== turn) return;
      const block = readBlock(error);
      if (block) {
        set({ sending: false, block });
      } else if (get().block) {
        set({ sending: false, error: (error instanceof Error && error.message) || "The paper didn't start. Try again." });
      } else {
        set(idle);
        throw error;
      }
    }
  },

  reset: () => set((state) => ({ ...idle, turn: state.turn + 1 })),
}));
