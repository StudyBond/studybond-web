import type { JourneyPoint } from "@/lib/seo/novel-content";

/* Ade's ups and downs through the book, drawn like a line in an exercise
   book. Server-rendered: the points are buttons, and their notes show on
   hover or tap (focus) with CSS alone. One series, so no legend; the list
   under the chart carries the same notes for screen readers. */

const CHAPTERS = 11;

/** x in percent: chapters sit in equal bands, and two points in one chapter share its band. */
function positions(points: JourneyPoint[]) {
  return points.map((point, i) => {
    const same = points.filter((p) => p.chapter === point.chapter);
    const k = same.indexOf(point);
    const inBand = same.length === 1 ? 0.5 : (k + 1) / (same.length + 1);
    const x = ((point.chapter - 1 + inBand) / CHAPTERS) * 100;
    // Keep the line off the very top and bottom edges.
    const y = 6 + (1 - point.level / 100) * 88;
    return { ...point, x, y, i };
  });
}

export function JourneyChart({ points }: { points: JourneyPoint[] }) {
  const placed = positions(points);
  const path = placed.map((p, i) => `${i === 0 ? "M" : "L"}${(p.x * 10).toFixed(1)} ${(p.y * 3.6).toFixed(1)}`).join(" ");

  return (
    <figure className="nv-chart">
      <div className="nv-chart-axis" aria-hidden="true">
        <span>Wings</span>
        <span>Wounds</span>
      </div>
      <div className="nv-chart-plot">
        <svg viewBox="0 0 1000 360" preserveAspectRatio="none" aria-hidden="true">
          {[25, 50, 75].map((level) => (
            <line key={level} x1="0" x2="1000" y1={(6 + (1 - level / 100) * 88) * 3.6} y2={(6 + (1 - level / 100) * 88) * 3.6} className="nv-grid" />
          ))}
          {Array.from({ length: CHAPTERS - 1 }, (_, i) => (
            <line key={i} x1={((i + 1) / CHAPTERS) * 1000} x2={((i + 1) / CHAPTERS) * 1000} y1="0" y2="360" className="nv-band" />
          ))}
          <path d={path} className="nv-line" />
        </svg>
        {placed.map((p) => (
          <button
            key={p.i}
            type="button"
            className={`nv-pt${p.x > 70 ? " nv-pt-l" : ""}${p.x < 15 ? " nv-pt-r" : ""}${p.y > 70 ? " nv-pt-up" : ""}`}
            style={{ left: `${p.x}%`, top: `${p.y}%` }}
          >
            <span className="nv-pt-dot" />
            <span className="nv-pt-tip">
              <b>Chapter {p.chapter}</b>
              {p.note}
            </span>
          </button>
        ))}
        {placed
          .filter((p) => p.label)
          .map((p) => (
            <span
              key={`l${p.i}`}
              aria-hidden="true"
              className={`nv-lab${p.label === "Lowest point" || p.chapter === 11 ? "" : " nv-lab-wide"}${p.x > 70 ? " nv-lab-l" : ""}${p.x < 8 ? " nv-lab-r" : ""}${p.y > 85 ? " nv-lab-side" : p.y > 60 ? " nv-lab-up" : ""}`}
              style={{ left: `${p.x}%`, top: `${p.y}%` }}
            >
              {p.label}
            </span>
          ))}
      </div>
      <div className="nv-chart-x" aria-hidden="true">
        {Array.from({ length: CHAPTERS }, (_, i) => (
          <span key={i}>{i + 1}</span>
        ))}
      </div>
      <figcaption>
        <span className="nv-chart-xl">Chapter</span>
        How things stand for Ade, chapter by chapter. This is our own reading of the story, not a measurement. Tap or
        hover over a point to see what happens there.
      </figcaption>
      <ol className="sr-only">
        {placed.map((p) => (
          <li key={p.i}>
            Chapter {p.chapter}: {p.note}
          </li>
        ))}
      </ol>
    </figure>
  );
}
