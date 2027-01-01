"use client";

import type { Route } from "next";
import Link from "next/link";
import type { ReactNode } from "react";

import { thousands } from "@/features/home/format";
import { Naira } from "@/features/spark/components/naira";
import { creditsText } from "@/features/spark/lib/packs";
import type { SparkStatus } from "@/lib/api/spark";
import { cn } from "@/lib/utils/cn";

import { useSparkPacks, useSparkStatus } from "../hooks/use-spark-offer";
import { homeShowsCredits, packsFrom } from "../lib/credits-offer";
import s from "./library-card.module.css";

function Row({ title, credits, children, className }: {
  title: string;
  /** The number on the scratch panel, once the packs are known. */
  credits: number | null;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn(s.credits, className)} aria-label="Spark credits">
      <span className={s.scratch} aria-hidden="true">
        <b>{credits === null ? "Spark" : thousands(credits)}</b>
        <small>credits</small>
      </span>
      <span className={s.creditsText}>
        <b>{title}</b>
        {children ? <small>{children}</small> : null}
      </span>
      <Link href={"/spark/credits" as Route} className={s.buy} aria-label="Buy Spark credits">Buy</Link>
    </section>
  );
}

const FINISHED = "Today’s credits are finished";

/** On Home the row is an extra: until everything is known, or if a call fails, there is no row. */
export function HomeCreditsRow({ isPremium, className }: { isPremium: boolean; className?: string }) {
  const status = useSparkStatus();
  const show = homeShowsCredits(status.data, isPremium);
  const packs = useSparkPacks(show);
  const from = show && packs.data ? packsFrom(packs.data) : null;
  if (!from) return null;
  return (
    <Row title={isPremium ? FINISHED : "Spark credits"} credits={from.credits} className={className}>
      <span className={s.price}>{isPremium ? "More from" : "from"} <Naira amount={from.priceNaira} /></span>
    </Row>
  );
}

/** On the pay page the row stays while credits are on sale, and says how many the student has. */
export function PayCreditsRow({ status }: { status: SparkStatus }) {
  const packs = useSparkPacks(status.packsOnSale);
  const from = packs.data ? packsFrom(packs.data) : null;
  if (!status.packsOnSale || (packs.data && !from)) return null;
  const { total } = status.credits;
  const finished = status.isPremium && total <= 0;
  return (
    <Row title={finished ? FINISHED : "Spark credits"} credits={from?.credits ?? null}>
      You have {creditsText(total)}.
      {from ? <> <span className={s.price}>{finished ? "More from" : "Buy from"} <Naira amount={from.priceNaira} />.</span></> : null}
    </Row>
  );
}
