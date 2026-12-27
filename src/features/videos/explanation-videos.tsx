"use client";

import { Bell, Captions, Maximize2, Minimize2, Pause, Play, RotateCcw, ThumbsUp, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

import { reportVideoCard, reportVideoWatch, type ExplanationVideo } from "@/lib/api/videos";
import { cn } from "@/lib/utils/cn";
import { YT_STATE, loadYouTubeApi, type YouTubePlayer } from "@/lib/youtube/iframe-api";

import s from "./explanation-videos.module.css";

/* Our own YouTube videos, under the written explanation.

   Nothing loads until the student taps: the card is a thumbnail and a
   title. The player plays only this question's part (startSeconds to
   endSeconds), inside StudyBond, with our own buttons under it. YouTube's
   logo stays: that is YouTube's rule for embedding. How far they watched
   goes to the server every so often, best effort. */

const RATES = [1, 1.25, 1.5, 0.75];
const CHANNEL = "https://www.youtube.com/@studybondapp";

/* Likes and subscriptions only count on YouTube itself: the player here
   doesn't know who the student is. Shorts open in the Shorts player. */
function youtubePage(video: ExplanationVideo): string {
  return video.shape === "SHORT"
    ? `https://www.youtube.com/shorts/${video.youtubeId}`
    : `https://www.youtube.com/watch?v=${video.youtubeId}&t=${video.startSeconds}s`;
}
const REPORT_EVERY_MS = 15_000;
/* Scrolling past is not seeing: the card must stay in view this long. */
const SEEN_MS = 1000;

function clock(seconds: number): string {
  const total = Math.max(0, Math.round(seconds));
  const m = Math.floor(total / 60);
  const sec = total % 60;
  return `${m}:${String(sec).padStart(2, "0")}`;
}

function lengthWords(seconds: number): string {
  if (seconds < 60) return `${seconds} sec`;
  return clock(seconds);
}

function subline(video: ExplanationVideo): string {
  const part = video.endSeconds !== null ? video.endSeconds - video.startSeconds : null;
  if (video.shape === "WIDE" && video.startSeconds > 0) {
    return part ? `${lengthWords(part)} from a longer lesson` : "Part of a longer lesson";
  }
  return part ? `${lengthWords(part)} video` : "Video";
}

function sublineFor(video: ExplanationVideo): string {
  return video.kind === "RELATED" ? `${subline(video)} · similar question` : subline(video);
}

function thumbOf(youtubeId: string): string {
  return `https://i.ytimg.com/vi/${youtubeId}/mqdefault.jpg`;
}

type Props = {
  videos: ExplanationVideo[] | null | undefined;
  questionId: number;
  className?: string;
};

/** The "Watch it explained" block. Renders nothing when there is no video. */
export function ExplanationVideos({ videos, questionId, className }: Props) {
  // Kept with the question they belong to, so moving to another question
  // closes any open player.
  const [opened, setOpened] = useState<{ questionId: number; videoId: number | null; offline: boolean } | null>(null);
  const mine = opened?.questionId === questionId ? opened : null;
  const openId = mine?.videoId ?? null;
  const offline = mine?.offline ?? false;
  // Cards already counted as shown on this visit: closing the player or
  // coming back to a question doesn't count them again.
  const counted = useRef(new Set<string>());
  const seen = useCallback(
    (videoId: number) => {
      const key = `${questionId}:${videoId}`;
      if (counted.current.has(key)) return;
      counted.current.add(key);
      void reportVideoCard({ videoId, questionId, event: "SHOWN" });
    },
    [questionId],
  );

  if (!videos?.length) return null;
  // The server never mixes the two: once a question has its own video, the
  // related ones are left out.
  const related = videos.every((video) => video.kind === "RELATED");

  const open = (id: number) => {
    const isOffline = typeof navigator !== "undefined" && navigator.onLine === false;
    setOpened({ questionId, videoId: isOffline ? null : id, offline: isOffline });
    if (isOffline) return;
    // The server counts the tap as seen too, so this card is now counted.
    counted.current.add(`${questionId}:${id}`);
    void reportVideoCard({ videoId: id, questionId, event: "CLICKED" });
  };

  return (
    <section className={cn(s.videos, className)} aria-label="Video explanation" data-no-swipe="">
      <h3 className={s.heading}>{related ? "A video on the same idea" : "Watch it explained"}</h3>
      {related ? (
        <p className={s.lead}>
          There&apos;s no video for this question yet. {videos.length > 1 ? "These solve" : "This one solves"} a
          similar question and {videos.length > 1 ? "explain" : "explains"} the same idea.
        </p>
      ) : null}
      {videos.map((video) =>
        openId === video.id ? (
          <VideoPlayer key={video.id} video={video} questionId={questionId} onClose={() => setOpened(null)} />
        ) : (
          <VideoSlip key={`${questionId}:${video.id}`} video={video} onSeen={seen} onOpen={open} />
        ),
      )}
      {offline ? <p className={s.note}>You&apos;re offline. The video needs internet.</p> : null}
    </section>
  );
}

function VideoSlip({
  video,
  onSeen,
  onOpen,
}: {
  video: ExplanationVideo;
  onSeen: (id: number) => void;
  onOpen: (id: number) => void;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const slip = ref.current;
    if (!slip || typeof IntersectionObserver === "undefined") return;
    let timer: number | undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        window.clearTimeout(timer);
        if (!entry?.isIntersecting) return;
        timer = window.setTimeout(() => {
          observer.disconnect();
          onSeen(video.id);
        }, SEEN_MS);
      },
      { threshold: 0.5 },
    );
    observer.observe(slip);
    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
    };
  }, [video.id, onSeen]);

  return (
    <button ref={ref} type="button" className={s.slip} onClick={() => onOpen(video.id)}>
      <span className={s.thumb}>
        {/* eslint-disable-next-line @next/next/no-img-element -- a small YouTube still, not worth the image optimiser */}
        <img src={thumbOf(video.youtubeId)} alt="" loading="lazy" decoding="async" />
        <span className={s.playMark} aria-hidden="true">
          <Play />
        </span>
      </span>
      <span className={s.info}>
        <span className={s.title}>{video.title}</span>
        <span className={s.sub}>{sublineFor(video)}</span>
      </span>
    </button>
  );
}

