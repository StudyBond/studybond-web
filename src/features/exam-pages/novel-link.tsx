import Link from "next/link";
import type { Route } from "next";

import { NOVEL } from "@/lib/seo/novel-content";
import { Arrow } from "./parts";

/* A link to the novel guide, drawn as a small reading-list slip, for the
   JAMB and Use of English pages. */
export function NovelLink({ className }: { className?: string }) {
  return (
    <Link className={className ? `xp-novel ${className}` : "xp-novel"} href={`/jamb/${NOVEL.slug}` as Route}>
      <span className="xp-novel-top">
        <span>The {NOVEL.exam} novel</span>
        <span>Free guide</span>
      </span>
      <span className="xp-novel-body">
        <span>
          <b>{NOVEL.title}</b>
          <small>
            by {NOVEL.author}: summary, characters and themes, chapter by chapter
          </small>
        </span>
        <Arrow className="ic xp-novel-go" />
      </span>
    </Link>
  );
}
