"use client";

import { Loader2 } from "lucide-react";
import type { Route } from "next";
import { useRouter } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";

import { useExamProfile } from "@/features/institution/hooks/use-exam-profile";
import { useSetStore } from "@/features/study/practice/set-store";

const never = () => () => {};

/**
 * Study mode is switched on per board. On a board where it is off, an old
 * link or a typed address goes to Practice instead. A set already under way
 * is left alone, so turning the switch off never cuts a student short.
 * If the board can't be loaded the page still shows; the backend refuses to
 * start a session on a board that is off.
 *
 * The pages inside read what this device has saved (the set under way, the
 * last subject), which the server can't see. So they wait until the page
 * has taken over from the server's copy; before that a saved set reads as
 * none, and a refresh would throw the student out of it.
 */
export function StudyModeGate({ children }: Readonly<{ children: React.ReactNode }>) {
  const router = useRouter();
  const onDevice = useSyncExternalStore(never, () => true, () => false);
  const { data, isPending } = useExamProfile();
  const underWay = useSetStore((state) => state.set !== null && !state.set.finished);
  const off = data !== undefined && !data.studyModeEnabled && !underWay;

  useEffect(() => {
    if (off) router.replace("/dashboard/practice" as Route);
  }, [off, router]);

  if (off || isPending || !onDevice) {
    return (
      <div className="sb-ui flex h-[60vh] items-center justify-center" role="status" aria-label="Loading">
        <Loader2 className="h-8 w-8 animate-spin text-[var(--ui-mark)]" aria-hidden="true" />
      </div>
    );
  }

  return <>{children}</>;
}
