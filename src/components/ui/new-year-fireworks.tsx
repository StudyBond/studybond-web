"use client";

import { useEffect, useRef, useState } from "react";

import { NEW_YEAR_FIRST_DAY } from "@/lib/new-year";
import { useNewYear } from "@/lib/use-new-year";
import { cn } from "@/lib/utils/cn";
import s from "./new-year-fireworks.module.css";

/* Fireworks on the first visit of the New Year, once per device. Put it only on
   pages where nobody is in the middle of something, never on an exam. It lets
   taps through to the page, and any tap, key or scroll sends it away. */

const YEAR = NEW_YEAR_FIRST_DAY.slice(0, 4);
const SEEN_KEY = `studybond:new-year-fireworks:${YEAR}`;
const SHOW_MS = 6500;
const FADE_MS = 600;
const COLOURS = ["#F2BC4B", "#E09040", "#FFF6E3", "#35B37E"];

/* When each one goes up (seconds), and where it bursts (share of the screen). */
const ROCKETS = [
  { at: 0.1, x: 0.5, y: 0.2 },
  { at: 0.7, x: 0.2, y: 0.28 },
  { at: 1.1, x: 0.8, y: 0.24 },
  { at: 1.8, x: 0.36, y: 0.14 },
  { at: 2.3, x: 0.68, y: 0.32 },
  { at: 2.8, x: 0.14, y: 0.18 },
  { at: 3.2, x: 0.88, y: 0.14 },
  { at: 3.7, x: 0.3, y: 0.3 },
  { at: 3.9, x: 0.5, y: 0.15 },
  { at: 4.1, x: 0.72, y: 0.22 },
];
const RISE = 0.75;
const SPARK_LIFE = 1.8;

/* A burst is a ball of sparks, each with its own direction and reach, the same
   on every frame. The inner ones take the next colour. */
const scatter = (n: number) => Math.abs(Math.sin(n * 127.1) * 43758.5453) % 1;
const SPARKS = Array.from({ length: 150 }, (_, k) => ({
  angle: (k / 150) * Math.PI * 2 + scatter(k) * 0.3,
  far: k % 3 === 0 ? 0.2 + 0.35 * scatter(k + 500) : 0.55 + 0.45 * Math.sqrt(scatter(k + 900)),
  inner: k % 3 === 0,
}));

function seenBefore(): boolean {
  try {
    return window.localStorage.getItem(SEEN_KEY) !== null;
  } catch {
    return true;
  }
}

function markSeen() {
  try {
    window.localStorage.setItem(SEEN_KEY, "1");
  } catch {
    // Storage is blocked, and then seenBefore() has already said not to play.
  }
}

/* Draws the sky at `t` seconds. Each spark's place comes from the time alone, so
   a slow phone drops frames and still finishes on time. */
function drawSky(ctx: CanvasRenderingContext2D, width: number, height: number, t: number) {
  ctx.clearRect(0, 0, width, height);
  ctx.lineCap = "round";
  const reach = Math.min(width * 0.42, height * 0.36, 280);

  ROCKETS.forEach((rocket, i) => {
    const age = t - rocket.at;
    if (age < 0 || age > RISE + SPARK_LIFE) return;
    const x = rocket.x * width;
    const top = rocket.y * height;

    if (age < RISE) {
      const heightAt = (a: number) => height + (top - height) * (1 - (1 - Math.max(0, a) / RISE) ** 2);
      ctx.globalAlpha = 0.9;
      ctx.strokeStyle = "#FFF6E3";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x, heightAt(age - 0.07));
      ctx.lineTo(x, heightAt(age));
      ctx.stroke();
      return;
    }

    const life = age - RISE;
    const spread = (a: number) => 1 - Math.exp(-3.2 * Math.max(0, a));
    const fall = (a: number) => 46 * Math.max(0, a) ** 2;
    const fade = Math.max(0, 1 - life / SPARK_LIFE) ** 0.8;
    /* A long faint tail with a short bright head on top. */
    const strokes = [
      { from: life - 0.34, width: 1.4, alpha: 0.4 },
      { from: life - 0.06, width: 2.6, alpha: 1 },
    ];
    for (const inner of [false, true]) {
      ctx.strokeStyle = COLOURS[(i + (inner ? 1 : 0)) % COLOURS.length];
      for (const stroke of strokes) {
        ctx.globalAlpha = fade * stroke.alpha;
        ctx.lineWidth = stroke.width;
        ctx.beginPath();
        for (const spark of SPARKS) {
          if (spark.inner !== inner) continue;
          const dx = Math.cos(spark.angle) * spark.far * reach;
          const dy = Math.sin(spark.angle) * spark.far * reach;
          ctx.moveTo(x + dx * spread(stroke.from), top + dy * spread(stroke.from) + fall(stroke.from));
          ctx.lineTo(x + dx * spread(life), top + dy * spread(life) + fall(life));
        }
        ctx.stroke();
      }
    }
  });
  ctx.globalAlpha = 1;
}

export function NewYearFireworks() {
  return useNewYear() ? <Show /> : null;
}

function Show() {
  const [stage, setStage] = useState<"waiting" | "on" | "leaving" | "over">("waiting");
  const canvas = useRef<HTMLCanvasElement>(null);

  /* The first frame only comes once the tab is in view, so a page opened in the
     background keeps its fireworks until the student looks at it. */
  useEffect(() => {
    if (seenBefore()) return;
    const frame = window.requestAnimationFrame(() => {
      markSeen();
      setStage("on");
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (stage !== "on") return;
    const leave = () => setStage("leaving");
    const timer = window.setTimeout(leave, SHOW_MS);
    const events = ["pointerdown", "keydown", "wheel", "touchmove"] as const;
    events.forEach((name) => window.addEventListener(name, leave, { passive: true }));
    return () => {
      window.clearTimeout(timer);
      events.forEach((name) => window.removeEventListener(name, leave));
    };
  }, [stage]);

  useEffect(() => {
    if (stage !== "leaving") return;
    const timer = window.setTimeout(() => setStage("over"), FADE_MS);
    return () => window.clearTimeout(timer);
  }, [stage]);

  const visible = stage === "on" || stage === "leaving";
  useEffect(() => {
    const node = canvas.current;
    const ctx = node?.getContext("2d");
    if (!visible || !node || !ctx) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const sharpness = Math.min(window.devicePixelRatio || 1, 2);
    const fit = () => {
      node.width = Math.round(node.clientWidth * sharpness);
      node.height = Math.round(node.clientHeight * sharpness);
      ctx.setTransform(sharpness, 0, 0, sharpness, 0, 0);
    };
    fit();
    window.addEventListener("resize", fit);

    const startedAt = performance.now();
    let frame = 0;
    const draw = (now: number) => {
      drawSky(ctx, node.clientWidth, node.clientHeight, (now - startedAt) / 1000);
      frame = window.requestAnimationFrame(draw);
    };
    frame = window.requestAnimationFrame(draw);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", fit);
    };
  }, [visible]);

  if (!visible) return null;
  return (
    <div className={cn(s.show, stage === "leaving" && s.leaving)} aria-hidden="true">
      <canvas ref={canvas} className={s.sky} />
      <p className={s.words}>Happy New Year</p>
      <p className={s.year}>{YEAR}</p>
    </div>
  );
}
