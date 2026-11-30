"use client";

import { useQuery } from "@tanstack/react-query";
import type { Route } from "next";
import Link from "next/link";
import { useState } from "react";

import { DeletionCalendar } from "@/features/auth/components/deletion-calendar";
import { deletionWindow } from "@/features/auth/lib/deletion-days";
import { duelHomeQueryKey } from "@/features/duel/hooks/use-duel-play";
import { getDashboardHome, homeKeys } from "@/features/home/api";
import { useDeleteAccount } from "@/features/settings/hooks/use-settings";
import { logout } from "@/lib/api/auth";
import { getDuelHome } from "@/lib/api/duel";
import { cn } from "@/lib/utils/cn";

import d from "./danger-zone.module.css";
import { errorText, PasswordInput } from "./settings-ui";
import s from "./settings.module.css";

function plural(n: number, one: string, many = `${one}s`) {
  return `${n.toLocaleString("en-NG")} ${n === 1 ? one : many}`;
}

/**
 * Delete account, with the 7-day wait (privacy policy 2026-11-29, canvas
 * YDsh5rjsoB41sybZzEtemq board 1). The password is the confirmation. The
 * backend logs the student out everywhere at once, so afterwards we clear
 * this browser's cookies and open the "deletion booked" page with the date.
 */
