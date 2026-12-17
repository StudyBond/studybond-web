"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";

import { useLogoutMutation } from "@/features/auth/hooks/use-auth-mutations";
import { ApiError } from "@/lib/api/client";
import { getParentConsent, recordParentConsent } from "@/lib/api/users";
import "../parent-consent-card.css";

/* The one-time parent or guardian card (canvas YWNKU91vxPVWWP7b5Uz9vq).
   Students who signed up before the box ticks it once, at their next visit;
   new students tick it on the sign-up page. The backend says whether it is
   still needed and which sentence to show (lib/parent-consent.ts holds the
   same sentence for sign-up). Never shown over a paper in progress: it waits
   until the paper ends. */

export const parentConsentKey = ["users", "parent-consent"] as const;

const PAPER = /^\/exams\/\d+\/?$/;

export function ParentConsentCard() {
  const pathname = usePathname();
  const client = useQueryClient();
  const status = useQuery({
    queryKey: parentConsentKey,
    queryFn: getParentConsent,
    staleTime: Infinity,
    retry: false,
  });
  const [ticked, setTicked] = useState(false);
  const [tried, setTried] = useState(false);
  const [thanks, setThanks] = useState(false);
  const card = useRef<HTMLElement>(null);
  const logout = useLogoutMutation();

  const record = useMutation({
    mutationFn: (version: string) => recordParentConsent(version),
    onSuccess: (data) => {
      client.setQueryData(parentConsentKey, data);
      setThanks(true);
    },
  });

  const open = Boolean(status.data?.needed) && !PAPER.test(pathname);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    card.current?.querySelector<HTMLElement>("input")?.focus();
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  useEffect(() => {
    if (!thanks) return;
    const timer = window.setTimeout(() => setThanks(false), 4000);
    return () => window.clearTimeout(timer);
  }, [thanks]);

  if (thanks) {
    return (
      <div className="pcc-toast" role="status">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="m5 12 5 5L20 7" />
        </svg>
        <span>Thanks. You won&apos;t see that again.</span>
      </div>
    );
  }

  if (!open || !status.data) return null;
  const { statement, version } = status.data;
  const showErr = tried && !ticked;

  /* Keep Tab inside the card: it has to be answered first. */
  const keepFocusInside = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key !== "Tab" || !card.current) return;
    const items = Array.from(card.current.querySelectorAll<HTMLElement>("input, button"));
    if (items.length === 0) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  const carryOn = () => {
    if (!ticked) {
      setTried(true);
      return;
    }
    record.mutate(version);
  };

  const signOut = async () => {
    await logout.mutateAsync().catch(() => null);
    window.location.href = "/login";
  };

  const failed = record.isError
    ? record.error instanceof ApiError
      ? record.error.message
      : "Something went wrong. Please try again."
    : null;

  return (
    <div className="pcc-scrim">
      <section
        ref={card}
        className="pcc-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="pcc-title"
        aria-describedby="pcc-body"
        onKeyDown={keepFocusInside}
      >
        <div className="pcc-band">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 20h9" />
            <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
          </svg>
          <span>We ask every student once</span>
        </div>
        <div className="pcc-main">
          <h2 id="pcc-title">One quick thing before you carry on</h2>
          <p id="pcc-body">
            Nigeria&apos;s data protection law asks for a parent or guardian&apos;s OK before an app keeps the details of
            anyone under 18. We don&apos;t ask anyone&apos;s age, so we&apos;re asking every student once.
          </p>
          <label className={`pcc-tick${ticked ? " on" : ""}${showErr ? " bad" : ""}`}>
            <input
              type="checkbox"
              checked={ticked}
              aria-invalid={showErr ? true : undefined}
              aria-describedby={showErr ? "pcc-err" : undefined}
              onChange={(event) => setTicked(event.target.checked)}
            />
            <span className="pcc-box" aria-hidden="true">
              <svg viewBox="0 0 24 24">
                <path d="m5 12 5 5L20 7" />
              </svg>
            </span>
            <b>{statement}</b>
          </label>
          {showErr ? (
            <p className="pcc-err" id="pcc-err" role="alert">
              Tick this box to carry on.
            </p>
          ) : null}
          {failed ? (
            <p className="pcc-err" role="alert">
              {failed}
            </p>
          ) : null}
          <button type="button" className="pcc-btn" onClick={carryOn} disabled={record.isPending}>
            {record.isPending ? "Saving..." : "Carry on"}
          </button>
          <p className="pcc-small">You&apos;ll only see this once.</p>
          <button type="button" className="pcc-link" onClick={signOut} disabled={logout.isPending}>
            Log out
          </button>
        </div>
      </section>
    </div>
  );
}
