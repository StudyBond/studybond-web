"use client";

import { useEffect, useRef, type PointerEvent } from "react";
import { createPortal } from "react-dom";

import { caveat } from "@/features/home/home-fonts";
import { NEW_YEAR_FIRST_DAY } from "@/lib/new-year";
import { useNewYear } from "@/lib/use-new-year";
import { useNewYearShow } from "@/lib/use-new-year-show";
import { cn } from "@/lib/utils/cn";
import s from "./new-year-fireworks.module.css";

/* The New Year show. It plays by itself once per device, and NewYearReplay plays
   it again. Lights form the old year, its last digit falls away, and the new one
   drops into its place. A tap sets off a firework. Put it only on pages where nobody is in
   the middle of something, never on an exam. */

const NEW_YEAR = NEW_YEAR_FIRST_DAY.slice(0, 4);
const OLD_YEAR = String(Number(NEW_YEAR) - 1);
/* Seconds from the start. The words' delays are in the stylesheet. */
const GATHERED = 1.6;
/* The old digit loses its grip and falls. The new one drops in and lands. */
const SLIP = 4.4;
const FALL = 5;
const DROP = 5.25;
const LAND = 5.8;
const SETTLED = LAND + 0.9;
const END = 13;

const CREAM = "#FFF6E3";
const GOLD = "#F2BC4B";
const COLOURS = [GOLD, "#E09040", CREAM, "#35B37E"];

/* When each one goes up, and where it bursts (share of the screen). */
const ROCKETS = [
  { at: 6.2, x: 0.2, y: 0.2 },
  { at: 6.5, x: 0.8, y: 0.16 },
  { at: 7.0, x: 0.5, y: 0.1 },
  { at: 7.6, x: 0.12, y: 0.3 },
  { at: 8.0, x: 0.88, y: 0.28 },
  { at: 8.6, x: 0.34, y: 0.13 },
  { at: 9.1, x: 0.7, y: 0.12 },
  { at: 9.7, x: 0.16, y: 0.18 },
  { at: 10.0, x: 0.86, y: 0.2 },
  { at: 10.3, x: 0.5, y: 0.14 },
  { at: 10.6, x: 0.3, y: 0.24 },
  { at: 10.8, x: 0.72, y: 0.24 },
];
const RISE = 0.75;
const SPARK_LIFE = 1.8;

/* The same "random" number for the same n, so every frame agrees. */
const scatter = (n: number) => Math.abs(Math.sin(n * 127.1) * 43758.5453) % 1;
const clamp = (n: number) => Math.min(1, Math.max(0, n));
const easeOut = (n: number) => 1 - (1 - clamp(n)) ** 3;
const easeBoth = (n: number) => clamp(n) ** 2 * (3 - 2 * clamp(n));

/* A burst is a ball of sparks, each with its own direction and reach. The inner
   ones take the next colour. */
const SPARKS = Array.from({ length: 150 }, (_, k) => ({
  angle: (k / 150) * Math.PI * 2 + scatter(k) * 0.3,
  far: k % 3 === 0 ? 0.2 + 0.35 * scatter(k + 500) : 0.55 + 0.45 * Math.sqrt(scatter(k + 900)),
  inner: k % 3 === 0,
}));

type Point = { x: number; y: number };
type Tap = Point & { at: number };
type Stage = {
  width: number;
  height: number;
  font: string;
  /* Where the year is written: left edge and baseline. */
  left: number;
  baseline: number;
  dot: number;
  /* The digits both years share, and the last digit before and after. */
  kept: Point[];
  before: Point[];
  after: Point[];
  size: number;
  lastLeft: number;
};

