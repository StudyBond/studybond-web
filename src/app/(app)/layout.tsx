import type { Metadata } from "next";

import { ParentConsentCard } from "@/features/auth/components/parent-consent-card";
import { DuelSearchDock } from "@/features/duel-matchmaking/components/duel-search-dock";
import { RunningPaperDialog } from "@/features/exam/components/running-paper-dialog";
import { AlertsBridge } from "@/features/notifications/alerts-bridge";

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
  },
};

export default function AppLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      {children}
      {/* "You have an exam running", for every button that starts a paper. */}
      <RunningPaperDialog />
      {/* "Find a challenger" follows the student across every page,
          including exams, where it stays hidden but keeps checking in. */}
      <DuelSearchDock />
      {/* Alerts: the service worker, in-page banners, taps on alerts. */}
      <AlertsBridge />
      {/* Students who signed up before the parent or guardian box tick it once. */}
      <ParentConsentCard />
    </>
  );
}
