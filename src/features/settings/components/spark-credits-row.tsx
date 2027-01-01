"use client";

import { useQuery } from "@tanstack/react-query";
import type { Route } from "next";
import Link from "next/link";

import { thousands } from "@/features/home/format";
import { ChevronRight } from "@/features/home/icons";
import { sparkKeys } from "@/features/spark/keys";
import { getSparkStatus } from "@/lib/api/spark";
import { cn } from "@/lib/utils/cn";

import s from "./settings.module.css";

/** The way to the credits page. Only there while credits are on sale. */
export function SparkCreditsRow() {
  const { data } = useQuery({ queryKey: sparkKeys.status, queryFn: getSparkStatus });
  if (!data?.packsOnSale) return null;
  const { bought } = data.credits;
  return (
    <section className={cn(s.list, s.listGap)}>
      <Link href={"/spark/credits" as Route} className={s.linkRow}>
        <span className={s.itemT}>
          <b>Spark credits</b>
          <small>{bought > 0 ? `You have ${thousands(bought)} bought credit${bought === 1 ? "" : "s"}` : "You have no bought credits yet"}</small>
        </span>
        <ChevronRight />
      </Link>
    </section>
  );
}