/* The points that fill a piece of text, on a grid. */
function pointsOf(text: string, font: string, size: number, step: number): Point[] {
  const sheet = document.createElement("canvas");
  sheet.width = Math.ceil(size * text.length);
  sheet.height = Math.ceil(size * 1.4);
  const ctx = sheet.getContext("2d", { willReadFrequently: true });
  if (!ctx) return [];
  ctx.font = font;
  ctx.fillText(text, 0, size);
  const { data } = ctx.getImageData(0, 0, sheet.width, sheet.height);
  const points: Point[] = [];
  for (let y = step / 2; y < sheet.height; y += step) {
    for (let x = step / 2; x < sheet.width; x += step) {
      if (data[(Math.floor(y) * sheet.width + Math.floor(x)) * 4 + 3] > 128) points.push({ x, y: y - size });
    }
  }
  return points;
}

function setStageUp(canvas: HTMLCanvasElement, holder: HTMLElement): Stage | null {
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const style = window.getComputedStyle(holder);
  const size = parseFloat(style.fontSize);
  const font = `${style.fontWeight} ${size}px ${style.fontFamily}`;
  ctx.font = font;
  const shared = NEW_YEAR.slice(0, -1);
  const [oldLast, newLast] = [OLD_YEAR.slice(-1), NEW_YEAR.slice(-1)];
  const lastAt = ctx.measureText(shared).width;
  const lastWidth = Math.max(ctx.measureText(oldLast).width, ctx.measureText(newLast).width);
  const tall = ctx.measureText(NEW_YEAR).actualBoundingBoxAscent;
  const box = holder.getBoundingClientRect();
  const left = canvas.clientWidth / 2 - (lastAt + lastWidth) / 2;
  const baseline = box.top + box.height / 2 + tall / 2;
  const lastLeft = left + lastAt;
  const step = Math.max(3.6, size / 26);
  const place = (points: Point[], from: number) => points.map((p) => ({ x: p.x + left + from, y: p.y + baseline }));
  return {
    width: canvas.clientWidth,
    height: canvas.clientHeight,
    font,
    left,
    baseline,
    dot: step * 0.36,
    kept: place(pointsOf(shared, font, size, step), 0),
    before: place(pointsOf(oldLast, font, size, step), lastAt),
    after: place(pointsOf(newLast, font, size, step), lastAt),
    size,
    lastLeft,
  };
}

function drawBurst(ctx: CanvasRenderingContext2D, at: Point, life: number, reach: number, colour: number) {
  if (life < 0 || life > SPARK_LIFE) return;
  const spread = (a: number) => 1 - Math.exp(-3.2 * Math.max(0, a));
  const fall = (a: number) => 46 * Math.max(0, a) ** 2;
  const fade = (1 - life / SPARK_LIFE) ** 0.8;
  /* A long faint tail with a short bright head on top. */
  const strokes = [
    { from: life - 0.34, width: 1.4, alpha: 0.4 },
    { from: life - 0.06, width: 2.6, alpha: 1 },
  ];
  for (const inner of [false, true]) {
    ctx.strokeStyle = COLOURS[(colour + (inner ? 1 : 0)) % COLOURS.length];
    for (const stroke of strokes) {
      ctx.globalAlpha = fade * stroke.alpha;
      ctx.lineWidth = stroke.width;
      ctx.beginPath();
      for (const spark of SPARKS) {
        if (spark.inner !== inner) continue;
        const dx = Math.cos(spark.angle) * spark.far * reach;
        const dy = Math.sin(spark.angle) * spark.far * reach;
        ctx.moveTo(at.x + dx * spread(stroke.from), at.y + dy * spread(stroke.from) + fall(stroke.from));
        ctx.lineTo(at.x + dx * spread(life), at.y + dy * spread(life) + fall(life));
      }
      ctx.stroke();
    }
  }
}

function drawTrail(ctx: CanvasRenderingContext2D, from: Point, to: Point, width: number) {
  ctx.globalAlpha = 0.9;
  ctx.strokeStyle = CREAM;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(from.x, from.y);
  ctx.lineTo(to.x, to.y);
  ctx.stroke();
}

