"use client";

import { Loader2 } from "lucide-react";
import type { Route } from "next";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { useExamProfile } from "@/features/institution/hooks/use-exam-profile";
import { useStudyStore } from "@/features/study/stores/study-store";

/**
 * Study mode is switched on per board. On a board where it is off, an old
 * link or a typed address goes to Practice instead. A session already under
 * way is left alone, so turning the switch off never cuts a student short.
 * If the board can't be loaded the page still shows; the backend refuses to
 * start a session on a board that is off.
 */
export function StudyModeGate({ children }: Readonly<{ children: React.ReactNode }>) {
  const router = useRouter();
  const { data, isPending } = useExamProfile();
  const sessionActive = useStudyStore((state) => state.sessionActive);
  const off = data !== undefined && !data.studyModeEnabled && !sessionActive;

  useEffect(() => {
    if (off) router.replace("/dashboard/practice" as Route);
  }, [off, router]);

  if (off || (isPending && !sessionActive)) {
    return (
      <div className="flex h-[60vh] items-center justify-center" role="status" aria-label="Loading">
        <Loader2 className="h-8 w-8 animate-spin text-[var(--sb-study-accent)]" aria-hidden="true" />
      </div>
    );
  }

  return <>{children}</>;
}
