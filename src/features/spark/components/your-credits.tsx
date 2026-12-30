import { thousands } from "@/features/home/format";
import type { SparkStatus } from "@/lib/api/spark";
import { cn } from "@/lib/utils/cn";

import s from "./credits.module.css";

function Flame({ on }: { on: boolean }) {
  return (
    <svg viewBox="0 0 10 13" className={cn(s.flame, on && s.flameOn)} aria-hidden="true">
      <path d="M5 .6c.3 1.7 1.4 2.6 2.4 3.7C8.3 5.3 9 6.5 9 7.9a4 4 0 0 1-8 0c0-1.3.6-2.4 1.4-3.2.2.8.6 1.4 1.2 1.8C3.4 4.3 4.2 2.2 5 .6z" />
    </svg>
  );
}

const MOST_FLAMES = 6;

/** Today's daily credits. Only premium students have them. */
export function TodayCredits({ credits }: { credits: SparkStatus["credits"] }) {
  const { dailyLeft, dailyAllowance } = credits;
  return (
    <section className={s.today}>
      <span className={s.flames}>
        {dailyAllowance > MOST_FLAMES ? (
          <>
            <Flame on={dailyLeft > 0} />
            <b className={s.flameCount} aria-hidden="true">{dailyLeft}</b>
          </>
        ) : (
          Array.from({ length: dailyAllowance }, (_, i) => <Flame key={i} on={i < dailyLeft} />)
        )}
      </span>
      <div className={s.todayText}>
        <b>{dailyLeft} of today&rsquo;s {dailyAllowance} left</b>
        <small>{dailyAllowance} new one{dailyAllowance === 1 ? "" : "s"} at midnight. Today&rsquo;s don&rsquo;t carry over.</small>
      </div>
    </section>
  );
}

export function BoughtCredits({ bought }: { bought: number }) {
  return (
    <p className={s.bought}>
      <span>Bought credits · never expire</span>
      <b>{thousands(bought)}</b>
    </p>
  );
}

export function CreditCosts({ longChatFrom }: { longChatFrom?: number }) {
  return (
    <section className={s.costs}>
      <h2>What a credit gets you</h2>
      <ul>
        <li><span>A message to Spark</span><b>1</b></li>
        <li>
          <span>A message in a long chat{longChatFrom ? ` (from message ${longChatFrom})` : ""}</span>
          <b>2</b>
        </li>
        <li><span>Up to 5 practice questions in one message</span><b>1</b></li>
        <li><span>Reading explanations, tapping answers to questions in chat</span><b className={s.free}>Free</b></li>
      </ul>
    </section>
  );
}
