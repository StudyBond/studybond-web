"use client";

import { useQuery } from "@tanstack/react-query";

import { apiClient } from "@/lib/api/client";
import type { SuccessEnvelope } from "@/lib/api/types";

/* GET /api/dashboard/community: the WhatsApp channel and premium group for
   the student's board. Admins set the links per board, so nothing here is
   hard-coded. The group link only comes back for premium on this board. */
export type Community = {
  boardCode: string;
  boardName: string;
  examName: string;
  isPremium: boolean;
  channelUrl: string | null;
  groupUrl: string | null;
  hasGroup: boolean;
  /** Premium that started or was extended on this board in the last 14 days. */
  premiumWelcome: {
    id: string;
    kind: "started" | "extended";
    source: "payment" | "grant";
    endsOn: string;
  } | null;
};

export async function getCommunity() {
  const response = await apiClient<SuccessEnvelope<Community>>("/api/dashboard/community");
  return response.data;
}

export function useCommunity(enabled = true) {
  return useQuery({
    queryKey: ["home", "community"],
    queryFn: getCommunity,
    enabled,
    staleTime: 10 * 60_000,
    retry: false,
    refetchOnWindowFocus: false,
  });
}

/* Joined is remembered per board: joining UI's channel says nothing about
   JAMB's. The old single key meant UI's channel, the only one there was. */
const LEGACY_JOINED_KEY = "sb-whatsapp-channel-joined";
const joinedKey = (boardCode: string) => `sb-wa-channel-joined:${boardCode}`;
const DISMISSED_KEY = "sb-wa-channel-dismissed";

export function hasJoinedChannel(boardCode: string): boolean {
  try {
    if (window.localStorage.getItem(joinedKey(boardCode)) === "true") return true;
    return boardCode === "UI" && window.localStorage.getItem(LEGACY_JOINED_KEY) === "true";
  } catch {
    return false;
  }
}

export function setJoinedChannel(boardCode: string, joined: boolean) {
  try {
    if (joined) window.localStorage.setItem(joinedKey(boardCode), "true");
    else {
      window.localStorage.removeItem(joinedKey(boardCode));
      if (boardCode === "UI") window.localStorage.removeItem(LEGACY_JOINED_KEY);
    }
  } catch {
    // Storage blocked: the sheet may ask again next visit, which is harmless.
  }
}

/** "Not now" holds for this browser session only. */
export function wasDismissedThisSession(): boolean {
  try {
    return window.sessionStorage.getItem(DISMISSED_KEY) === "true";
  } catch {
    return false;
  }
}

export function dismissForSession() {
  try {
    window.sessionStorage.setItem(DISMISSED_KEY, "true");
  } catch {
    // ignore
  }
}

/* The premium group sheets on Home (canvas 6MrKyiMY). Like the channel,
   these are remembered in this browser only. */
const groupJoinedKey = (boardCode: string) => `sb-wa-group-joined:${boardCode}`;
const welcomeSeenKey = (boardCode: string) => `sb-premium-welcome-seen:${boardCode}`;
const groupNotNowKey = (boardCode: string) => `sb-wa-group-not-now:${boardCode}`;
const GROUP_DISMISSED_KEY = "sb-wa-group-dismissed";
/** After this many "Not now"s the reminder stops. The group stays in Me > Community. */
export const GROUP_REMINDER_LIMIT = 3;

function readLocal(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeLocal(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Storage blocked: the sheet may show again, which is harmless.
  }
}

export function hasJoinedGroup(boardCode: string): boolean {
  return readLocal(groupJoinedKey(boardCode)) === "true";
}

export function setJoinedGroup(boardCode: string) {
  writeLocal(groupJoinedKey(boardCode), "true");
}

export function hasSeenWelcome(boardCode: string, welcomeId: string): boolean {
  return readLocal(welcomeSeenKey(boardCode)) === welcomeId;
}

export function setSeenWelcome(boardCode: string, welcomeId: string) {
  writeLocal(welcomeSeenKey(boardCode), welcomeId);
}

export function groupNotNowCount(boardCode: string): number {
  const n = Number(readLocal(groupNotNowKey(boardCode)) ?? 0);
  return Number.isFinite(n) ? n : 0;
}

export function groupDismissedThisSession(): boolean {
  try {
    return window.sessionStorage.getItem(GROUP_DISMISSED_KEY) === "true";
  } catch {
    return false;
  }
}

/** "Later" on the welcome holds the reminder for this session. "Not now" also counts toward the limit. */
export function dismissGroupForSession(boardCode: string, countIt: boolean) {
  try {
    window.sessionStorage.setItem(GROUP_DISMISSED_KEY, "true");
  } catch {
    // ignore
  }
  if (countIt) writeLocal(groupNotNowKey(boardCode), String(groupNotNowCount(boardCode) + 1));
}
