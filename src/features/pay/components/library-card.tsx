import Link from "next/link";

import { dayMonth, monthName } from "@/features/home/format";
import { Naira } from "@/features/spark/components/naira";

import { PLAN, type PremiumCard } from "../lib/premium-card";
import s from "./library-card.module.css";

/** "30 JUN" */
function stampDay(dateKey: string): string {
  return `${Number(dateKey.slice(8, 10))} ${monthName(dateKey).slice(0, 3).toUpperCase()}`;
}

function fullDate(dateKey: string): string {
  return `${dayMonth(dateKey)} ${dateKey.slice(0, 4)}`;
}

/** Premium, drawn like a library borrower's card. */
export function LibraryCard({ card }: { card: PremiumCard }) {
  const { title, text, button, oldEnd, until } = card;
  return (
    <section className={s.card} aria-label="Premium">
      <div className={s.main}>
        <h2>{title}</h2>
        <p>{text}</p>
        {button ? (
          <Link href={PLAN} className={s.btn}>
            <span>{button.label} <Naira amount={button.priceNaira} /></span>
          </Link>
        ) : null}
      </div>
      {until ? (
        <div className={s.dates}>
          <p className={s.srOnly}>
            {oldEnd ? `Ends on ${fullDate(oldEnd)}. If you renew: ` : ""}Open until {fullDate(until)}
          </p>
          <div className={s.slip} aria-hidden="true">
            <span className={s.label}>Open until</span>
            {oldEnd ? <s className={s.old}>{stampDay(oldEnd)} {oldEnd.slice(0, 4)}</s> : null}
            <span className={s.stamp}>
              <b>{stampDay(until)}</b>
              <small>{until.slice(0, 4)}</small>
            </span>
          </div>
        </div>
      ) : null}
    </section>
  );
}
