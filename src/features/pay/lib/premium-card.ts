import type { Route } from "next";

import type { DashboardHome } from "@/features/home/api";
import { addMonths, dayGap, lagosKey } from "@/features/home/format";

/** Where Premium is bought and renewed. */
export const PLAN = "/dashboard/settings?tab=subscription" as Route;

export type PremiumCard = {
  kind: "free" | "soon" | "ended" | "active";
  title: string;
  text: string;
  /** Null when there is nothing to buy. */
  button: { label: string; priceNaira: number } | null;
  /** The date being replaced by a renewal. */
  oldEnd: string | null;
  /** The date on the stamp. */
  until: string | null;
};

type HomePlan = Pick<DashboardHome, "plan" | "clock" | "nextUp">;

/** Premium ended in the last week. */
export function endedRecently({ plan, clock }: Pick<DashboardHome, "plan" | "clock">): boolean {
  return !plan.isPremium && plan.endedAt !== null && dayGap(lagosKey(plan.endedAt), clock.date) <= 7;
}

function daysText(days: number): string {
  return `${days} day${days === 1 ? "" : "s"}`;
}

/** The one Premium card a student gets, on Home and on the pay page. */
export function premiumCard(data: HomePlan): PremiumCard {
  const { plan, clock, nextUp } = data;
  const fromToday = addMonths(clock.date, plan.durationMonths);
  const renew = { label: "Renew for", priceNaira: plan.priceNaira };

  if (plan.isPremium) {
    const end = plan.endsAt ? lagosKey(plan.endsAt) : null;
    const days = plan.daysLeft ?? 0;
    if (plan.endingSoon && end) {
      return {
        kind: "soon",
        title: "Premium ends soon",
        text: days > 0
          ? `Renew now and you keep the ${daysText(days)} you have left.`
          : "Today is your last day. Renew now and your new months follow straight on.",
        button: renew,
        oldEnd: end,
        until: addMonths(end, plan.durationMonths),
      };
    }
    return {
      kind: "active",
      title: "Premium is on",
      text: days > 0 ? `You have ${daysText(days)} left. Every subject is open.` : "Every subject is open.",
      button: null,
      oldEnd: null,
      until: end,
    };
  }

  if (nextUp.kind === "PREMIUM_ENDED" || endedRecently(data)) {
    return {
      kind: "ended",
      title: "Renew Premium",
      text: "Your report card, streak, saved questions and duel record are all still here. Renew to open every subject again.",
      button: renew,
      oldEnd: null,
      until: fromToday,
    };
  }

  return {
    kind: "free",
    title: "Premium",
    text: `Every subject, unlimited papers and study notes for ${plan.durationMonths} month${plan.durationMonths === 1 ? "" : "s"}.`,
    button: { label: "Get it for", priceNaira: plan.priceNaira },
    oldEnd: null,
    until: fromToday,
  };
}
