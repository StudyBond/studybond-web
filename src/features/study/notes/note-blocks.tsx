"use client";

import { Fragment, useMemo } from "react";
import katex from "katex";
import "katex/dist/katex.min.css";
import { motion, useReducedMotion } from "framer-motion";

import type { NoteBlock } from "@/lib/api/study-notes";
import { cn } from "@/lib/utils/cn";
import s from "./note.module.css";

/* Satoshi has no Greek letters and few maths signs, so Ω, λ, μ, √ and ∝
   fell back to a font that drew them small and odd. They are drawn in the
   system font instead. */
const SYMBOLS = /([Ͱ-Ͽ∀-⋿])/g;

function Symbols({ text }: { text: string }) {
  const parts = text.split(SYMBOLS);
  return (
    <>
      {parts.map((part, i) => (i % 2 === 1 ? <span key={i} className={s.sym}>{part}</span> : <Fragment key={i}>{part}</Fragment>))}
    </>
  );
}

/** Note text: plain, with **bold** as the only mark-up. Numbers like 3 600 never break across lines. */
export function NoteText({ text }: { text: string }) {
  const kept = text.replace(/(\d) (?=\d{3}(?!\d))/g, "$1 ");
  const parts = kept.split(/(\*\*[^*]+\*\*)/g);
  return (
    <>
      {parts.map((part, i) =>
        part.startsWith("**") && part.endsWith("**")
          ? <b key={i}><Symbols text={part.slice(2, -2)} /></b>
          : <Symbols key={i} text={part} />,
      )}
    </>
  );
}

/** Appears a little after the one before it, as if being read out. Off for reduced motion. */
export function Reveal({ i = 0, children, className }: { i?: number; children: React.ReactNode; className?: string }) {
  const still = useReducedMotion();
  if (still) return <div className={className}>{children}</div>;
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut", delay: 0.1 + 0.25 * i }}
    >
      {children}
    </motion.div>
  );
}

function Formula({ latex }: { latex: string }) {
  const html = useMemo(() => katex.renderToString(latex, { throwOnError: false, displayMode: true }), [latex]);
  // KaTeX's own output from a note file the team wrote.
  return <div className={s.formula} dangerouslySetInnerHTML={{ __html: html }} />;
}

function Ladder({ block }: { block: Extract<NoteBlock, { type: "ladder" }> }) {
  const still = useReducedMotion();
  const max = Math.max(...block.bars.map((b) => b.value));
  return (
    <div className={s.ml} style={{ alignItems: "start" }}>
      <span className={s.mlK} style={{ paddingTop: 4 }}>{block.label}</span>
      <div
        className={s.ladder}
        role="img"
        aria-label={block.bars.map((b) => `${b.value} at ${b.label}`).join(", ")}
      >
        {block.bars.map((bar, i) => (
          <div key={i}>
            <motion.span
              className={s.ladderVal}
              initial={still ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 + 0.4 * i, duration: 0.3 }}
            >
              {bar.value}
            </motion.span>
            <motion.b
              style={{ height: Math.round((bar.value / max) * 110) }}
              initial={still ? false : { scaleY: 0 }}
              animate={{ scaleY: 1 }}
              transition={{ delay: 0.3 + 0.4 * i, duration: 0.5, ease: [0.2, 0.7, 0.2, 1] }}
            />
            <span className={s.ladderLabel}>{bar.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/** A string fixed at both ends in n loops: a faint outline and the string itself swinging. */
function loopPaths(n: number, y: number) {
  const W = 220, x0 = 60, a = 15;
  let up = `M${x0},${y}`, dn = `M${x0},${y}`, live = `M${x0},${y}`;
  for (let i = 0; i < n; i++) {
    const st = x0 + (W / n) * i, e = x0 + (W / n) * (i + 1), m = (st + e) / 2;
    up += ` Q${m},${y - 2 * a} ${e},${y}`;
    dn += ` Q${m},${y + 2 * a} ${e},${y}`;
    // next-door loops move opposite ways, as on a real string
    live += ` Q${m},${y + (i % 2 ? 2 : -2) * a} ${e},${y}`;
  }
  return (
    <>
      <path d={up} stroke="#e09040" strokeWidth="1.5" fill="none" opacity=".28" />
      <path d={dn} stroke="#e09040" strokeWidth="1.5" fill="none" opacity=".28" />
      <path className={s.swing} style={{ transformOrigin: `0 ${y}px` }} d={live} stroke="#e09040" strokeWidth="2.2" fill="none" />
      <circle cx={x0} cy={y} r="3.5" fill="#d4d4d8" />
      <circle cx={x0 + W} cy={y} r="3.5" fill="#d4d4d8" />
    </>
  );
}

function Loops({ rows }: { rows: Array<{ loops: number; side: string; caption: string }> }) {
  const h = 32 + 70 * rows.length;
  return (
    <svg
      viewBox={`0 0 340 ${h}`}
      width="100%"
      role="img"
      aria-label={rows.map((r) => `${r.side}: ${r.caption}`).join(". ")}
      style={{ marginTop: 6 }}
    >
      {rows.map((r, i) => {
        const y = 32 + 70 * i;
        return (
          <g key={i}>
            {loopPaths(r.loops, y)}
            <text x="0" y={y - 2} fill="#a1a1aa" fontSize="12">{r.side}</text>
            <text x="60" y={y + 34} fill="#d4d4d8" fontSize="12">{r.caption}</text>
          </g>
        );
      })}
    </svg>
  );
}

function StandingWave() {
  return (
    <svg
      viewBox="0 0 340 100"
      width="100%"
      role="img"
      aria-label="A string fixed at both ends swinging in one loop: a node at each end and an antinode in the middle. One loop is half a wave."
      style={{ margin: "2px 0" }}
    >
      {loopPaths(1, 46)}
      <text x="60" y="80" fill="#d4d4d8" fontSize="12" textAnchor="middle">node</text>
      <text x="280" y="80" fill="#d4d4d8" fontSize="12" textAnchor="middle">node</text>
      <text x="170" y="18" fill="#d4d4d8" fontSize="12" textAnchor="middle">antinode</text>
      <text x="170" y="97" fill="#a1a1aa" fontSize="12" textAnchor="middle">one loop = half a wave</text>
    </svg>
  );
}

export function NoteBlockView({ block, i = 0 }: { block: NoteBlock; i?: number }) {
  switch (block.type) {
    case "text":
      return (
        <Reveal i={i}>
          <p className={cn(block.muted && cn(s.muted, s.small), block.rule && s.rule)}>
            <NoteText text={block.text} />
          </p>
        </Reveal>
      );
    case "step":
      return (
        <Reveal i={i} className={s.ml}>
          <span className={s.mlK}>{block.label}</span>
          <span className={s.mlV}>
            <NoteText text={block.value} />
            {block.why ? <span className={s.mlW}><NoteText text={block.why} /></span> : null}
          </span>
        </Reveal>
      );
    case "formula":
      return <Reveal i={i}><Formula latex={block.latex} /></Reveal>;
    case "ladder":
      return <Ladder block={block} />;
    case "loops":
      return <Loops rows={block.rows} />;
    case "standingWave":
      return <StandingWave />;
    case "split":
      return null;
  }
}

export function NoteBlocks({ blocks }: { blocks: NoteBlock[] }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      {blocks.map((block, i) => <NoteBlockView key={i} block={block} i={i} />)}
    </div>
  );
}
