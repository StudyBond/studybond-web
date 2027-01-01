"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { PAYMENT_SUPPORT_EMAIL } from "@/features/settings/hooks/use-subscription";
import { ApiError, apiErrorCode } from "@/lib/api/errors";
import {
  openSparkPackCheckout,
  verifySparkPack,
  type SparkPack,
  type SparkPackCheckout,
  type SparkPackList,
  type SparkPackVerify,
  type SparkStatus,
} from "@/lib/api/spark";
import { isParkedCode } from "@/lib/auth/signed-out";
import { resumePaystackTransaction } from "@/lib/payments/paystack-inline";
import {
  forgetPayment,
  isPackReference,
  rememberedPayment,
  rememberPayment,
  type UnfinishedPayment,
} from "@/lib/payments/spark-payment-memory";

import { sparkKeys } from "../keys";

/* Seconds between asks while a payment clears: 8 asks in about 2 minutes. */
const GAPS = [4, 6, 10, 15, 20, 27, 35];

export type Phase = "idle" | "starting" | "changed" | "loading" | "checkout" | "checking";

export type PaymentResult =
  | { kind: "checking" }
  | { kind: "added"; message: string; bought: number }
  | { kind: "held"; message: string; reference: string }
  | { kind: "failed"; message: string }
  | { kind: "notFound"; message: string }
  /* Paystack said paid, the server is not sure yet. */
  | { kind: "clearing"; asking: boolean }
  /* The checkout was closed and nothing has arrived so far. */
  | { kind: "closed" }
  /* We could not ask. It says nothing about the payment. */
  | { kind: "unchecked" }
  | { kind: "signedOut" };

export type StartError = { message: string; signedOut: boolean };

const wait = (seconds: number) => new Promise((resolve) => setTimeout(resolve, seconds * 1000));

function finalResult(reply: SparkPackVerify, reference: string): PaymentResult | null {
  switch (reply.status) {
    case "SUCCESS":
      return { kind: "added", message: reply.message, bought: reply.bought };
    case "HELD":
      return { kind: "held", message: reply.message, reference };
    case "FAILED":
    case "REVERSED":
      return { kind: "failed", message: reply.message };
    default:
      return null;
  }
}

/** The login is gone. A parked device keeps its login and has its own screen. */
export function isSignedOut(error: unknown): boolean {
  return error instanceof ApiError && error.status === 401 && !isParkedCode(apiErrorCode(error));
}

function resultOfError(error: unknown): PaymentResult {
  if (error instanceof ApiError) {
    if (error.status === 404 || error.status === 409) return { kind: "notFound", message: error.message };
    if (isSignedOut(error)) return { kind: "signedOut" };
  }
  return { kind: "unchecked" };
}