export function DangerZone() {
  const deleteAccount = useDeleteAccount();
  const [password, setPassword] = useState("");
  const home = useQuery({ queryKey: homeKeys.home, queryFn: getDashboardHome, staleTime: 30_000, retry: 1 });
  const duels = useQuery({ queryKey: duelHomeQueryKey, queryFn: getDuelHome, staleTime: 30_000, retry: 1 });

  /* What the strip and rows would say if the student deleted now. */
  const { days } = deletionWindow(null);
  const today = days[0];
  const endDay = days[days.length - 1];
  const endShort = `${endDay.weekday} ${endDay.date} ${endDay.month}`;
  const todayShort = `${today.weekday} ${today.date} ${today.month}`;

  const data = home.data;
  const papers = data ? data.report.subjects.reduce((sum, subject) => sum + subject.papers, 0) : 0;
  const streak = data?.streak.count ?? 0;
  const saved = data?.vault.saved ?? 0;
  const premiumDays = data?.plan.isPremium ? data.plan.daysLeft : null;
  const premiumName = data ? `${data.board.code} Premium` : "Premium";
  const record = duels.data?.record;
  const duelCount = record ? record.won + record.lost + record.drawn : 0;

  async function handleDelete() {
    if (!password) return;
    try {
      const result = await deleteAccount.mutateAsync(password);
      /* The backend has already ended every session; this clears our cookies. */
      await logout().catch(() => undefined);
      const on = result.scheduledFor ?? result.deletedAt;
      /* A full page load, so nothing from the old session stays in memory. */
      window.location.replace(`/account-deleted${on ? `?on=${encodeURIComponent(on)}` : ""}`);
    } catch {
      /* Shown under the button from the mutation state. */
    }
  }

  return (
    <div className={d.layout}>
      <div className={d.intro}>
        <p className={d.lead}>Deleting doesn&rsquo;t happen all at once. You get 7 days to change your mind first.</p>

        <section className={cn(d.rows, d.phone)} aria-label="What happens when you delete">
          <div className={cn(d.row, d.now)}>
            <div className={d.when}><b>Today</b><small>{todayShort}</small></div>
            <div className={d.what}>
              <b>You&rsquo;re logged out and hidden</b>
              <p>We log you out on every device. You leave the League, Top 10 and Find a challenger, and your challenge link stops working.</p>
            </div>
          </div>
          <div className={d.row}>
            <div className={d.when}><b>7 days</b><small>up to {endShort}</small></div>
            <div className={d.what}>
              <b>You can still change your mind</b>
              <p>Log in and tap Keep my account. Nothing is gone yet, so everything comes back as you left it.</p>
            </div>
          </div>
          <div className={cn(d.row, d.end)}>
            <div className={d.when}><b>{endShort}</b><small>for good</small></div>
            <div className={d.what}>
              <b>Everything goes</b>
              <p>Your papers, report card, streak, saved questions and plan are deleted, and we can&rsquo;t bring them back. In your rivals&rsquo; duel history you&rsquo;ll show as &ldquo;A student&rdquo;.</p>
            </div>
          </div>
        </section>

        <section className={cn(d.week, d.laptop)} aria-label="What happens when you delete">
          <div className={d.weekHead}><b>Your 7 days</b><span>if you delete today</span></div>
          <DeletionCalendar days={days} big />
          <div className={d.steps}>
            <div className={cn(d.step, d.stepNow)}>
              <i aria-hidden="true" />
              <b>Today: you&rsquo;re logged out and hidden</b>
              <p>We log you out on every device. You leave the League, Top 10 and Find a challenger, and your challenge link stops working.</p>
            </div>
            <div className={d.step}>
              <i aria-hidden="true" />
              <b>Up to {endShort}: change your mind</b>
              <p>Log in and tap Keep my account. Nothing is gone yet, so everything comes back as you left it.</p>
            </div>
            <div className={cn(d.step, d.stepEnd)}>
              <i aria-hidden="true" />
              <b>{endShort}: everything goes</b>
              <p>Your account is deleted for good. We can&rsquo;t bring any of it back after this.</p>
            </div>
          </div>
        </section>
      </div>

      <div className={d.goes}>
        {premiumDays !== null && premiumDays !== undefined ? (
          <div className={cn(d.loss, d.phone)}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 3 2 20h20L12 3z" />
              <path d="M12 10v4M12 17h.01" />
            </svg>
            <div>
              <b>Your Premium time is lost too</b>
              <p>
                You have <strong>{plural(premiumDays, "day")} of {premiumName}</strong> left. They go with your account, and we don&rsquo;t refund unused time.
              </p>
            </div>
          </div>
        ) : null}

        <section className={d.laptop} aria-labelledby="goes-h">
          <h2 className={d.h} id="goes-h">What goes on {endShort}</h2>
          <ul className={d.lose}>
            <li>
              <span><b>Past papers and report card</b><small>Every score and grade</small></span>
              <em>{papers > 0 ? plural(papers, "paper") : "None yet"}</em>
            </li>
            <li>
              <span><b>Streak</b><small>And your SP in the League</small></span>
              <em>{streak > 0 ? plural(streak, "day") : "None now"}</em>
            </li>
            <li>
              <span><b>Study vault</b><small>Every question you saved</small></span>
              <em>{saved > 0 ? `${saved.toLocaleString("en-NG")} saved` : "Empty"}</em>
            </li>
            {premiumDays !== null && premiumDays !== undefined ? (
              <li className={d.gold}>
                <span><b>{premiumName}</b><small>We don&rsquo;t refund unused time</small></span>
                <em>{plural(premiumDays, "day")} left</em>
              </li>
            ) : null}
            <li>
              <span><b>Duels</b><small>Your rivals keep the duels, with you shown as &ldquo;A student&rdquo;</small></span>
              <em>{duelCount > 0 ? plural(duelCount, "duel") : "None yet"}</em>
            </li>
          </ul>
        </section>

        <p className={d.fine}>
          We keep a short record of what you paid (amount, date, bank and last 4 card digits) for our accounts. After the 7 days it isn&rsquo;t linked to you.
        </p>
      </div>

      <section className={d.confirm} aria-labelledby="confirm-h">
        <h2 className={d.confirmH} id="confirm-h">Confirm it&rsquo;s you</h2>
        <div className={d.pwBox}>
          <label className={s.label} htmlFor="delete-password">Your password</label>
          <PasswordInput
            id="delete-password"
            value={password}
            onChange={setPassword}
            autoComplete="current-password"
            disabled={deleteAccount.isPending}
          />
        </div>

        <div className={s.actions}>
          <button
            type="button"
            className={cn(s.btn, s.btnBad)}
            onClick={() => void handleDelete()}
            disabled={!password || deleteAccount.isPending}
          >
            {deleteAccount.isPending ? "Deleting…" : "Delete my account"}
          </button>
          {deleteAccount.isError ? (
            <p className={s.err} role="alert">{errorText(deleteAccount.error, "Couldn't delete your account. Try again.")}</p>
          ) : null}
          <p className={s.note}>We&rsquo;ll email you the date too.</p>
          <Link href={"/dashboard/me" as Route} className={cn(s.btn, s.btnLine, s.btnGap)}>
            Keep my account
          </Link>
        </div>
      </section>
    </div>
  );
}

