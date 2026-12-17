"use client";

import { useParams } from "next/navigation";

import { LearnerShell } from "@/features/dashboard/components/learner-shell";
import { useDashboardCriticalData, useDashboardPremiumData } from "@/features/dashboard/hooks/use-dashboard-data";
import { StudyModeGate } from "@/features/study/components/study-mode-gate";
import { NoteReader } from "@/features/study/notes/note-reader";

/* A Study Mode note: /dashboard/study/notes/<slug>. */
export default function StudyNotePage() {
  const params = useParams<{ slug: string }>();
  const { profile: profileQuery } = useDashboardCriticalData();
  const profile = profileQuery.data;
  const isPremium = profile?.isPremium ?? false;
  const { subscription } = useDashboardPremiumData(isPremium);

  return (
    <LearnerShell profile={profile} subscriptionData={subscription.data ?? undefined} isPremium={isPremium} fullScreenOnPhone>
      <StudyModeGate>
        <NoteReader slug={params.slug} />
      </StudyModeGate>
    </LearnerShell>
  );
}
