import { ChevronRight } from "lucide-react";
import Link from "next/link";
import type { Route } from "next";

import { articlesForExam } from "@/lib/seo/blog-content";
import { EXAM_HUBS } from "@/lib/seo/exams";
import { JAMB_SUBJECTS } from "@/lib/seo/jamb-content";

/* Every /jamb page: breadcrumb, then the page beside a sidebar of JAMB
   subjects and JAMB guides only. Nothing here links into UI material. */
export default function JambLayout({ children }: { children: React.ReactNode }) {
  const guides = articlesForExam("JAMB");

  return (
    <div className="min-h-screen bg-[#09090b] text-white">
      <nav aria-label="Breadcrumb" className="mx-auto max-w-6xl px-5 pt-6 pb-2">
        <ol className="flex items-center gap-1.5 text-xs text-white/40">
          <li>
            <Link href="/" className="hover:text-[#e09040] transition-colors">
              Home
            </Link>
          </li>
          <li>
            <ChevronRight className="h-3 w-3" />
          </li>
          <li>
            <Link href={"/jamb" as Route} className="hover:text-[#e09040] transition-colors">
              JAMB UTME
            </Link>
          </li>
        </ol>
      </nav>

      <div className="mx-auto max-w-6xl px-5 py-8 lg:flex lg:gap-12">
        <main className="min-w-0 flex-1">{children}</main>

        <aside className="hidden w-72 shrink-0 lg:block">
          <div className="sticky top-8 space-y-8">
            <div>
              <h3 className="mb-3 text-xs font-bold uppercase tracking-widest text-white/60">JAMB subjects</h3>
              <ul className="space-y-1.5">
                {JAMB_SUBJECTS.map((subject) => (
                  <li key={subject.slug}>
                    <Link
                      href={`/jamb/${subject.slug}` as Route}
                      className="block rounded-lg px-3 py-2 text-sm text-white/50 hover:bg-white/5 hover:text-[#e09040] transition-colors"
                    >
                      {subject.fullName}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {guides.length > 0 ? (
              <div>
                <h3 className="mb-3 text-xs font-bold uppercase tracking-widest text-white/60">JAMB guides</h3>
                <ul className="space-y-1.5">
                  {guides.map((guide) => (
                    <li key={guide.slug}>
                      <Link
                        href={`/blog/${guide.slug}` as Route}
                        className="block rounded-lg px-3 py-2 text-sm text-white/50 hover:bg-white/5 hover:text-[#e09040] transition-colors"
                      >
                        {guide.title}
                      </Link>
                    </li>
                  ))}
                  <li>
                    <Link
                      href={EXAM_HUBS.JAMB.guides as Route}
                      className="block rounded-lg px-3 py-2 text-sm text-[#e09040]/70 hover:bg-white/5 hover:text-[#e09040] transition-colors"
                    >
                      All JAMB guides →
                    </Link>
                  </li>
                </ul>
              </div>
            ) : null}

            <div className="rounded-xl border border-[#e09040]/20 bg-[#e09040]/5 p-5">
              <p className="mb-2 text-sm font-semibold text-white/80">Ready to practise?</p>
              <p className="mb-4 text-xs text-white/40">Your first full JAMB paper is free, with up to 3 tries.</p>
              <Link
                href={"/signup?board=JAMB" as Route}
                className="block w-full rounded-lg bg-[#e09040] py-2.5 text-center text-sm font-semibold text-[#09090b] hover:bg-[#e09040]/90 transition-colors"
              >
                Start free →
              </Link>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