/** Buying a pack: checkout, the Paystack popup, and checking the payment. */
export function usePackPayment() {
  const qc = useQueryClient();
  const searchParams = useSearchParams();
  const [phase, setPhase] = useState<Phase>("idle");
  const [result, setResult] = useState<PaymentResult | null>(null);
  const [changed, setChanged] = useState<SparkPackCheckout | null>(null);
  const [startError, setStartError] = useState<StartError | null>(null);
  /* Goes up each time the popup closes, so the page can take the focus back. */
  const [popupsClosed, setPopupsClosed] = useState(0);
  const locked = useRef(false);
  const alive = useRef(false);
  const started = useRef(false);
  const current = useRef<UnfinishedPayment | null>(null);
  const leaving = useRef(false);
  /* Only the newest check may change the page. */
  const latest = useRef(0);

  const release = useCallback(() => {
    locked.current = false;
    setPhase("idle");
  }, []);

  const refresh = useCallback(() => qc.invalidateQueries({ queryKey: sparkKeys.all }), [qc]);

  const check = useCallback(
    async (payment: UnfinishedPayment, keepAsking: boolean) => {
      const { reference, paid } = payment;
      const mine = (latest.current += 1);
      const stale = () => !alive.current || mine !== latest.current;
      current.current = payment;
      locked.current = true;
      setPhase("checking");
      const gaps = keepAsking ? GAPS : [];

      for (let asked = 0; ; asked += 1) {
        let reply: SparkPackVerify | null = null;
        let next: PaymentResult | null;
        try {
          reply = await verifySparkPack(reference);
          next = finalResult(reply, reference);
        } catch (error) {
          next = resultOfError(error);
        }
        if (stale()) return;

        if (next) {
          if (next.kind !== "unchecked" && next.kind !== "signedOut") forgetPayment(reference);
          if (next.kind === "added") {
            const { bought } = next;
            qc.setQueryData<SparkStatus>(sparkKeys.status, (old) =>
              old && { ...old, credits: { ...old.credits, bought, total: old.credits.dailyLeft + bought } });
            qc.setQueryData<SparkPackList>(sparkKeys.packs, (old) => old && { ...old, bought });
          }
          if (reply) void refresh();
          setResult(next);
          release();
          return;
        }

        if (asked >= gaps.length) {
          setResult(paid ? { kind: "clearing", asking: false } : { kind: "closed" });
          release();
          return;
        }
        setResult({ kind: "clearing", asking: true });
        await wait(gaps[asked]);
        if (stale()) return;
      }
    },
    [qc, refresh, release],
  );

  /* A closed popup says nothing about the money: a bank transfer can still be
     on its way. Ask once, quietly. */
  const checkAfterClose = useCallback(
    (reference: string) => {
      setPopupsClosed((n) => n + 1);
      void check({ reference, paid: false }, false);
    },
    [check],
  );

  const openPopup = useCallback(
    async (checkout: SparkPackCheckout) => {
      const { reference } = checkout;
      let closed = false;
      let paid = false;
      setPhase("loading");
      setResult(null);
      current.current = { reference, paid: false };
      rememberPayment(current.current);
      try {
        await resumePaystackTransaction(checkout.accessCode, {
          onLoad: () => {
            if (!closed && !paid) setPhase("checkout");
          },
          onSuccess: () => {
            if (paid) return;
            paid = true;
            const payment = { reference, paid: true };
            rememberPayment(payment);
            setResult({ kind: "checking" });
            setPopupsClosed((n) => n + 1);
            void check(payment, true);
          },
          onCancel: () => {
            if (closed || paid) return;
            closed = true;
            checkAfterClose(reference);
          },
          onError: (error) => {
            if (closed || paid) return;
            closed = true;
            toast.error("Checkout couldn't load", {
              description: error.message || `Try again, or email ${PAYMENT_SUPPORT_EMAIL}.`,
            });
            checkAfterClose(reference);
          },
        });
      } catch {
        toast("Opening Paystack's checkout page instead");
        leaving.current = true;
        window.location.href = checkout.checkoutUrl;
      }
    },
    [check, checkAfterClose],
  );

  const pay = useCallback(
    async (pack: SparkPack) => {
      if (locked.current) return;
      locked.current = true;
      setPhase("starting");
      setStartError(null);
      let checkout: SparkPackCheckout;
      try {
        checkout = await openSparkPackCheckout(pack.id);
      } catch (error) {
        if (!alive.current) return;
        setStartError({
          message: error instanceof ApiError ? error.message : "Checkout couldn't start. Please try again in a minute.",
          signedOut: isSignedOut(error),
        });
        release();
        const status = error instanceof ApiError ? error.status : 0;
        if (status === 404 || status === 409) void refresh();
        return;
      }
      /* The student left while it was opening: no popup over another page. */
      if (!alive.current) return;
      if (checkout.amountNaira !== pack.priceNaira || checkout.credits !== pack.credits) {
        setChanged(checkout);
        setPhase("changed");
        return;
      }
      void openPopup(checkout);
    },
    [openPopup, refresh, release],
  );

  const acceptChange = useCallback(() => {
    if (!changed) return;
    setChanged(null);
    void openPopup(changed);
    void refresh();
  }, [changed, openPopup, refresh]);

  const refuseChange = useCallback(() => {
    setChanged(null);
    release();
    void refresh();
  }, [refresh, release]);

  const checkAgain = useCallback(() => {
    if (locked.current || !current.current) return;
    /* After a failed ask the wait never got going, so give it the full one. */
    void check(current.current, current.current.paid && result?.kind === "unchecked");
  }, [check, result]);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  /* Back from Paystack's own page, or a reload with a payment unfinished. */
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const inAddress = searchParams.get("reference") ?? searchParams.get("trxref");
    const payment = isPackReference(inAddress) ? { reference: inAddress, paid: true } : rememberedPayment();
    if (payment) rememberPayment(payment);
    if (inAddress !== null) window.history.replaceState(null, "", window.location.pathname);
    if (!payment) return;
    locked.current = true;
    queueMicrotask(() => {
      if (payment.paid) setResult({ kind: "checking" });
      void check(payment, payment.paid);
    });
  }, [check, searchParams]);

  /* Back from Paystack's page with the Back button: the browser can bring this
     page back as it was, still "Opening checkout". */
  useEffect(() => {
    const onShow = (event: PageTransitionEvent) => {
      if (!event.persisted || !leaving.current || !current.current) return;
      leaving.current = false;
      checkAfterClose(current.current.reference);
    };
    window.addEventListener("pageshow", onShow);
    return () => window.removeEventListener("pageshow", onShow);
  }, [checkAfterClose]);

  return { phase, result, changed, startError, popupsClosed, pay, acceptChange, refuseChange, checkAgain };
}
