import type { NoteLevel } from "@/lib/api/study-notes";

/* How well a student knows a topic: a name, a colour and a ring of three
   arcs that fill up from New to Mastered. */

export const LEVELS: readonly NoteLevel[] = ["NEW", "LEARNING", "SOLID", "MASTERED"];

export const LEVEL: Record<NoteLevel, { step: number; name: string; fill: string; ink: string }> = {
  NEW: { step: 0, name: "New", fill: "#55555f", ink: "#a1a1aa" },
  LEARNING: { step: 1, name: "Learning", fill: "#c07a35", ink: "#d9a066" },
  SOLID: { step: 2, name: "Solid", fill: "#e09040", ink: "#f0b060" },
  MASTERED: { step: 3, name: "Mastered", fill: "#f5c890", ink: "#f5c890" },
};

const ARCS = [[10, 110], [130, 230], [250, 350]] as const;

function arcPath(centre: number, radius: number, from: number, to: number): string {
  const point = (degrees: number) => {
    const a = ((degrees - 90) * Math.PI) / 180;
    return `${(centre + radius * Math.cos(a)).toFixed(2)} ${(centre + radius * Math.sin(a)).toFixed(2)}`;
  };
  return `M${point(from)}A${radius} ${radius} 0 0 1 ${point(to)}`;
}

export function LevelRing({ level, size, label }: { level: NoteLevel; size: number; label?: string }) {
  const width = size > 40 ? 7 : 4;
  const { step, name, fill } = LEVEL[level];
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={name}>
      {ARCS.map(([from, to], i) => (
        <path
          key={from}
          d={arcPath(size / 2, size / 2 - width - (size > 40 ? 1 : 0), from, to)}
          fill="none"
          stroke={i < step ? fill : "rgba(255,255,255,.1)"}
          strokeWidth={width}
          strokeLinecap="round"
        />
      ))}
      {label ? (
        <text x="50%" y="50%" dy=".36em" textAnchor="middle" fill="#fafafa" fontSize="20" fontWeight="700" fontFamily="var(--ui-num)">
          {label}
        </text>
      ) : null}
    </svg>
  );
}
