"use client";

import { Suspense } from "react";

import { LearnerShell } from "@/features/dashboard/components/learner-shell";
import { useDashboardCriticalData, useDashboardPremiumData } from "@/features/dashboard/hooks/use-dashboard-data";
import { StudyModeGate } from "./study-mode-gate";

/** What every Study Mode page sits in: the app's frame, and the board's switch. */
export function StudyShell({ children, fullScreenOnPhone }: Readonly<{ children: React.ReactNode; fullScreenOnPhone?: boolean }>) {
  const { profile: profileQuery } = useDashboardCriticalData();
  const profile = profileQuery.data;
  const isPremium = profile?.isPremium ?? false;
  const { subscription } = useDashboardPremiumData(isPremium);

  return (
    <LearnerShell
      profile={profile}
      subscriptionData={subscription.data ?? undefined}
      isPremium={isPremium}
      fullScreenOnPhone={fullScreenOnPhone}
    >
      <Suspense>
        <StudyModeGate>{children}</StudyModeGate>
      </Suspense>
    </LearnerShell>
  );
}
