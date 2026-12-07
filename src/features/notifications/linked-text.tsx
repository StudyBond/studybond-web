import type { Route } from "next";
import Link from "next/link";
import type { ReactNode } from "react";

/* Admin-written text (a notice body) with its web addresses made clickable.
   Catches "https://…", "www.…" and bare addresses like "wa.me/123" or
   "studybond.app/pricing", plus email addresses. Our own site opens in place;
   everything else opens in a new tab. Only http(s) and mailto links are ever
   made, so a typed "javascript:" can't become a link. */

const TLDS = "com|app|ng|org|net|io|co|me|edu|gov|info|link|ly|gl|gg|tv|ai|dev|uk|us";
const FINDER = new RegExp(
  [
    String.raw`([a-z0-9._%+-]+@(?:[a-z0-9-]+\.)+[a-z]{2,})`, // email
    String.raw`((?:https?:\/\/|www\.)[^\s<>"]+)`, // full address
    String.raw`((?:[a-z0-9-]+\.)+(?:${TLDS})(?:\.[a-z]{2})?(?::\d+)?(?:\/[^\s<>"]*)?)(?![a-z0-9@-])`, // bare address
  ].join("|"),
  "gi",
);

const OWN_HOSTS = new Set(["studybond.app", "www.studybond.app"]);

/** Drop a full stop, comma or unmatched ")" that ends the sentence, not the link. */
function trimEnd(raw: string): [string, string] {
  let link = raw;
  while (link.length > 0) {
    const last = link[link.length - 1];
    if (/[.,;:!?'"*]/.test(last)) {
      link = link.slice(0, -1);
    } else if (last === ")" && (link.match(/\(/g)?.length ?? 0) < (link.match(/\)/g)?.length ?? 0)) {
      link = link.slice(0, -1);
    } else {
      break;
    }
  }
  return [link, raw.slice(link.length)];
}

function toHref(link: string, isEmail: boolean): string | null {
  if (isEmail) return `mailto:${link}`;
  const full = /^https?:\/\//i.test(link) ? link : `https://${link}`;
  try {
    const url = new URL(full);
    return url.protocol === "http:" || url.protocol === "https:" ? url.href : null;
  } catch {
    return null;
  }
}

export function LinkedText({ text, className, onLinkClick }: { text: string; className?: string; onLinkClick?: (outside: boolean) => void }) {
  const parts: ReactNode[] = [];
  let at = 0;

  for (const match of text.matchAll(FINDER)) {
    const start = match.index ?? 0;
    // A bare address glued to a word ("hello.com" inside "say-hello.com") is fine,
    // but skip one that is really the tail of an email or a longer address.
    if (start > 0 && /[@/]/.test(text[start - 1])) continue;

    const isEmail = Boolean(match[1]);
    const [link, rest] = isEmail ? [match[0], ""] : trimEnd(match[0]);
    const href = link ? toHref(link, isEmail) : null;
    if (!href) continue;

    if (start > at) parts.push(text.slice(at, start));
    const url = isEmail ? null : new URL(href);
    if (url && OWN_HOSTS.has(url.hostname)) {
      parts.push(
        <Link key={start} href={`${url.pathname}${url.search}${url.hash}` as Route} onClick={() => onLinkClick?.(false)}>
          {link}
        </Link>,
      );
    } else {
      parts.push(
        <a key={start} href={href} target={isEmail ? undefined : "_blank"} rel="noopener noreferrer" onClick={() => onLinkClick?.(true)}>
          {link}
        </a>,
      );
    }
    if (rest) parts.push(rest);
    at = start + match[0].length;
  }

  if (at < text.length) parts.push(text.slice(at));
  return <p className={className}>{parts}</p>;
}