type Status = "loading" | "ready" | "playing" | "paused" | "ended" | "error";

function VideoPlayer({
  video,
  questionId,
  onClose,
}: {
  video: ExplanationVideo;
  questionId: number;
  onClose: () => void;
}) {
  const shellRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<YouTubePlayer | null>(null);
  const [status, setStatus] = useState<Status>("loading");
  const [now, setNow] = useState(video.startSeconds);
  const [stop, setStop] = useState<number | null>(video.endSeconds);
  const [rate, setRate] = useState(1);
  const [captions, setCaptions] = useState(video.shape === "WIDE");
  const [full, setFull] = useState(false);
  // The player only exists after a tap, so this never runs on the server.
  const [canFull] = useState(() => {
    if (typeof document === "undefined") return false;
    const doc = document as Document & { webkitFullscreenEnabled?: boolean };
    return Boolean(doc.fullscreenEnabled || doc.webkitFullscreenEnabled);
  });

  const start = video.startSeconds;
  // The player's callbacks outlive renders, so they read these through refs.
  const stopRef = useRef(stop);
  const rateRef = useRef(rate);
  useEffect(() => {
    stopRef.current = stop;
    rateRef.current = rate;
  }, [stop, rate]);

  /* Watch reporting. newPlay goes with the first report of each play. */
  const track = useRef({ played: false, newPlay: true, furthest: start, sentFurthest: -1, lastSent: 0 });
  const send = useCallback(
    (finished = false) => {
      const t = track.current;
      // Opened but never played: a click, not a play.
      if (!t.played) return;
      const furthestSecond = Math.floor(t.furthest);
      if (!finished && !t.newPlay && furthestSecond <= t.sentFurthest) return;
      void reportVideoWatch({
        videoId: video.id,
        questionId,
        furthestSecond,
        ...(t.newPlay ? { newPlay: true } : {}),
        ...(finished ? { finished: true } : {}),
      });
      t.newPlay = false;
      t.sentFurthest = furthestSecond;
      t.lastSent = Date.now();
    },
    [video.id, questionId],
  );
  const sendRef = useRef(send);
  useEffect(() => {
    sendRef.current = send;
  }, [send]);

  const finish = useCallback(() => {
    const end = stopRef.current;
    setStatus("ended");
    if (end !== null) {
      setNow(end);
      track.current.furthest = Math.max(track.current.furthest, end);
    }
    sendRef.current(true);
  }, []);

  // Make the player when the card opens; take it down when it closes.
  useEffect(() => {
    const holder = frameRef.current;
    if (!holder) return;
    let cancelled = false;
    // YouTube replaces the element it is given, so give it one React does not own.
    const mount = document.createElement("div");
    holder.appendChild(mount);

    loadYouTubeApi()
      .then((YT) => {
        if (cancelled) return;
        playerRef.current = new YT.Player(mount, {
          host: "https://www.youtube-nocookie.com",
          videoId: video.youtubeId,
          width: "100%",
          height: "100%",
          playerVars: {
            start: video.startSeconds,
            ...(video.endSeconds !== null ? { end: video.endSeconds } : {}),
            autoplay: 1,
            controls: 0,
            rel: 0,
            playsinline: 1,
            iv_load_policy: 3,
            fs: 0,
            disablekb: 1,
            cc_load_policy: video.shape === "WIDE" ? 1 : 0,
            origin: window.location.origin,
          },
          events: {
            onReady: (event) => {
              if (cancelled) return;
              setStatus((current) => (current === "loading" ? "ready" : current));
              if (stopRef.current === null) {
                const duration = event.target.getDuration();
                if (duration > 0) setStop(Math.floor(duration));
              }
              event.target.playVideo();
            },
            onStateChange: (event) => {
              if (cancelled) return;
              if (event.data === YT_STATE.PLAYING) {
                setStatus("playing");
                track.current.played = true;
                // Our Shorts carry their own captions. YouTube may still switch
                // its subtitles on (viewer settings), which doubles the words.
                if (video.shape === "SHORT") event.target.unloadModule?.("captions");
                if (rateRef.current !== 1) event.target.setPlaybackRate(rateRef.current);
                if (track.current.newPlay) sendRef.current();
              } else if (event.data === YT_STATE.PAUSED) {
                setStatus((current) => (current === "ended" ? current : "paused"));
              } else if (event.data === YT_STATE.ENDED) {
                finish();
              } else if (event.data === YT_STATE.CUED) {
                setStatus("ready");
              }
            },
            onError: () => {
              if (!cancelled) setStatus("error");
            },
          },
        });
      })
      .catch(() => {
        if (!cancelled) setStatus("error");
      });

    return () => {
      cancelled = true;
      // Count what was watched before the card closed or the page moved on.
      sendRef.current();
      try {
        playerRef.current?.destroy();
      } catch {
        // Already gone.
      }
      playerRef.current = null;
      holder.replaceChildren();
    };
  }, [video.youtubeId, video.startSeconds, video.endSeconds, video.shape, finish]);

  // While playing: move the bar, stop at this question's end, report now and then.
  useEffect(() => {
    if (status !== "playing") return;
    const timer = window.setInterval(() => {
      const player = playerRef.current;
      if (!player) return;
      const t = player.getCurrentTime();
      if (!Number.isFinite(t)) return;
      setNow(t);
      track.current.furthest = Math.max(track.current.furthest, t);
      const end = stopRef.current;
      if (end !== null && t >= end - 0.2) {
        player.pauseVideo();
        finish();
        return;
      }
      if (Date.now() - track.current.lastSent > REPORT_EVERY_MS) sendRef.current();
    }, 250);
    return () => window.clearInterval(timer);
  }, [status, finish]);

  // Full screen on our own box, so our buttons come along.
  useEffect(() => {
    const doc = document as Document & { webkitFullscreenElement?: Element | null };
    const onChange = () => {
      const el = doc.fullscreenElement ?? doc.webkitFullscreenElement ?? null;
      setFull(el !== null && el === shellRef.current);
    };
    document.addEventListener("fullscreenchange", onChange);
    document.addEventListener("webkitfullscreenchange", onChange);
    return () => {
      document.removeEventListener("fullscreenchange", onChange);
      document.removeEventListener("webkitfullscreenchange", onChange);
    };
  }, []);

  const replay = () => {
    const player = playerRef.current;
    if (!player) return;
    track.current.newPlay = true;
    setNow(start);
    setStatus("loading");
    player.loadVideoById({
      videoId: video.youtubeId,
      startSeconds: start,
      ...(stopRef.current !== null ? { endSeconds: stopRef.current } : {}),
    });
  };

  const togglePlay = () => {
    const player = playerRef.current;
    if (!player) return;
    if (status === "ended") replay();
    else if (status === "playing") player.pauseVideo();
    else player.playVideo();
  };

  const seek = (to: number) => {
    const player = playerRef.current;
    if (!player) return;
    const end = stopRef.current;
    const target = Math.max(start, end !== null ? Math.min(to, end - 1) : to);
    player.seekTo(target, true);
    setNow(target);
    if (status === "ended") {
      setStatus("paused");
      player.playVideo();
    }
  };

  const nextRate = () => {
    const player = playerRef.current;
    if (!player) return;
    const available = player.getAvailablePlaybackRates();
    const options = RATES.filter((r) => !available?.length || available.includes(r));
    const next = options[(options.indexOf(rate) + 1) % options.length] ?? 1;
    player.setPlaybackRate(next);
    setRate(next);
  };

  const toggleCaptions = () => {
    const player = playerRef.current;
    if (!player) return;
    try {
      if (captions) player.unloadModule?.("captions");
      else player.loadModule?.("captions");
    } catch {
      // Older players: nothing to do.
    }
    setCaptions(!captions);
  };

  const toggleFull = () => {
    const el = shellRef.current as (HTMLDivElement & { webkitRequestFullscreen?: () => void }) | null;
    const doc = document as Document & { webkitExitFullscreen?: () => void };
    if (!el) return;
    if (full) {
      if (document.exitFullscreen) void document.exitFullscreen();
      else doc.webkitExitFullscreen?.();
    } else if (el.requestFullscreen) {
      void el.requestFullscreen().catch(() => undefined);
    } else {
      el.webkitRequestFullscreen?.();
    }
  };

  const close = () => {
    if (full) toggleFull();
    onClose();
  };

  const total = stop !== null ? stop - start : null;
  const elapsed = Math.min(Math.max(0, now - start), total ?? Number.POSITIVE_INFINITY);
  const working = status !== "loading" && status !== "error";

  return (
    <div ref={shellRef} className={cn(s.shell, full && s.full)}>
      <div className={cn(s.frame, video.shape === "SHORT" ? s.upright : s.wide)}>
        <div ref={frameRef} className={s.mount} />
        {status === "loading" ? <span className={s.wait}>Loading the video…</span> : null}
        {status === "error" ? (
          <div className={s.failed}>
            <p>This video won&apos;t play here right now.</p>
            <a
              href={`https://www.youtube.com/watch?v=${video.youtubeId}&t=${start}s`}
              target="_blank"
              rel="noopener noreferrer"
            >
              Open it on YouTube
            </a>
          </div>
        ) : null}
      </div>

      <div className={s.controls}>
        <button
          type="button"
          className={s.ctl}
          onClick={togglePlay}
          disabled={!working}
          aria-label={status === "playing" ? "Pause" : status === "ended" ? "Watch again" : "Play"}
        >
          {status === "playing" ? <Pause /> : status === "ended" ? <RotateCcw /> : <Play />}
        </button>
        <button
          type="button"
          className={cn(s.ctl, s.back)}
          onClick={() => seek(now - 10)}
          disabled={!working}
          aria-label="Back 10 seconds"
        >
          <RotateCcw />
          <span>10</span>
        </button>

        <input
          type="range"
          className={s.bar}
          min={start}
          max={stop ?? start + 1}
          step={1}
          value={Math.min(Math.max(now, start), stop ?? now)}
          onChange={(e) => seek(Number(e.target.value))}
          disabled={!working || stop === null}
          aria-label="Move through the video"
          style={{ "--done": `${total ? (elapsed / total) * 100 : 0}%` } as React.CSSProperties}
        />
        <span className={s.time}>
          {clock(elapsed)}
          {total !== null ? ` / ${clock(total)}` : ""}
        </span>

        <button type="button" className={cn(s.ctl, s.rate)} onClick={nextRate} disabled={!working} aria-label={`Speed ${rate}x, change`}>
          {rate}x
        </button>
        {video.shape === "WIDE" ? (
          <button
            type="button"
            className={cn(s.ctl, captions && s.on)}
            onClick={toggleCaptions}
            disabled={!working}
            aria-label={captions ? "Hide captions" : "Show captions"}
            aria-pressed={captions}
          >
            <Captions />
          </button>
        ) : null}
        {canFull ? (
          <button type="button" className={s.ctl} onClick={toggleFull} aria-label={full ? "Leave full screen" : "Full screen"}>
            {full ? <Minimize2 /> : <Maximize2 />}
          </button>
        ) : null}
        <button type="button" className={s.ctl} onClick={close} aria-label="Close the video">
          <X />
        </button>
      </div>

      {full ? null : (
        <div className={s.channel}>
          <span>Did this help?</span>
          <a href={youtubePage(video)} target="_blank" rel="noopener noreferrer" onClick={() => playerRef.current?.pauseVideo()}>
            <ThumbsUp aria-hidden="true" />
            Like it on YouTube
          </a>
          <a href={`${CHANNEL}?sub_confirmation=1`} target="_blank" rel="noopener noreferrer" onClick={() => playerRef.current?.pauseVideo()}>
            <Bell aria-hidden="true" />
            Subscribe
          </a>
        </div>
      )}
    </div>
  );
}
