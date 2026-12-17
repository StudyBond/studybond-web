import { fetchRecentWords } from "@/features/words/server";
import type { ArchiveItem } from "@/features/words/types";
import { getPremiumPlans } from "@/lib/premium/get-premium-plans";
import { buildLlmsText, type RecentWord } from "@/lib/seo/llms-text";

/* Built once and kept, like the homepage: rebuilt at least hourly, and
   straight away when an admin saves a price (getPremiumPlans' cache tag). */
export const revalidate = 3600;

const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://studybond.app";

export async function GET() {
  const [plans, archive] = await Promise.all([getPremiumPlans(), fetchRecentWords()]);

  const recentWords: RecentWord[] = (archive?.days ?? []).flatMap((day) =>
    (
      [
        [day.word, "Word"],
        [day.idiom, "Idiom"],
        [day.phrasalVerb, "Phrasal verb"],
      ] as Array<[ArchiveItem | null | undefined, RecentWord["kind"]]>
    ).flatMap(([card, kind]) =>
      card ? [{ slug: card.slug, headword: card.headword, kind, meaning: card.meaning }] : [],
    ),
  );

  return new Response(buildLlmsText({ appUrl, plans, recentWords }), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
