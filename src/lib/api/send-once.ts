import { ApiError, apiErrorCode } from "@/lib/api/errors";

const WAIT_MS = 1500;
const TRIES = 4;
/** How long an unanswered request can still be asked about. */
const KEEP_MS = 5 * 60_000;

const stillWorking = (error: unknown) => apiErrorCode(error) === "IDEMPOTENCY_IN_PROGRESS";

/* A refusal settles a request. No reply, a server fault or "too many requests"
   doesn't: the server lets the same key run again. */
const isRefusal = (error: unknown) =>
  error instanceof ApiError && error.status >= 400 && error.status < 500 && error.status !== 429 && !stillWorking(error);

/**
 * Sends requests that must not be made twice. Every try gets a new idempotency
 * key, unless the last try for the same slot had no clear answer: then it sends
 * that key again, and the server gives back what it may already have made.
 * A slot names the student and everything they chose.
 */
export function onceSender(prefix: string) {
  const unsettled = new Map<string, { key: string; at: number }>();
  const newKey = () => `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2)}${Math.random().toString(36).slice(2)}`;

  return {
    async send<T>(slot: string, request: (key: string) => Promise<T>): Promise<T> {
      const last = unsettled.get(slot);
      unsettled.delete(slot);
      const key = last && Date.now() - last.at < KEEP_MS ? last.key : newKey();
      for (let tries = 1; ; tries++) {
        try {
          return await request(key);
        } catch (error) {
          if (!stillWorking(error) || tries === TRIES) {
            if (!isRefusal(error)) unsettled.set(slot, { key, at: Date.now() });
            throw error;
          }
          await new Promise((done) => setTimeout(done, WAIT_MS));
        }
      }
    },
    isUnsettled(slot: string): boolean {
      const last = unsettled.get(slot);
      return last !== undefined && Date.now() - last.at < KEEP_MS;
    },
  };
}
