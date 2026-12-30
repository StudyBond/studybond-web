"use client";

import { useQuery } from "@tanstack/react-query";
import type { Route } from "next";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { LearnerShell } from "@/features/dashboard/components/learner-shell";
import { getDashboardHome, homeKeys } from "@/features/home/api";
import { ChevronLeft } from "@/features/home/icons";
import { useProfile } from "@/features/settings/hooks/use-settings";
import { getSparkPacks, getSparkStatus, type SparkPack } from "@/lib/api/spark";
import { cn } from "@/lib/utils/cn";

import spark from "../assets/spark-star.webp";
import { isSignedOut, usePackPayment, type Phase } from "../hooks/use-pack-payment";
import { sparkKeys } from "../keys";
import { creditsText, middlePack } from "../lib/packs";
import { Naira } from "./naira";
import { PackPicker } from "./pack-picker";
import { LOGIN_HREF, PaymentResult, SupportEmail } from "./payment-result";
import { BoughtCredits, CreditCosts, TodayCredits } from "./your-credits";
import s from "./credits.module.css";

const BUSY_LABEL: Partial<Record<Phase, string>> = {
  starting: "Getting checkout ready…",
  loading: "Opening checkout…",
  checkout: "Finish paying in the checkout",
  checking: "Checking your payment…",
};

function PayLabel({ pack }: { pack: Pick<SparkPack, "priceNaira" | "credits"> }) {
  return <span>Pay <Naira amount={pack.priceNaira} /> for {creditsText(pack.credits)}</span>;
}

function LoadProblem({ error, onRetry, children }: { error: unknown; onRetry: () => void; children: ReactNode }) {
  return (
    <div className={s.problem} role="alert">
      {isSignedOut(error) ? (
        <>
          <p>Your session ended. Please log in again.</p>
          <Link href={LOGIN_HREF} className={s.quiet}>Log in</Link>
        </>
      ) : (
        <>
          <p>{children}</p>
          <button type="button" className={s.quiet} onClick={onRetry}>Try again</button>
        </>
      )}
    </div>
  );
}