/* How far above its place the new digit is: a fall, then two small bounces. */
function heightOfNew(t: number, from: number): number {
  if (t < LAND) return from * (1 - clamp((t - DROP) / (LAND - DROP)) ** 2);
  const bounce = (start: number, long: number, high: number) => {
    const p = (t - start) / long;
    return p > 0 && p < 1 ? 4 * p * (1 - p) * high : 0;
  };
  return bounce(LAND, 0.34, 0.16) + bounce(LAND + 0.34, 0.2, 0.05);
}

/* The year in points of light. */
function drawLights(ctx: CanvasRenderingContext2D, stage: Stage, t: number) {
  const { kept, before, after, size, lastLeft, baseline, width, height, dot } = stage;
  const cream = new Path2D();
  const gold = new Path2D();
  const add = (x: number, y: number, k: number, isGold: boolean) => {
    const r = dot * (0.85 + 0.3 * Math.sin(t * 5 + k * 1.7));
    const path = isGold ? gold : cream;
    path.moveTo(x + r, y);
    path.arc(x, y, r, 0, Math.PI * 2);
  };
  /* Lights rise from below the screen into their places. */
  const gather = (p: Point, k: number) => {
    const e = easeOut((t - 0.1 - 0.5 * scatter(k)) / (GATHERED - 0.6));
    return {
      x: p.x + (scatter(k + 40) - 0.5) * width * 0.8 * (1 - e),
      y: p.y + (height - p.y + 30 + 160 * scatter(k + 80)) * (1 - e),
    };
  };

  const since = t - LAND;
  kept.forEach((p, k) => {
    const at = gather(p, k);
    const far = lastLeft - p.x;
    /* The landing shakes the others, the nearest first, and turns them gold. */
    const wave = since - (far / size) * 0.07;
    const jump = wave > 0 ? size * 0.09 * Math.exp(-6 * wave) * Math.sin(17 * wave) : 0;
    add(at.x, at.y - jump, k, since * size * 5 > far);
  });

  /* The old digit tips over on its corner, then falls. */
  const slip = clamp((t - SLIP) / (FALL - SLIP));
  const falling = Math.max(0, t - FALL);
  const angle = 0.42 * slip ** 2 * (1 + 0.12 * Math.sin(slip * 16)) + falling * 1.9;
  const drop = falling ** 2 * height * 2.6;
  if (baseline + drop - size < height) {
    const corner = { x: lastLeft + size * 0.5, y: baseline };
    before.forEach((p, k) => {
      const at = gather(p, k + 1000);
      const dx = at.x - corner.x;
      const dy = at.y - corner.y;
      add(
        corner.x + dx * Math.cos(angle) - dy * Math.sin(angle) + falling * size * 0.25,
        corner.y + dx * Math.sin(angle) + dy * Math.cos(angle) + drop,
        k,
        false,
      );
    });
  }

  if (t >= DROP) {
    const up = heightOfNew(t, (baseline + size * 0.2) / size) * size;
    after.forEach((p, k) => add(p.x, p.y - up, k, true));
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = CREAM;
  ctx.fill(cream);
  ctx.fillStyle = GOLD;
  ctx.fill(gold);
}

/* Draws the show at `t` seconds. Every place comes from the time alone, so a slow
   phone drops frames and still finishes on time. */
function draw(ctx: CanvasRenderingContext2D, stage: Stage, t: number, taps: Tap[]) {
  const { width, height } = stage;
  ctx.clearRect(0, 0, width, height);
  ctx.lineCap = "round";
  const reach = Math.min(width * 0.42, height * 0.36, 280);

  ROCKETS.forEach((rocket, i) => {
    const age = t - rocket.at;
    if (age < 0) return;
    const x = rocket.x * width;
    const top = rocket.y * height;
    if (age < RISE) {
      const heightAt = (a: number) => height + (top - height) * (1 - (1 - Math.max(0, a) / RISE) ** 2);
      drawTrail(ctx, { x, y: heightAt(age - 0.07) }, { x, y: heightAt(age) }, 2);
    } else drawBurst(ctx, { x, y: top }, age - RISE, reach, i);
  });

  const solid = easeBoth((t - SETTLED) / 0.6);
  if (solid < 1) drawLights(ctx, stage, t);
  if (solid > 0) {
    ctx.globalAlpha = solid;
    ctx.fillStyle = GOLD;
    ctx.font = stage.font;
    ctx.fillText(NEW_YEAR.slice(0, -1), stage.left, stage.baseline);
    ctx.fillText(NEW_YEAR.slice(-1), stage.lastLeft, stage.baseline);
  }

  /* Sparks where it lands. */
  drawBurst(ctx, { x: stage.lastLeft + stage.size * 0.28, y: stage.baseline }, t - LAND, reach * 0.8, 0);
  taps.forEach((tap, i) => drawBurst(ctx, tap, t - tap.at, reach * 0.6, i));
  ctx.globalAlpha = 1;
}

/* Outfit's real name is only known to the page. */
function yearFont(): string {
  const family = [document.documentElement, document.body]
    .map((node) => window.getComputedStyle(node).getPropertyValue("--font-outfit"))
    .find(Boolean);
  return `800 100px ${family || "sans-serif"}`;
}

/** `name` is the student's first name, where the page knows it. */
export function NewYearFireworks({ name }: { name?: string }) {
  return useNewYear() ? <Show name={name} /> : null;
}

function Show({ name }: { name?: string }) {
  const { visible, leaving, skip } = useNewYearShow(END, yearFont);
  const canvas = useRef<HTMLCanvasElement>(null);
  const holder = useRef<HTMLParagraphElement>(null);
  const taps = useRef<Tap[]>([]);
  const startedAt = useRef(0);

  useEffect(() => {
    const node = canvas.current;
    const ctx = node?.getContext("2d");
    if (!visible || !node || !ctx || !holder.current) return;
    const place = holder.current;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let set: Stage | null = null;
    const fit = () => {
      const sharpness = Math.min(window.devicePixelRatio || 1, 2);
      node.width = Math.round(node.clientWidth * sharpness);
      node.height = Math.round(node.clientHeight * sharpness);
      ctx.setTransform(sharpness, 0, 0, sharpness, 0, 0);
      set = setStageUp(node, place);
      if (still && set) draw(ctx, set, END + 10, []);
    };
    fit();
    window.addEventListener("resize", fit);

    startedAt.current = performance.now();
    taps.current = [];
    let frame = 0;
    const next = (now: number) => {
      if (set) draw(ctx, set, Math.max(0, now - startedAt.current) / 1000, taps.current);
      frame = window.requestAnimationFrame(next);
    };
    if (!still) frame = window.requestAnimationFrame(next);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", fit);
    };
  }, [visible]);

  if (!visible) return null;

  const onTap = (event: PointerEvent) => {
    const tap = { x: event.clientX, y: event.clientY, at: (performance.now() - startedAt.current) / 1000 };
    taps.current = [...taps.current.slice(-7), tap];
  };

  /* On the body, so no moving parent can shift it. */
  return createPortal(
    <div className={cn(s.show, caveat.variable, leaving && s.leaving)} onPointerDown={onTap}>
      <canvas ref={canvas} className={s.sky} aria-hidden="true" />
      <p className={s.greeting}>Happy New Year{name ? `, ${name}` : ""}.</p>
      <p ref={holder} className={s.year}>{NEW_YEAR}</p>
      <div className={s.under}>
        <p className={cn(s.story, s.first)}>It asked a lot of you.</p>
        <p className={cn(s.story, s.second)}>You kept going.</p>
        <p className={s.message}>Clean page. Let&rsquo;s fill it well.</p>
      </div>
      <button type="button" className={s.skip} onPointerDown={(event) => event.stopPropagation()} onClick={skip}>Skip</button>
    </div>,
    document.body,
  );
}
