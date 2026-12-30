import type { SparkPackList, SparkStatus } from "@/lib/api/spark";

/** Home shows the credits row to free students, and to premium students with none left. */
export function homeShowsCredits(status: SparkStatus | undefined, isPremium: boolean): boolean {
  if (!status?.packsOnSale) return false;
  return !isPremium || status.credits.total <= 0;
}

/** The smallest pack's credits and the lowest price. Null when nothing is on sale. */
export function packsFrom(list: SparkPackList): { credits: number; priceNaira: number } | null {
  if (!list.onSale || list.packs.length === 0) return null;
  return {
    credits: Math.min(...list.packs.map((pack) => pack.credits)),
    priceNaira: Math.min(...list.packs.map((pack) => pack.priceNaira)),
  };
}
