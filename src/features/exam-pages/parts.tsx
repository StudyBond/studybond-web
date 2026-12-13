import Link from "next/link";
import type { Route } from "next";
import { ArrowRight } from "lucide-react";

/* Small pieces shared by the public exam pages (/jamb and its subjects).
   Same look as the UI Post-UTME pages: dark cards, orange accents. */

/** **bold** and [text](/link) only. Text comes from our own content files, never from users. */
export function inlineMarkdown(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/\*\*(.+?)\*\*/g, "<strong class='text-white/75 font-semibold'>$1</strong>")
    .replace(/\[(.+?)\]\((\/[^)\s]*)\)/g, `<a href="$2" class="text-[#e09040] hover:underline">$1</a>`);
}

export function SectionTitle({ id, children, lead }: { id?: string; children: React.ReactNode; lead?: React.ReactNode }) {
  return (
    <div className="mb-5">
      <h2 id={id} className="scroll-mt-24 text-2xl font-bold tracking-tight">
        {children}
      </h2>
      {lead ? <p className="mt-2 text-sm text-white/45 leading-relaxed max-w-3xl">{lead}</p> : null}
    </div>
  );
}

export function PrimaryLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href as Route}
      className="inline-flex items-center gap-2 rounded-xl bg-[#e09040] px-6 py-3 text-sm font-semibold text-[#09090b] hover:bg-[#e09040]/90 transition-colors"
    >
      {children} <ArrowRight className="h-4 w-4" />
    </Link>
  );
}

export function SecondaryLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href as Route}
      className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-6 py-3 text-sm font-medium text-white/70 hover:bg-white/10 transition-colors"
    >
      {children}
    </Link>
  );
}

const LETTERS = ["A", "B", "C", "D", "E"];

/** A real past question. The answer and explanation sit in a <details>, so
 *  students can try first and crawlers still read the whole thing. */
export function SampleQuestion({
  label,
  source,
  instruction,
  question,
  options,
  answer,
  explanation,
}: {
  label?: string;
  source: string;
  instruction?: string;
  question: string;
  options: string[];
  answer: string;
  explanation: string;
}) {
  const answerText = options[LETTERS.indexOf(answer)];
  return (
    <div className="rounded-xl border border-white/6 bg-white/2 p-5">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        {label ? (
          <span className="inline-block rounded-full bg-[#e09040]/10 px-2.5 py-0.5 text-xs font-medium text-[#e09040]">
            {label}
          </span>
        ) : null}
        <span className="text-xs text-white/35">{source}</span>
      </div>
      {instruction ? <p className="mb-1.5 text-xs italic text-white/40">{instruction}</p> : null}
      <p className="mb-3 text-sm font-medium text-white/75 leading-relaxed">{question}</p>
      <ol className="mb-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
        {options.map((option, i) => (
          <li key={option} className="rounded-lg border border-white/6 bg-white/2 px-3 py-2 text-xs text-white/55">
            <span className="mr-1.5 font-semibold text-white/40">{LETTERS[i]}.</span>
            {option}
          </li>
        ))}
      </ol>
      <details className="group rounded-lg border border-[#e09040]/10 bg-[#e09040]/2">
        <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-2.5 text-xs font-semibold text-[#e09040] select-none hover:bg-[#e09040]/5 [&::-webkit-details-marker]:hidden">
          <span>Show the answer and why</span>
          <span className="text-xs transition-transform duration-200 group-open:rotate-90">▶</span>
        </summary>
        <div className="border-t border-[#e09040]/10 px-4 pb-3 pt-2 text-xs leading-relaxed text-white/60">
          <p className="mb-2 font-semibold text-white/80">
            Answer: <span className="text-[#e09040]">{answer}. {answerText}</span>
          </p>
          {explanation.split("\n\n").map((paragraph) => (
            <p key={paragraph} className="mt-1.5">
              {paragraph}
            </p>
          ))}
        </div>
      </details>
    </div>
  );
}

export function FaqList({ items }: { items: { question: string; answer: string }[] }) {
  return (
    <div className="divide-y divide-white/6">
      {items.map((item) => (
        <details key={item.question} className="group">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-sm font-medium text-white/80 select-none [&::-webkit-details-marker]:hidden">
            {item.question}
            <ArrowRight className="h-4 w-4 shrink-0 text-white/20 transition-transform duration-200 group-open:rotate-90" />
          </summary>
          <div
            className="pb-5 text-sm leading-relaxed text-white/50"
            dangerouslySetInnerHTML={{ __html: inlineMarkdown(item.answer) }}
          />
        </details>
      ))}
    </div>
  );
}

export function ClosingCta({ title, text, href, cta }: { title: string; text: string; href: string; cta: string }) {
  return (
    <section className="rounded-2xl border border-[#e09040]/20 bg-gradient-to-br from-[#e09040]/8 to-transparent p-8 text-center md:p-12">
      <h2 className="mb-3 text-2xl font-bold tracking-tight md:text-3xl">{title}</h2>
      <p className="mx-auto mb-6 max-w-xl text-sm text-white/50 md:text-base">{text}</p>
      <PrimaryLink href={href}>{cta}</PrimaryLink>
    </section>
  );
}
