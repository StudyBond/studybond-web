"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { getDuelSocketTicket } from "@/lib/api/duel";
import { ApiError } from "@/lib/api/errors";
import { announceParked, isParkedCode } from "@/lib/auth/signed-out";

// ─── Backend event type constants ───
// Mirrors DUEL_WEBSOCKET_EVENTS from the backend to avoid magic strings.
const WS_EVENTS = {
  PROGRESS_UPDATE: "progress_update",
  EMOJI_REACTION: "emoji_reaction",
  FINISHED: "finished",
  SESSION_STARTED: "session_started",
  SESSION_COMPLETED: "session_completed",
  SESSION_CANCELLED: "session_cancelled",
  SESSION_NAME_UPDATED: "session_name_updated",
  PLAYER_READY: "player_ready",
  PRESENCE_UPDATE: "presence_update",
  SERVER_ERROR: "server_error",
  CONNECTION_REPLACED: "connection_replaced",
  HEARTBEAT_ACK: "heartbeat_ack",
} as const;

// ─── Presence participant shape ───
type PresenceParticipant = {
  userId: number;
  participantState: string;
  online: boolean;
};

// ─── Standing shape from session_completed ───
type CompletionStanding = {
  userId: number;
  fullName: string;
  score: number;
  spEarned: number;
  rank: number;
};

type DuelWebsocketOptions = {
  /** The duel session ID. Pass null to disable. */
  sessionId: number | null;

  /**
   * The current user's ID. Used to filter out events the sender
   * themselves emitted (the backend broadcasts to all subscribers,
   * including the originator).
   */
  myUserId: number | null;

  // ─── Per-event callbacks ───
  onProgressUpdate?: (fromUserId: number, currentQuestion: number, totalQuestions: number) => void;
  onEmojiReaction?: (fromUserId: number, emoji: string) => void;
  onFinished?: (fromUserId: number, examId: number) => void;
  onSessionStarted?: (payload: {
    sessionId: number;
    startedAt: string;
    expiresAt: string;
    timeAllowedSeconds: number;
    examAssignments: Array<{ userId: number; examId: number }>;
  }) => void;
  onSessionCompleted?: (payload: {
    sessionId: number;
    completedAt: string;
    standings: CompletionStanding[];
  }) => void;
  onSessionCancelled?: (payload: { sessionId: number; endedAt: string }) => void;
  onPresenceUpdate?: (payload: {
    sessionId: number;
    participants: PresenceParticipant[];
  }) => void;
  /** The face-off's "I'm ready" (duel phase two). */
  onPlayerReady?: (userId: number, readyAt: string) => void;
  /** One of the six reactions, by key (omo, no_shaking, oya, chai, sharp, calm_down). */
  onReaction?: (fromUserId: number, key: string) => void;
  onSessionNameUpdated?: (payload: {
    sessionId: number;
    customName: string | null;
    effectiveDisplayName: string;
  }) => void;
};

/**
 * Manages a single WebSocket connection to the duel session.
 *
 * Design constraints:
 * - The backend broadcasts every emitted event to ALL subscribers in the
 *   session, including the originator. We use `myUserId` to suppress
 *   self-echo for per-user events (progress, emoji, finished).
 * - The backend injects `fromUserId` into the payload of client-emitted
 *   events. Server-originated lifecycle events do NOT carry `fromUserId`.
 * - Reconnection is automatic with linear backoff, but halts permanently
 *   when the server sends a terminal error (e.g. connection replaced).
 */
/* The backend's socket address never changes while the page is open, so it
   is asked for once. */
let socketAddress: Promise<string> | null = null;

function getSocketAddress(): Promise<string> {
  if (!socketAddress) {
    socketAddress = fetch("/api/duel-socket-address", { cache: "no-store" })
      .then(async (response) => {
        const data = (await response.json()) as { success?: boolean; backendWsUrl?: string };
        if (!response.ok || !data.success || !data.backendWsUrl) {
          throw new Error("Could not find the live Duel server.");
        }
        return data.backendWsUrl;
      })
      .catch((error: unknown) => {
        socketAddress = null; // ask again on the next try
        throw error;
      });
  }
  return socketAddress;
}