/** Buying Spark credits, and the credits the student has. */
export function CreditsPage() {
  const profile = useProfile();
  const home = useQuery({ queryKey: homeKeys.home, queryFn: getDashboardHome, staleTime: 30_000, retry: 1 });
  const status = useQuery({ queryKey: sparkKeys.status, queryFn: getSparkStatus });
  const packs = useQuery({ queryKey: sparkKeys.packs, queryFn: getSparkPacks, staleTime: 0 });
  const payment = usePackPayment();
  const { phase, result, changed, startError, popupsClosed } = payment;
  const [chosenId, setChosenId] = useState<number | null>(null);
  const resultBox = useRef<HTMLDivElement>(null);
  const payButton = useRef<HTMLButtonElement>(null);
  const changedBox = useRef<HTMLDivElement>(null);
  const offNote = useRef<HTMLParagraphElement>(null);

  const list = packs.data?.packs ?? [];
  const chosen = list.find((pack) => pack.id === chosenId) ?? middlePack(list);
  const selling = Boolean(packs.data?.onSale && chosen);
  const allowance = status.data?.credits.dailyAllowance ?? 0;
  const bought = status.data?.credits.bought ?? packs.data?.bought;
  const busy = phase !== "idle";

  /* Paystack's popup takes the focus with it when it closes. */
  useEffect(() => {
    if (popupsClosed > 0) (payButton.current ?? resultBox.current)?.focus({ preventScroll: true });
  }, [popupsClosed]);

  /* The result is at the top, and on a phone the button is far below it. */
  const kind = result?.kind;
  useEffect(() => {
    if (kind) resultBox.current?.scrollIntoView({ block: "nearest" });
  }, [kind]);

  const offered = changed !== null;
  const wasOffered = useRef(false);
  useEffect(() => {
    if (offered) changedBox.current?.focus();
    else if (wasOffered.current) payButton.current?.focus();
    wasOffered.current = offered;
  }, [offered]);

  /* Selling stopped while the student was here: the button is gone. */
  const wasSelling = useRef(false);
  useEffect(() => {
    if (!selling && wasSelling.current && document.activeElement === document.body) offNote.current?.focus();
    wasSelling.current = selling;
  }, [selling]);

  let buying: ReactNode;
  if (packs.data && !selling) {
    buying = <p ref={offNote} className={s.off} tabIndex={-1} role="status">Spark credits are not on sale right now.</p>;
  } else if (packs.data && chosen) {
    buying = (
      <>
        <div className={s.head}>
          <div>
            <h2>Top up Spark</h2>
            <p>Bought credits never expire. Use them any day{allowance > 0 ? `, after your daily ${allowance}` : ""}.</p>
          </div>
          <Image src={spark} alt="" width={110} height={110} priority />
        </div>
        <PackPicker packs={list} chosenId={chosen.id} onChoose={setChosenId} locked={busy} />
        {changed ? (
          <div ref={changedBox} className={s.changed} tabIndex={-1} role="alert">
            <p>
              <b>This pack has just changed.</b> It is now {creditsText(changed.credits)} for <Naira amount={changed.amountNaira} />. Do you want to go on?
            </p>
            <button type="button" className={s.pay} onClick={payment.acceptChange}>
              <PayLabel pack={{ priceNaira: changed.amountNaira, credits: changed.credits }} />
            </button>
            <button type="button" className={cn(s.quiet, s.wide)} onClick={payment.refuseChange}>Not now</button>
          </div>
        ) : (
          <button ref={payButton} type="button" className={s.pay} onClick={() => void payment.pay(chosen)} aria-disabled={busy}>
            {BUSY_LABEL[phase] ?? <PayLabel pack={chosen} />}
          </button>
        )}
        {startError ? (
          <p className={s.startError} role="alert">
            {startError.message} {startError.signedOut ? <Link href={LOGIN_HREF}>Log in</Link> : null}
          </p>
        ) : null}
        <div className={s.note}>
          <p className={s.noteApp}>Spark is in the StudyBond phone app, not on this website.</p>
          <p>Your credits work on every exam. Free students can buy them too. Paystack&rsquo;s checkout opens right here.</p>
          <p>Payment problem? Email <SupportEmail />.</p>
        </div>
      </>
    );
  } else if (packs.isError) {
    buying = (
      <LoadProblem error={packs.error} onRetry={() => void packs.refetch()}>
        We couldn&rsquo;t load the credit packs. Check your internet and try again.
      </LoadProblem>
    );
  } else {
    buying = <p className={s.loading} role="status">Loading the credit packs…</p>;
  }

  return (
    <LearnerShell
      isPremium={home.data?.plan.isPremium ?? profile.data?.isPremium ?? false}
      profile={profile.data}
      mobileTopBar={
        <div className={cn("sb-ui", s.bar)}>
          <Link href={"/dashboard/settings?tab=subscription" as Route} className={s.barBack} aria-label="Back to Plan"><ChevronLeft /></Link>
          <h1>Get more credits</h1>
        </div>
      }
    >
      <div className={cn("sb-ui", s.wrap)}>
        <h1 className={s.title}>Credits</h1>
        <div ref={resultBox} className={s.resultBox} tabIndex={-1} role="status">
          {result ? <PaymentResult result={result} checking={phase === "checking"} onCheckAgain={payment.checkAgain} /> : null}
        </div>
        <div className={s.columns}>
          <div className={s.buying}>{buying}</div>
          <div className={s.yours}>
            {status.data ? (
              allowance > 0 ? <TodayCredits credits={status.data.credits} /> : null
            ) : status.isError ? (
              <LoadProblem error={status.error} onRetry={() => void status.refetch()}>
                We couldn&rsquo;t load your credits. Check your internet and try again.
              </LoadProblem>
            ) : (
              <p className={s.loading} role="status">Loading your credits…</p>
            )}
            {bought !== undefined ? <BoughtCredits bought={bought} /> : null}
            <CreditCosts longChatFrom={status.data?.rules.longChatFrom} />
          </div>
        </div>
      </div>
    </LearnerShell>
  );
}
