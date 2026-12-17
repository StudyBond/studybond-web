import Link from "next/link";
import type { Route } from "next";

/* Pieces the public exam pages share, in the homepage's own style
   (landing.css + exam-pages.css). */

/** **bold** and [text](/link) only. Text comes from our own content files, never from users. */
export function inlineMarkdown(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/\*\*(.+?)\*\*/g, "<b>$1</b>")
    .replace(/\[(.+?)\]\((\/[^)\s]*)\)/g, `<a href="$2">$1</a>`);
}

export function Arrow({ className = "ic" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

export function Tick() {
  return (
    <svg className="ic" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

export function Crumbs({ trail }: { trail: { href?: string; label: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="xp-crumb">
      {trail.map((step, i) => (
        <span key={step.label} style={{ display: "contents" }}>
          {i > 0 ? <i>/</i> : null}
          {step.href ? <Link href={step.href as Route}>{step.label}</Link> : <span>{step.label}</span>}
        </span>
      ))}
    </nav>
  );
}

export function SectionHead({ id, title, children }: { id?: string; title: React.ReactNode; children?: React.ReactNode }) {
  return (
    <div className="sec-h">
      <h2 id={id} style={{ scrollMarginTop: 24 }}>
        {title}
      </h2>
      {children ? <p>{children}</p> : null}
    </div>
  );
}

export function Faq({ items }: { items: { question: string; answer: string }[] }) {
  return (
    <div className="faq">
      {items.map((item) => (
        <details key={item.question}>
          <summary>
            {item.question}
            <svg className="ic" viewBox="0 0 24 24" aria-hidden="true">
              <path d="m6 9 6 6 6-6" />
            </svg>
          </summary>
          <p dangerouslySetInnerHTML={{ __html: inlineMarkdown(item.answer) }} />
        </details>
      ))}
    </div>
  );
}

export function Close({ title, accent, text, href, cta }: { title: string; accent: string; text: string; href: string; cta: string }) {
  return (
    <section className="close">
      <div className="wrap close-in">
        <div>
          <h2>
            {title} <span>{accent}</span>
          </h2>
          <p>{text}</p>
        </div>
        <Link className="btn btn-p" href={href as Route}>
          {cta}
        </Link>
      </div>
    </section>
  );
}
