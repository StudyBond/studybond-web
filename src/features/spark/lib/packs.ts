import { thousands } from "@/features/home/format";
import type { SparkPack } from "@/lib/api/spark";

/** The pack chosen at first: the middle one, or the second of two. */
export function middlePack(packs: SparkPack[]): SparkPack | null {
  return packs[Math.floor(packs.length / 2)] ?? null;
}

/** "8.33", "7.50", "10" */
export function perCredit(price: number): string {
  return Number.isInteger(price) ? thousands(price) : price.toFixed(2);
}

export function creditsText(count: number): string {
  return `${thousands(count)} credit${count === 1 ? "" : "s"}`;
}
