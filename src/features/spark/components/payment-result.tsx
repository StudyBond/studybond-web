import type { Route } from "next";
import Link from "next/link";
import { toast } from "sonner";

import { PAYMENT_SUPPORT_EMAIL } from "@/features/settings/hooks/use-subscription";
import { cn } from "@/lib/utils/cn";

import type { PaymentResult as Result } from "../hooks/use-pack-payment";
import { creditsText } from "../lib/packs";
import s from "./credits.module.css";

export const LOGIN_HREF = `/login?next=${encodeURIComponent("/spark/credits")}` as Route;

export function SupportEmail() {
  return <a href={`mailto:${PAYMENT_SUPPORT_EMAIL}?subject=StudyBond%20payment`}>{PAYMENT_SUPPORT_EMAIL}</a>;
}

async function copyReference(reference: string) {
  try {
    await navigator.clipboard.writeText(reference);
    toast.success("Reference copied");
  } catch {
    toast.error("Couldn't copy it", { description: "Press and hold the reference to copy it." });
  }
}

/** How the payment stands. It stays on the page until the next one. */
export function PaymentResult({ result, checking, onCheckAgain }: { result: Result; checking: boolean; onCheckAgain: () => void }) {
  const checkAgain = (
    <button type="button" className={s.quiet} onClick={onCheckAgain} aria-disabled={checking}>
      {checking ? "Checking…" : "Check again"}
    </button>
  );

  switch (result.kind) {
    case "checking":
      return (
        <div className={s.result}>
          <h2>Checking your payment…</h2>
          <p>This takes a few seconds.</p>
        </div>
      );
    case "added":
      return (
        <div className={cn(s.result, s.resultGood)}>
          <h2>{result.message}</h2>
          <p>You now have {creditsText(result.bought).replace("credit", "bought credit")}. Open Spark in the StudyBond phone app to use them.</p>
        </div>
      );
    case "held":
      return (
        <div className={cn(s.result, s.resultWarn)}>
          <h2>Payment received, credits not added yet</h2>
          <p>{result.message}</p>
          <div className={s.reference}>
            <code>{result.reference}</code>
            <button type="button" className={s.quiet} onClick={() => void copyReference(result.reference)}>Copy</button>
          </div>
          <p>Questions? Email <SupportEmail /> with this reference.</p>
        </div>
      );
    case "failed":
      return (
        <div className={cn(s.result, s.resultBad)}>
          <h2>No credits were added</h2>
          <p>{result.message}</p>
          <p>If money left your account, email <SupportEmail />.</p>
        </div>
      );
    case "notFound":
      return (
        <div className={cn(s.result, s.resultBad)}>
          <h2>We couldn&rsquo;t find that payment</h2>
          <p>{result.message}</p>
          <p>If you paid from another StudyBond account, the credits go to that one. Need help? Email <SupportEmail />.</p>
        </div>
      );
    case "clearing":
      return (
        <div className={cn(s.result, s.resultWarn)}>
          <h2>Your payment is still clearing</h2>
          <p>Paystack hasn&rsquo;t confirmed it yet. Your credits will come by themselves once it does. Please don&rsquo;t pay again for the same credits.</p>
          {result.asking ? (
            <p>We&rsquo;re still checking. You can leave this page.</p>
          ) : (
            <>
              {checkAgain}
              <p>Questions? Email <SupportEmail />.</p>
            </>
          )}
        </div>
      );
    case "closed":
      return (
        <div className={s.result}>
          <h2>Checkout closed</h2>
          <p>Paid by bank transfer? It can still arrive, and your credits will come by themselves. If you have paid, please don&rsquo;t pay again.</p>
          {checkAgain}
        </div>
      );
    case "unchecked":
      return (
        <div className={cn(s.result, s.resultWarn)}>
          <h2>We couldn&rsquo;t check your payment yet</h2>
          <p>If you have paid, your credits will still come by themselves. Wait a moment, then check again.</p>
          {checkAgain}
          <p>Questions? Email <SupportEmail />.</p>
        </div>
      );
    case "signedOut":
      return (
        <div className={cn(s.result, s.resultWarn)}>
          <h2>Log in to check your payment</h2>
          <p>Your session ended. If you have paid, your credits will still come by themselves.</p>
          <Link href={LOGIN_HREF} className={s.quiet}>Log in</Link>
        </div>
      );
  }
}
