import Link from "next/link";
import type { Route } from "next";
import { ArrowRight, Calendar, Clock } from "lucide-react";

import type { BlogArticle } from "@/lib/seo/blog-content";

export function readMinutes(article: BlogArticle): number {
  const words = article.sections.reduce((sum, section) => sum + section.content.split(/\s+/).length, 0);
  return Math.max(3, Math.ceil(words / 200));
}

export function GuideCards({ articles }: { articles: BlogArticle[] }) {
  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
      {articles.map((article) => (
        <article
          key={article.slug}
          className="group relative flex flex-col justify-between rounded-2xl border border-white/6 bg-white/2 p-6 transition-all duration-300 hover:border-[#e09040]/25 hover:bg-[#e09040]/3"
        >
          <div>
            <div className="mb-4 flex items-center gap-3 text-xs text-white/40">
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" />
                {new Date(article.dateModified).toLocaleDateString("en-NG", { year: "numeric", month: "short", day: "numeric" })}
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" />
                {readMinutes(article)} min read
              </span>
            </div>
            <h3 className="mb-2 line-clamp-2 text-lg font-bold tracking-tight text-white transition-colors group-hover:text-[#e09040]">
              <Link href={`/blog/${article.slug}` as Route}>{article.title}</Link>
            </h3>
            <p className="mb-6 line-clamp-3 text-xs leading-relaxed text-white/40 md:text-sm">{article.metaDescription}</p>
          </div>
          <div className="border-t border-white/6 pt-4">
            <Link
              href={`/blog/${article.slug}` as Route}
              className="inline-flex items-center gap-2 text-xs font-semibold text-[#e09040] transition-transform group-hover:translate-x-1"
            >
              Read the guide <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </article>
      ))}
    </div>
  );
}
