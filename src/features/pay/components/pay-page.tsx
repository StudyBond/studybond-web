"use client";

import { useQuery, type UseQueryResult } from "@tanstack/react-query";
import type { Route } from "next";
import Link from "next/link";
import { useState, type ReactNode } from "react";

import { LearnerShell } from "@/features/dashboard/components/learner-shell";
import { getDashboardHome, homeKeys } from "@/features/home/api";
import { BoardSheet } from "@/features/home/board-sheet";
import { boardLabel } from "@/features/home/format";
import { ChevronLeft } from "@/features/home/icons";
import { useProfile } from "@/features/settings/hooks/use-settings";
import { isSignedOut } from "@/features/spark/hooks/use-pack-payment";
import { cn } from "@/lib/utils/cn";

import { useSparkStatus } from "../hooks/use-spark-offer";
import { premiumCard } from "../lib/premium-card";
import { PayCreditsRow } from "./credits-row";
import { LibraryCard } from "./library-card";
import s from "./pay.module.css";

const LOGIN_HREF = `/login?next=${encodeURIComponent("/pay")}` as Route;

/** Nothing to show: the call failed, or is waiting for the internet. */
function stuck(query: UseQueryResult): boolean {
  return !query.data && (query.isError || query.fetchStatus === "paused");
}

function Problem({ query, onRetry, children }: { query: UseQueryResult; onRetry: () => void; children: ReactNode }) {
  if (isSignedOut(query.error)) {
    return (
      <div className={s.box} role="alert">
        <p>Your session ended. Please log in again.</p>
        <Link href={LOGIN_HREF} className={s.quiet}>Log in</Link>
      </div>
    );
  }
  return (
    <div className={s.box} role="alert">
      <p>{query.fetchStatus === "paused" ? "You’re offline. Connect to the internet and try again." : children}</p>
      <button type="button" className={s.quiet} onClick={onRetry}>Try again</button>
    </div>
  );
}

/** The short address for paying: Premium for the student's exam, and Spark credits. */
export function PayPage() {
  const profile = useProfile();
  const home = useQuery({ queryKey: homeKeys.home, queryFn: getDashboardHome, staleTime: 30_000, retry: 1 });
  const spark = useSparkStatus();
  const [boardsOpen, setBoardsOpen] = useState(false);

  const card = home.data ? premiumCard(home.data) : null;
  const homeStuck = stuck(home);
  const title = spark.data && !spark.data.packsOnSale ? "Premium" : "Premium and Spark credits";

  const retry = () => {
    void home.refetch();
    if (!spark.data) void spark.refetch();
  };

  return (
    <LearnerShell
      isPremium={home.data?.plan.isPremium ?? profile.data?.isPremium ?? false}
      profile={profile.data}
      mobileTopBar={
        <div className={cn("sb-ui", s.bar)}>
          <Link href={"/dashboard" as Route} className={s.back}><ChevronLeft />Home</Link>
        </div>
      }
    >
      <div className={cn("sb-ui", s.wrap)}>
        <h1 className={s.title}>{title}</h1>

        {home.data && card ? (
          <>
            <LibraryCard card={card} />
            <div className={s.exam}>
              <p>{card.kind === "active" ? "Your Premium is" : "This Premium is"} for <b>{boardLabel(home.data.board)}</b> only.</p>
              <button type="button" onClick={() => setBoardsOpen(true)}>Not your exam? Change it</button>
            </div>
          </>
        ) : homeStuck ? (
          <Problem query={home} onRetry={retry}>We couldn&rsquo;t load your plan. Check your internet and try again.</Problem>
        ) : (
          <p className={s.box} role="status">Loading your plan…</p>
        )}

        {spark.data ? (
          <PayCreditsRow status={spark.data} />
        ) : stuck(spark) ? (
          homeStuck ? null : (
            <Problem query={spark} onRetry={() => void spark.refetch()}>
              We couldn&rsquo;t load your Spark credits. Check your internet and try again.
            </Problem>
          )
        ) : home.data ? (
          <p className={s.box} role="status">Loading…</p>
        ) : null}
      </div>
      {boardsOpen ? (
        <BoardSheet currentCode={home.data?.board.code ?? null} onClose={() => setBoardsOpen(false)} returnTo="/pay" />
      ) : null}
    </LearnerShell>
  );
}
