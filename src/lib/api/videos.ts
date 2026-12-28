import { apiClient } from "@/lib/api/client";
import type { SuccessEnvelope } from "@/lib/api/types";

/** One of our own YouTube videos under a question's explanation. */
export type ExplanationVideo = {
  id: number;
  youtubeId: string;
  title: string;
  /** SHORT = upright (9:16), WIDE = a long lesson (16:9). */
  shape: "SHORT" | "WIDE";
  /** WORKED = the video works through this question. RELATED = it works
      through a similar question and explains the same idea; the server only
      sends these while the question has no video of its own. */
  kind: "WORKED" | "RELATED";
  /** Where this question's part starts, in seconds from the start of the video. */
  startSeconds: number;
  /** Where it stops; null = the end of the video. */
  endSeconds: number | null;
};

export type WatchReport = {
  videoId: number;
  questionId: number;
  /** True on the first report of a play. */
  newPlay?: boolean;
  furthestSecond: number;
  finished?: boolean;
};

/** The video's card under the explanation: seen (once a visit), or tapped. */
export async function reportVideoCard(report: { videoId: number; questionId: number; event: "SHOWN" | "CLICKED" }): Promise<void> {
  try {
    await apiClient<SuccessEnvelope<{ saved: boolean }>>("/api/videos/card", {
      method: "POST",
      body: JSON.stringify(report),
    });
  } catch {
    // Ignore: a lost count never bothers the student.
  }
}

/** Best effort: a lost report never bothers the student. */
export async function reportVideoWatch(report: WatchReport): Promise<void> {
  try {
    await apiClient<SuccessEnvelope<{ saved: boolean }>>("/api/videos/watch", {
      method: "POST",
      body: JSON.stringify(report),
    });
  } catch {
    // Ignore: watching matters more than counting.
  }
}