export function useDuelWebsocket({
  sessionId,
  myUserId,
  onProgressUpdate,
  onEmojiReaction,
  onFinished,
  onSessionStarted,
  onSessionCompleted,
  onSessionCancelled,
  onPresenceUpdate,
  onSessionNameUpdated,
  onPlayerReady,
  onReaction,
}: DuelWebsocketOptions) {
  const MAX_PENDING_OUTBOUND = 32;
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const wsRef = useRef<WebSocket | null>(null);

  // Track terminal errors via ref to avoid placing `error` in the
  // useEffect dependency array (which would cause a reconnect loop).
  const terminalErrorRef = useRef(false);

  // Stable callback refs — avoids tearing down the WS on every render
  // while ensuring handlers always invoke the latest closure.
  const callbacksRef = useRef({
    onProgressUpdate,
    onEmojiReaction,
    onFinished,
    onSessionStarted,
    onSessionCompleted,
    onSessionCancelled,
    onPresenceUpdate,
    onSessionNameUpdated,
    onPlayerReady,
    onReaction,
  });
  useEffect(() => {
    callbacksRef.current = {
      onProgressUpdate,
      onEmojiReaction,
      onFinished,
      onSessionStarted,
      onSessionCompleted,
      onSessionCancelled,
      onPresenceUpdate,
      onSessionNameUpdated,
      onPlayerReady,
      onReaction,
    };
  }, [
    onProgressUpdate,
    onEmojiReaction,
    onFinished,
    onSessionStarted,
    onSessionCompleted,
    onSessionCancelled,
    onPresenceUpdate,
    onSessionNameUpdated,
    onPlayerReady,
    onReaction,
  ]);

  // Store myUserId in a ref so the message handler always reads the
  // latest value without being a dependency of the connection effect.
  const myUserIdRef = useRef(myUserId);
  useEffect(() => {
    myUserIdRef.current = myUserId;
  }, [myUserId]);

  // ─── Pending outbound queue ───
  // Critical messages (like `finished`) that were attempted while the
  // socket was not yet OPEN are queued here and flushed on the next
  // successful connection.
  const pendingOutboundRef = useRef<string[]>([]);

  useEffect(() => {
    if (!sessionId) return;
    const duelId = sessionId;

    let mounted = true;
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
    let pingInterval: ReturnType<typeof setInterval> | null = null;
    let reconnectAttempts = 0;

    function scheduleReconnect() {
      if (!mounted || terminalErrorRef.current) return;

      // Linear backoff: 3s, 6s, 9s... capped at 30s.
      reconnectAttempts += 1;
      const delay = Math.min(reconnectAttempts * 3000, 30_000);
      reconnectTimer = setTimeout(() => {
        if (mounted && !terminalErrorRef.current) {
          connect();
        }
      }, delay);
    }

    function handleTerminalError(message: string) {
      terminalErrorRef.current = true;
      setError(message);
    }

    /**
     * Dispatches a parsed WebSocket message to the appropriate callback.
     *
     * For client-originated events (progress, emoji), the backend injects
     * `fromUserId` into the payload. We use this to suppress self-echo:
     * the sender should not react to their own broadcast.
     *
     * For the `finished` event specifically: this is a SERVER-originated
     * event (goes through markParticipantFinished, not emitClientRealtimeEvent),
     * so `fromUserId` is NOT injected. The payload carries `userId` instead.
     * Self-echo filtering must happen in the callback, not here.
     */
    function dispatchMessage(type: string, payload: Record<string, unknown>) {
      const fromUserId = payload.fromUserId as number | undefined;
      const isSelfEcho =
        typeof fromUserId === "number" &&
        typeof myUserIdRef.current === "number" &&
        fromUserId === myUserIdRef.current;

      switch (type) {
        case WS_EVENTS.PROGRESS_UPDATE: {
          if (isSelfEcho || !fromUserId) return;
          callbacksRef.current.onProgressUpdate?.(
            fromUserId,
            payload.currentQuestion as number,
            payload.totalQuestions as number,
          );
          return;
        }
        case WS_EVENTS.EMOJI_REACTION: {
          if (isSelfEcho || !fromUserId) return;
          if (typeof payload.reaction === "string") {
            callbacksRef.current.onReaction?.(fromUserId, payload.reaction);
            return;
          }
          callbacksRef.current.onEmojiReaction?.(
            fromUserId,
            payload.emoji as string,
          );
          return;
        }
        case WS_EVENTS.FINISHED: {
          // Server-originated: carries `userId`, NOT `fromUserId`.
          // Do NOT filter self-echo here — let the callback handle it,
          // because the callback has access to the component's myUserId.
          const finishedUserId = fromUserId ?? (payload.userId as number | undefined);
          if (!finishedUserId) return;
          callbacksRef.current.onFinished?.(
            finishedUserId,
            payload.examId as number,
          );
          return;
        }

        // ─── Server-originated lifecycle events ───
        case WS_EVENTS.SESSION_STARTED: {
          callbacksRef.current.onSessionStarted?.(
            payload as unknown as Parameters<NonNullable<DuelWebsocketOptions["onSessionStarted"]>>[0],
          );
          return;
        }
        case WS_EVENTS.SESSION_COMPLETED: {
          callbacksRef.current.onSessionCompleted?.(
            payload as unknown as Parameters<NonNullable<DuelWebsocketOptions["onSessionCompleted"]>>[0],
          );
          return;
        }
        case WS_EVENTS.SESSION_CANCELLED: {
          callbacksRef.current.onSessionCancelled?.(
            payload as unknown as Parameters<NonNullable<DuelWebsocketOptions["onSessionCancelled"]>>[0],
          );
          return;
        }
        case WS_EVENTS.PRESENCE_UPDATE: {
          callbacksRef.current.onPresenceUpdate?.(
            payload as unknown as Parameters<NonNullable<DuelWebsocketOptions["onPresenceUpdate"]>>[0],
          );
          return;
        }
        case WS_EVENTS.SESSION_NAME_UPDATED: {
          callbacksRef.current.onSessionNameUpdated?.(
            payload as unknown as Parameters<NonNullable<DuelWebsocketOptions["onSessionNameUpdated"]>>[0],
          );
          return;
        }

        // ─── Infrastructure events ───
        case WS_EVENTS.PLAYER_READY: {
          const readyUserId = payload.userId as number | undefined;
          if (typeof readyUserId === "number") {
            callbacksRef.current.onPlayerReady?.(readyUserId, String(payload.readyAt ?? ""));
          }
          return;
        }
        case WS_EVENTS.SERVER_ERROR: {
          console.error("[Duel WS] Server error:", payload.code, payload.message);
          if (payload.code === "WS_CONNECTION_REPLACED") {
            handleTerminalError("Connection replaced by another tab or device.");
            wsRef.current?.close();
          } else if (isParkedCode(payload.code)) {
            // Another device took the account: stop here and show the
            // parked screen instead of reconnecting.
            handleTerminalError("You're using StudyBond on another device.");
            announceParked();
            wsRef.current?.close();
          }
          return;
        }
        case WS_EVENTS.CONNECTION_REPLACED: {
          handleTerminalError("This session was opened from another connection.");
          wsRef.current?.close();
          return;
        }
        case WS_EVENTS.HEARTBEAT_ACK: {
          // Heartbeat acknowledged — no action needed.
          return;
        }
        default: {
          // Unknown event types are logged but never crash the handler.
          if (process.env.NODE_ENV === "development") {
            console.debug("[Duel WS] Unhandled event type:", type, payload);
          }
        }
      }
    }

    async function connect() {
      try {
        // A fresh one-time ticket for every connect and reconnect; the
        // login token itself never goes in the socket address.
        const [address, ticket] = await Promise.all([
          getSocketAddress(),
          getDuelSocketTicket(duelId),
        ]);

        if (!mounted) return;

        const wsUrl = `${address}${ticket.socketPath}?ticket=${encodeURIComponent(ticket.ticket)}`;
        const ws = new WebSocket(wsUrl);
        wsRef.current = ws;

        ws.onopen = () => {
          if (!mounted) return;
          setIsConnected(true);
          setError(null);
          reconnectAttempts = 0;

          console.info(`[Duel WS] Connected to session ${sessionId}`);

          // Announce ready state directly on the socket.
          ws.send(JSON.stringify({ type: "ready", eventId: crypto.randomUUID() }));

          // Flush any messages that were queued while disconnected.
          // This handles the critical case where sendFinished fires
          // before the WS connection is established.
          const pending = pendingOutboundRef.current;
          if (pending.length > 0) {
            console.info(`[Duel WS] Flushing ${pending.length} queued message(s)`);
            for (const msg of pending) {
              ws.send(msg);
            }
            pendingOutboundRef.current = [];
          }

          // Heartbeat every 15s — matches backend DUEL_LIMITS.HEARTBEAT_PING_INTERVAL_SECONDS.
          pingInterval = setInterval(() => {
            if (ws.readyState === WebSocket.OPEN) {
              ws.send(JSON.stringify({ type: "heartbeat", eventId: crypto.randomUUID() }));
            }
          }, 15_000);
        };

        ws.onmessage = (event) => {
          if (!mounted) return;
          try {
            const parsed = JSON.parse(event.data as string);
            dispatchMessage(parsed.type, parsed.payload ?? {});
          } catch (err) {
            console.error("[Duel WS] Failed to parse message:", err);
          }
        };

        ws.onerror = () => {
          // The browser fires `onerror` before `onclose`. We handle
          // reconnection in `onclose` to avoid duplicate attempts.
          console.warn("[Duel WS] Connection error (will retry on close)");
        };

        ws.onclose = (event) => {
          if (!mounted) return;
          console.warn(`[Duel WS] Closed: code=${event.code} reason=${event.reason}`);
          setIsConnected(false);
          wsRef.current = null;
          if (pingInterval) {
            clearInterval(pingInterval);
            pingInterval = null;
          }
          scheduleReconnect();
        };
      } catch (err) {
        if (!mounted) return;
        console.error("[Duel WS] Connection failed:", err);
        const code = err instanceof ApiError
          ? (err.payload as { code?: unknown } | undefined)?.code
          : undefined;
        if (isParkedCode(code)) {
          // apiClient has already opened the parked screen.
          handleTerminalError("You're using StudyBond on another device.");
          return;
        }
        setError(err instanceof Error ? err.message : "Connection failed");
        scheduleReconnect();
      }
    }

    // Reset terminal error flag when the session changes.
    terminalErrorRef.current = false;
    connect();

    return () => {
      mounted = false;
      if (reconnectTimer) clearTimeout(reconnectTimer);
      if (pingInterval) clearInterval(pingInterval);
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
    };
    // `sessionId` is the only external dependency. Callbacks and myUserId
    // are accessed via refs to keep the connection stable.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId]);

  // ─── Outbound helpers ───

  /**
   * Sends a JSON message on the WebSocket. If the socket is not OPEN,
   * the message is queued in `pendingOutboundRef` for delivery once the
   * connection is established. This prevents silently dropping critical
   * messages like `finished` that would otherwise never reach the server.
   */
  const sendEvent = useCallback((event: Record<string, unknown>, queueIfDisconnected = false) => {
    const serialized = JSON.stringify({
      eventId: crypto.randomUUID(),
      ...event,
    });

    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(serialized);
      return;
    }

    // Socket not ready — queue critical messages for retry on reconnect.
    if (queueIfDisconnected) {
      if (pendingOutboundRef.current.length >= MAX_PENDING_OUTBOUND) {
        pendingOutboundRef.current.shift();
      }
      pendingOutboundRef.current.push(serialized);
    } else {
      console.warn("[Duel WS] Socket not open, dropping message:", event.type);
    }
  }, []);

  const sendProgress = useCallback(
    (currentQuestion: number, totalQuestions: number) => {
      sendEvent({
        type: "progress_update",
        payload: { currentQuestion, totalQuestions },
      });
    },
    [sendEvent],
  );

  const sendEmoji = useCallback(
    (emoji: string) => {
      sendEvent({
        type: "emoji_reaction",
        payload: { emoji },
      }, true);
    },
    [sendEvent],
  );

  /** One of the six reactions, by key. Old pages still send `emoji`. */
  const sendReaction = useCallback(
    (key: string) => {
      sendEvent({ type: "emoji_reaction", payload: { reaction: key } });
    },
    [sendEvent],
  );

  const sendFinished = useCallback(
    (examId: number) => {
      // `finished` is critical — must be queued if the socket isn't ready.
      sendEvent(
        {
          type: "finished",
          payload: { examId },
        },
        true, // critical = queue for retry
      );
    },
    [sendEvent],
  );

  return {
    isConnected,
    error,
    sendProgress,
    sendEmoji,
    sendReaction,
    sendFinished,
  };
}
